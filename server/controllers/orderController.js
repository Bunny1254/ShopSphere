
const mongoose = require("mongoose");
const crypto = require("crypto");

const Order = require("../models/Order");
const Product = require("../models/Product");
const razorpay = require("../config/razorpay");

// ======================================
// HELPERS
// ======================================

const calculateProductItems = async (quantities, session) => {
  const finalOrderItems = [];
  let itemsPrice = 0;

  for (const [productId, quantity] of quantities.entries()) {
    const productQuery = Product.findById(productId);
    const product = session
      ? await productQuery.session(session)
      : await productQuery;

    if (!product || !product.isActive) {
      throw new Error("PRODUCT_UNAVAILABLE");
    }

    if (product.stock < quantity) {
      throw new Error(`INSUFFICIENT_STOCK:${product.name}`);
    }

    const regularPrice = Number(product.price);

    const discountedPrice =
      product.discountPrice !== null &&
      product.discountPrice !== undefined &&
      Number(product.discountPrice) < regularPrice
        ? Number(product.discountPrice)
        : regularPrice;

    finalOrderItems.push({
      product: product._id,
      name: product.name,
      image: product.images?.[0] || "",
      quantity,
      price: discountedPrice,
    });

    itemsPrice += discountedPrice * quantity;
  }

  return { finalOrderItems, itemsPrice };
};

const validateOrderRequest = (req) => {
  const { orderItems, shippingAddress, paymentMethod } = req.body;

  if (!Array.isArray(orderItems) || orderItems.length === 0) {
    throw new Error("EMPTY_CART");
  }

  const requiredAddressFields = [
    "fullName",
    "phone",
    "addressLine",
    "city",
    "state",
    "postalCode",
  ];

  for (const field of requiredAddressFields) {
    if (!String(shippingAddress?.[field] || "").trim()) {
      throw new Error(`ADDRESS_REQUIRED:${field}`);
    }
  }

  if (!["COD", "ONLINE"].includes(paymentMethod)) {
    throw new Error("INVALID_PAYMENT_METHOD");
  }

  const quantities = new Map();

  for (const item of orderItems) {
    const productId = item?.productId;
    const quantity = Number(item?.quantity);

    if (
      !mongoose.Types.ObjectId.isValid(productId) ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      throw new Error("INVALID_ORDER_ITEM");
    }

    const key = String(productId);
    quantities.set(key, (quantities.get(key) || 0) + quantity);
  }

  return { quantities, shippingAddress, paymentMethod };
};

const createShippingAddress = (address) => ({
  fullName: address.fullName.trim(),
  phone: address.phone.trim(),
  addressLine: address.addressLine.trim(),
  city: address.city.trim(),
  state: address.state.trim(),
  postalCode: address.postalCode.trim(),
  country: String(address.country || "India").trim(),
});

// ======================================
// CREATE NEW ORDER
// ======================================

const createOrder = async (req, res) => {
  let session;

  try {
    const { quantities, shippingAddress, paymentMethod } =
      validateOrderRequest(req);

    // ONLINE: create only a Razorpay order.
    // Do not create a MongoDB order or deduct stock yet.
    if (paymentMethod === "ONLINE") {
      const { finalOrderItems, itemsPrice } =
        await calculateProductItems(quantities);

      const totalPrice = itemsPrice; // Shipping is currently free.

      if (!Number.isFinite(totalPrice) || totalPrice <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid order total.",
        });
      }

      const amountInPaise = Math.round(totalPrice * 100);

      if (!Number.isSafeInteger(amountInPaise) || amountInPaise < 100) {
        return res.status(400).json({
          success: false,
          message: "Invalid Razorpay payment amount.",
        });
      }

      const razorpayOrder = await razorpay.orders.create({
        amount: amountInPaise,
        currency: "INR",
        receipt: `ss_${Date.now()}`,
        notes: {
          shop: "ShopSphere",
          customerId: String(req.user._id),
        },
      });

      return res.status(201).json({
        success: true,
        message: "Payment order created successfully.",
        razorpay: {
          keyId: process.env.RAZORPAY_KEY_ID,
          orderId: razorpayOrder.id,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
        },
      });
    }

    // COD: retain the existing behavior—save the order and deduct stock.
    session = await mongoose.startSession();
    let createdOrder;

    await session.withTransaction(async () => {
      const { finalOrderItems, itemsPrice } =
        await calculateProductItems(quantities, session);

      const shippingPrice = 0;
      const totalPrice = itemsPrice + shippingPrice;

      if (!Number.isFinite(totalPrice) || totalPrice <= 0) {
        throw new Error("INVALID_ORDER_TOTAL");
      }

      for (const item of finalOrderItems) {
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: item.product,
            isActive: true,
            stock: { $gte: item.quantity },
          },
          { $inc: { stock: -item.quantity } },
          { new: true, session }
        );

        if (!updatedProduct) {
          throw new Error(`INSUFFICIENT_STOCK:${item.name}`);
        }
      }

      const orders = await Order.create(
        [
          {
            user: req.user._id,
            orderItems: finalOrderItems,
            shippingAddress: createShippingAddress(shippingAddress),
            paymentMethod: "COD",
            itemsPrice,
            shippingPrice,
            totalPrice,
            paymentStatus: "Pending",
            orderStatus: "Processing",
          },
        ],
        { session }
      );

      createdOrder = orders[0];
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully!",
      order: createdOrder,
    });
  } catch (error) {
    console.error("Create order error:", error);

    if (error.message === "EMPTY_CART") {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    if (error.message.startsWith("ADDRESS_REQUIRED:")) {
      return res.status(400).json({
        success: false,
        message: `${error.message.split(":")[1]} is required.`,
      });
    }

    if (error.message === "INVALID_PAYMENT_METHOD") {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }

    if (error.message === "INVALID_ORDER_ITEM") {
      return res.status(400).json({
        success: false,
        message: "Invalid product or quantity.",
      });
    }

    if (error.message === "PRODUCT_UNAVAILABLE") {
      return res.status(400).json({
        success: false,
        message: "One or more products are unavailable.",
      });
    }

    if (error.message.startsWith("INSUFFICIENT_STOCK:")) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock for ${error.message.split(":")[1]}.`,
      });
    }

    if (error.message === "INVALID_ORDER_TOTAL") {
      return res.status(400).json({
        success: false,
        message: "Invalid order total.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to place your order. Please try again.",
    });
  } finally {
    if (session) await session.endSession();
  }
};

// ======================================
// VERIFY RAZORPAY PAYMENT
// ======================================

const verifyPayment = async (req, res) => {
  let session;

  try {
    const {
      orderItems,
      shippingAddress,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment verification details are incomplete.",
      });
    }

    // Verify the Razorpay order belongs to this customer and matches
    // the amount/currency expected by Razorpay.
    const razorpayOrder = await razorpay.orders.fetch(razorpay_order_id);

    if (
      String(razorpayOrder.notes?.customerId) !== String(req.user._id) ||
      razorpayOrder.currency !== "INR"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid Razorpay order.",
      });
    }

    // Verify the Razorpay signature.
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const receivedBuffer = Buffer.from(razorpay_signature, "hex");
    const generatedBuffer = Buffer.from(generatedSignature, "hex");

    if (
      receivedBuffer.length !== generatedBuffer.length ||
      !crypto.timingSafeEqual(receivedBuffer, generatedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment signature verification failed.",
      });
    }

    // Fetch payment from Razorpay; do not trust the browser response.
    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      payment.order_id !== razorpay_order_id ||
      payment.amount !== razorpayOrder.amount ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details do not match this checkout.",
      });
    }

    if (payment.status !== "captured") {
      return res.status(409).json({
        success: false,
        message: "Payment has not been captured yet.",
      });
    }

    // Recalculate prices from the database, not from frontend prices.
    const validation = validateOrderRequest({
      body: {
        orderItems,
        shippingAddress,
        paymentMethod: "ONLINE",
      },
    });

    const { quantities } = validation;

    session = await mongoose.startSession();

    let createdOrder;

    try {
      await session.withTransaction(async () => {
        const { finalOrderItems, itemsPrice } =
          await calculateProductItems(quantities, session);

        const shippingPrice = 0;
        const totalPrice = itemsPrice + shippingPrice;
        const expectedAmount = Math.round(totalPrice * 100);

        if (expectedAmount !== razorpayOrder.amount) {
          throw new Error("PAYMENT_AMOUNT_MISMATCH");
        }

        // Deduct stock only after payment is captured.
        for (const item of finalOrderItems) {
          const updatedProduct = await Product.findOneAndUpdate(
            {
              _id: item.product,
              isActive: true,
              stock: { $gte: item.quantity },
            },
            { $inc: { stock: -item.quantity } },
            { new: true, session }
          );

          if (!updatedProduct) {
            throw new Error(`INSUFFICIENT_STOCK:${item.name}`);
          }
        }

        const orders = await Order.create(
          [
            {
              user: req.user._id,
              orderItems: finalOrderItems,
              shippingAddress: createShippingAddress(shippingAddress),
              paymentMethod: "ONLINE",
              itemsPrice,
              shippingPrice,
              totalPrice,
              paymentStatus: "Paid",
              orderStatus: "Processing",
              razorpayOrderId: razorpay_order_id,
              razorpayPaymentId: razorpay_payment_id,
              razorpaySignature: razorpay_signature,
              paymentVerifiedAt: new Date(),
            },
          ],
          { session }
        );

        createdOrder = orders[0];
      });
    } catch (orderError) {
      // If payment was captured but order creation failed due to stock,
      // attempt to refund the captured payment.
      if (orderError.message.startsWith("INSUFFICIENT_STOCK:")) {
        try {
          await razorpay.payments.refund(razorpay_payment_id, {
            amount: payment.amount,
            notes: {
              customerId: String(req.user._id),
              reason: "Insufficient stock after payment",
            },
          });

          return res.status(409).json({
            success: false,
            refunded: true,
            message:
              "Payment was received, but stock is unavailable. A refund has been initiated.",
          });
        } catch (refundError) {
          console.error("Automatic refund error:", refundError);

          return res.status(500).json({
            success: false,
            refunded: false,
            message:
              "Payment was received but order creation and automatic refund failed. Please contact support.",
          });
        }
      }

      throw orderError;
    }

    return res.status(201).json({
      success: true,
      message: "Payment verified and order placed successfully.",
      order: createdOrder,
    });
  } catch (error) {
    console.error("Payment verification error:", error);

    if (error.message === "EMPTY_CART") {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    if (error.message.startsWith("ADDRESS_REQUIRED:")) {
      return res.status(400).json({
        success: false,
        message: `${error.message.split(":")[1]} is required.`,
      });
    }

    if (error.message === "INVALID_ORDER_ITEM") {
      return res.status(400).json({
        success: false,
        message: "Invalid product or quantity.",
      });
    }

    if (error.message === "PRODUCT_UNAVAILABLE") {
      return res.status(400).json({
        success: false,
        message: "One or more products are unavailable.",
      });
    }

    if (error.message === "PAYMENT_AMOUNT_MISMATCH") {
      return res.status(400).json({
        success: false,
        message: "Payment amount does not match the current order total.",
      });
    }

    if (error.message.startsWith("INSUFFICIENT_STOCK:")) {
      return res.status(409).json({
        success: false,
        message: `Insufficient stock for ${error.message.split(":")[1]}.`,
      });
    }

    return res.status(500).json({
      success: false,
      message:
        "Unable to verify payment. If money was deducted, please contact support.",
    });
  } finally {
    if (session) await session.endSession();
  }
};

// ======================================
// GET LOGGED-IN CUSTOMER ORDERS
// ======================================

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get my orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your orders.",
    });
  }
};

// ======================================
// GET SINGLE ORDER
// ======================================

const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findById(id)
      .populate("user", "name email phone")
      .populate("orderItems.product", "name images sku");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (
      req.user.role !== "admin" &&
      (
        !order.user ||
        order.user._id.toString() !== req.user._id.toString()
      )
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this order.",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Get order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order details.",
    });
  }
};

// ======================================
// ADMIN: GET ALL ORDERS
// ======================================

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate("user", "name email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get all orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders.",
    });
  }
};

// ======================================
// ADMIN: UPDATE ORDER STATUS
// ======================================

const updateOrderStatus = async (req, res) => {
  let session;

  try {
    const { id } = req.params;
    const { orderStatus } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const allowedStatuses = [
      "Processing",
      "Confirmed",
      "Shipped",
      "Out for Delivery",
      "Delivered",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    session = await mongoose.startSession();

    let updatedOrder;

    await session.withTransaction(async () => {
      const order = await Order.findById(id).session(session);

      if (!order) {
        throw new Error("ORDER_NOT_FOUND");
      }

      if (
        order.orderStatus === "Delivered" ||
        order.orderStatus === "Cancelled"
      ) {
        throw new Error("ORDER_ALREADY_FINAL");
      }

      if (
        orderStatus === "Cancelled" &&
        !["Processing", "Confirmed"].includes(order.orderStatus)
      ) {
        throw new Error("CANCELLATION_NOT_ALLOWED");
      }

      if (
        orderStatus === "Cancelled" &&
        order.paymentMethod === "ONLINE" &&
        order.paymentStatus === "Paid"
      ) {
        throw new Error("ONLINE_REFUND_REQUIRED");
      }

      // Restore stock only if it was previously deducted.
      // Pending online orders have not deducted stock.
      if (
        orderStatus === "Cancelled" &&
        (
          order.paymentMethod === "COD" ||
          order.paymentStatus === "Paid"
        )
      ) {
        for (const item of order.orderItems) {
          if (!item.product) continue;

          await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } },
            { session }
          );
        }
      }

      order.orderStatus = orderStatus;

      await order.save({ session });

      updatedOrder = order;
    });

    return res.status(200).json({
      success: true,
      message:
        orderStatus === "Cancelled"
          ? "Order cancelled and inventory restored successfully."
          : "Order status updated successfully.",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Update order status error:", error);

    if (error.message === "ORDER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (error.message === "ORDER_ALREADY_FINAL") {
      return res.status(400).json({
        success: false,
        message: "This order can no longer be updated.",
      });
    }

    if (error.message === "CANCELLATION_NOT_ALLOWED") {
      return res.status(400).json({
        success: false,
        message:
          "Only Processing or Confirmed orders can be cancelled automatically.",
      });
    }

    if (error.message === "ONLINE_REFUND_REQUIRED") {
      return res.status(400).json({
        success: false,
        message:
          "This online order has been paid. Process a refund before cancelling it.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update order status.",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};
// ======================================
// CUSTOMER: CANCEL OWN ORDER
// ======================================

const cancelMyOrder = async (req, res) => {
  let session;

  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    session = await mongoose.startSession();

    let cancelledOrder;

    await session.withTransaction(async () => {
      // Find the order belonging to the logged-in customer only.
      const order = await Order.findOne({
        _id: id,
        user: req.user._id,
      }).session(session);

      if (!order) {
        throw new Error("ORDER_NOT_FOUND");
      }

      if (order.orderStatus === "Cancelled") {
        throw new Error("ORDER_ALREADY_CANCELLED");
      }

      // Customer cancellation is allowed only before shipping.
      if (!["Processing", "Confirmed"].includes(order.orderStatus)) {
        throw new Error("CANCELLATION_NOT_ALLOWED");
      }

      // Do not cancel a captured online payment without processing a refund.
      if (
        order.paymentMethod === "ONLINE" &&
        order.paymentStatus === "Paid"
      ) {
        throw new Error("ONLINE_REFUND_REQUIRED");
      }

      // COD stock was deducted when the order was created.
      // Online stock is deducted only after payment capture.
      if (
        order.paymentMethod === "COD" ||
        order.paymentStatus === "Paid"
      ) {
        for (const item of order.orderItems) {
          if (!item.product) continue;

          await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } },
            { session }
          );
        }
      }

      order.orderStatus = "Cancelled";
      await order.save({ session });

      cancelledOrder = order;
    });

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully.",
      order: cancelledOrder,
    });
  } catch (error) {
    console.error("Customer cancel order error:", error);

    if (error.message === "ORDER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (error.message === "ORDER_ALREADY_CANCELLED") {
      return res.status(400).json({
        success: false,
        message: "This order has already been cancelled.",
      });
    }

    if (error.message === "CANCELLATION_NOT_ALLOWED") {
      return res.status(400).json({
        success: false,
        message: "Only Processing or Confirmed orders can be cancelled.",
      });
    }

    if (error.message === "ONLINE_REFUND_REQUIRED") {
      return res.status(400).json({
        success: false,
        message:
          "This online order has been paid. A refund must be processed before cancellation.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to cancel your order. Please try again.",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  cancelMyOrder,
};


const mongoose = require("mongoose");
const Order = require("../models/Order");
const razorpay = require("../config/razorpay");

// ======================================
// RECORD FAILED PAYMENT ATTEMPT
// ======================================

const recordPaymentFailure = async (req, res) => {
  try {
    const { orderId, razorpay_payment_id } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(orderId) ||
      !razorpay_payment_id
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment failure details.",
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (
      order.paymentMethod !== "ONLINE" ||
      !order.razorpayOrderId
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid online payment order.",
      });
    }

    // Never trust failure details sent by the browser.
    // Fetch the actual payment status from Razorpay.
    const payment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (payment.order_id !== order.razorpayOrderId) {
      return res.status(400).json({
        success: false,
        message: "Payment does not belong to this order.",
      });
    }

    if (payment.status === "captured") {
      return res.status(409).json({
        success: false,
        message:
          "This payment was captured. Please complete payment verification.",
      });
    }

    if (payment.status !== "failed") {
      return res.status(400).json({
        success: false,
        message: "This payment is not marked as failed by Razorpay.",
      });
    }

    // Keep the order pending so the customer can retry.
    // A failed attempt must not overwrite a successful payment.
    if (order.paymentStatus !== "Paid") {
      order.paymentFailureReason =
        payment.error_description ||
        payment.error_reason ||
        "Payment attempt failed. Customer can retry.";

      await order.save();
    }

    return res.status(200).json({
      success: true,
      message: "Failed payment attempt recorded.",
      order,
    });
  } catch (error) {
    console.error("Record payment failure error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to record payment failure.",
    });
  }
};

module.exports = {
  recordPaymentFailure,
};

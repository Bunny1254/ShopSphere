import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  ArrowLeft,
  ArrowRight,
  MapPin,
  User,
  Phone,
  Truck,
  ShieldCheck,
  CheckCircle2,
  LoaderCircle,
  Package,
  CreditCard,
  Wallet,
} from "lucide-react";

import API from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);

const getItemPrice = (item) =>
  Number(item.product?.discountPrice ?? item.product?.price) || 0;

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export default function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const savedAddresses = user?.addresses || [];
  const [selectedAddressId, setSelectedAddressId] = useState("");

  const [cartItems, setCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("COD");

  const [form, setForm] = useState({
    fullName: user?.name || "",
    phone: user?.phone || "",
    addressLine: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  });

  useEffect(() => {
    const loadCart = async () => {
      try {
        setError("");

        const response = await API.get("/cart");

        setCartItems(
          (response.data.items || []).filter((item) => item.product)
        );
      } catch (err) {
        console.error("Checkout cart load error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load your cart. Please log in and try again."
        );
      } finally {
        setCartLoading(false);
      }
    };

    loadCart();
  }, []);

  useEffect(() => {
    setForm((previous) => ({
      ...previous,
      fullName: previous.fullName || user?.name || "",
      phone: previous.phone || user?.phone || "",
    }));
  }, [user]);

  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (total, item) =>
          total + getItemPrice(item) * (Number(item.quantity) || 0),
        0
      ),
    [cartItems]
  );

  const totalItems = useMemo(
    () =>
      cartItems.reduce(
        (total, item) => total + (Number(item.quantity) || 0),
        0
      ),
    [cartItems]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };
  const handleSavedAddressChange = (event) => {
  const addressId = event.target.value;
  setSelectedAddressId(addressId);

  if (!addressId) {
    setForm((previous) => ({
      ...previous,
      addressLine: "",
      city: "",
      state: "",
      postalCode: "",
      country: "India",
    }));
    return;
  }

  const address = savedAddresses.find(
    (item) => item._id === addressId
  );

  if (!address) return;

  setForm((previous) => ({
    ...previous,
    fullName: address.fullName || previous.fullName,
    phone: address.phone || previous.phone,
    addressLine: address.street || "",
    city: address.city || "",
    state: address.state || "",
    postalCode: address.postalCode || "",
    country: address.country || "India",
  }));
};

  const validateForm = () => {
    const requiredFields = [
      ["fullName", "Full name"],
      ["phone", "Phone number"],
      ["addressLine", "Address"],
      ["city", "City"],
      ["state", "State"],
      ["postalCode", "Postal code"],
    ];

    for (const [field, label] of requiredFields) {
      if (!String(form[field] || "").trim()) {
        return `${label} is required.`;
      }
    }

    const phone = form.phone.replace(/\D/g, "");

    if (phone.length !== 10) {
      return "Please enter a valid 10-digit Indian phone number.";
    }

    if (!/^\d{6}$/.test(form.postalCode.trim())) {
      return "Please enter a valid 6-digit PIN code.";
    }

    if (cartItems.length === 0) {
      return "Your cart is empty.";
    }

    for (const item of cartItems) {
      if (
        !item.product?._id ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1
      ) {
        return "Your cart contains an invalid product. Please review it.";
      }
    }

    return "";
  };

  const clearServerCart = async () => {
    await Promise.all(
      cartItems.map((item) =>
        API.delete(`/cart/items/${item.product._id}`)
      )
    );

    setCartItems([]);
  };

  const handlePaymentSuccess = async (
  razorpayResponse,
  orderData,
  razorpayOrderId
) => {
  try {
    const response = await API.post("/orders/verify-payment", {
      orderItems: orderData.orderItems,
      shippingAddress: orderData.shippingAddress,
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayResponse.razorpay_payment_id,
      razorpay_signature: razorpayResponse.razorpay_signature,
    });

    const verifiedOrder = response.data?.order;

    if (!verifiedOrder?._id) {
      throw new Error("Payment verification response was incomplete.");
    }

    await clearServerCart();
    setPlacedOrder(verifiedOrder);
    setError("");
  } catch (err) {
    console.error("Payment verification error:", err);

    setError(
      err.response?.data?.message ||
        err.message ||
        "Payment verification could not be completed. Please check My Orders before retrying."
    );
  } finally {
    setSubmitting(false);
  }
};

  const handlePlaceOrder = async (event) => {
    event.preventDefault();
    setError("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);

    try {
      if (paymentMethod === "ONLINE") {
        const scriptLoaded = await loadRazorpayScript();

        if (!scriptLoaded) {
          throw new Error(
            "Unable to load Razorpay Checkout. Please check your internet connection."
          );
        }
      }

      const orderData = {
        orderItems: cartItems.map((item) => ({
          productId: item.product._id,
          quantity: Number(item.quantity),
        })),
        shippingAddress: {
          fullName: form.fullName.trim(),
          phone: form.phone.trim(),
          addressLine: form.addressLine.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          postalCode: form.postalCode.trim(),
          country: form.country.trim() || "India",
        },
        paymentMethod,
      };

     const response = await API.post("/orders", orderData);

if (paymentMethod === "COD") {
  const order =
    response.data?.order ||
    response.data?.data?.order ||
    response.data?.data ||
    response.data;

  if (!order?._id) {
    console.error("Unexpected COD order response:", response.data);
    throw new Error(
      "The order response was incomplete. Please check My Orders before trying again."
    );
  }

  await clearServerCart();
  setPlacedOrder(order);
  return;
}

const razorpayDetails = response.data?.razorpay;

if (
  !razorpayDetails?.keyId ||
  !razorpayDetails?.orderId ||
  !razorpayDetails?.amount
) {
  console.error("Unexpected Razorpay response:", response.data);
  throw new Error("Razorpay order details are missing.");
}
      const options = {
        key: razorpayDetails.keyId,
        amount: razorpayDetails.amount,
        currency: razorpayDetails.currency || "INR",
        name: "ShopSphere",
        description: "ShopSphere purchase",
        order_id: razorpayDetails.orderId,

        prefill: {
          name: form.fullName.trim(),
          contact: form.phone.trim(),
          email: user?.email || "",
        },


        theme: {
          color: "#1760D6",
        },

        handler: async (razorpayResponse) => {
  await handlePaymentSuccess(
    razorpayResponse,
    orderData,
    razorpayDetails.orderId
  );
},

        modal: {
          ondismiss: () => {
            setSubmitting(false);
            setError(
              "Payment window closed. Your order is still pending payment. You can try again from checkout."
            );
          },
        },
      };

      const razorpayInstance = new window.Razorpay(options);

      razorpayInstance.on("payment.failed", async (paymentResponse) => {
        console.error("Razorpay payment failed:", paymentResponse.error);

        const failedPaymentId =
          paymentResponse.error?.metadata?.payment_id;

        try {
          if (failedPaymentId) {
            await API.post("/orders/payment-failure", {
              orderId: order._id,
              razorpay_payment_id: failedPaymentId,
            });
          }
        } catch (failureRecordError) {
          console.error(
            "Could not record payment failure:",
            failureRecordError
          );
        } finally {
          setSubmitting(false);

          setError(
            paymentResponse.error?.description ||
              "Payment failed. Your order remains pending. You can retry payment."
          );
        }
      });

      razorpayInstance.open();
    } catch (err) {
      console.error("Checkout error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to place your order. Please try again."
      );

      setSubmitting(false);
    }
  };

  if (placedOrder) {
    const isOnlinePayment = placedOrder.paymentMethod === "ONLINE";

    return (
      <div className="flex min-h-[75vh] items-center justify-center bg-[#F8F8F6] px-4 py-12">
        <div className="w-full max-w-xl rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-sm sm:p-12">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
            <CheckCircle2 size={42} className="text-green-600" />
          </div>

          <p className="mt-7 text-sm font-bold uppercase tracking-widest text-green-600">
            Order successfully placed
          </p>

          <h1 className="mt-3 text-3xl font-extrabold text-[#172033]">
            Thank you for shopping!
          </h1>

          <p className="mt-3 text-sm leading-7 text-gray-500">
            Your ShopSphere order has been received. You can check its
            details and tracking status from your orders section.
          </p>

          <div className="mt-8 rounded-2xl bg-[#F8F8F6] p-5 text-left">
            <div className="flex justify-between gap-4 text-sm">
              <span className="text-gray-500">Order ID</span>
              <span className="break-all text-right font-bold text-[#172033]">
                {placedOrder._id}
              </span>
            </div>

            <div className="mt-4 flex justify-between text-sm">
              <span className="text-gray-500">Total amount</span>
              <span className="font-bold text-[#1760D6]">
                {formatPrice(placedOrder.totalPrice)}
              </span>
            </div>

            <div className="mt-4 flex justify-between gap-3 text-sm">
              <span className="text-gray-500">Payment method</span>
              <span className="text-right font-semibold text-[#172033]">
                {isOnlinePayment
                  ? "Online Payment (Razorpay)"
                  : "Cash on Delivery"}
              </span>
            </div>

            <div className="mt-4 flex justify-between text-sm">
              <span className="text-gray-500">Payment status</span>
              <span
                className={`font-semibold ${
                  placedOrder.paymentStatus === "Paid"
                    ? "text-green-600"
                    : "text-orange-600"
                }`}
              >
                {placedOrder.paymentStatus}
              </span>
            </div>

            <div className="mt-4 flex justify-between text-sm">
              <span className="text-gray-500">Order status</span>
              <span className="font-semibold text-orange-600">
                {placedOrder.orderStatus}
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => navigate("/orders")}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1760D6] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              View My Orders
              <ArrowRight size={17} />
            </button>

            <Link
              to="/shop"
              className="flex flex-1 items-center justify-center rounded-xl border border-gray-200 px-5 py-3.5 text-sm font-bold text-[#172033] transition hover:bg-gray-50"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cartLoading) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center bg-[#F8F8F6]">
        <p className="text-sm text-gray-500">Loading your cart…</p>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="flex min-h-[75vh] flex-col items-center justify-center bg-[#F8F8F6] px-6 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-50">
          <ShoppingBag size={36} className="text-[#1760D6]" />
        </div>

        <h1 className="mt-6 text-2xl font-extrabold text-[#172033]">
          Your cart is empty
        </h1>

        <p className="mt-3 max-w-md text-sm leading-6 text-gray-500">
          Add some products to your cart before proceeding to checkout.
        </p>

        {error && (
          <p className="mt-4 max-w-md rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </p>
        )}

        <Link
          to="/shop"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#1760D6] px-6 py-3.5 text-sm font-bold text-white hover:bg-blue-700"
        >
          Explore Products
          <ArrowRight size={17} />
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F8F6] px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <Link
            to="/cart"
            className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#1760D6] hover:gap-3"
          >
            <ArrowLeft size={17} />
            Back to Cart
          </Link>

          <p className="flex items-center gap-2 text-sm font-semibold text-[#1760D6]">
            <ShieldCheck size={17} />
            Secure Checkout
          </p>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#172033] sm:text-4xl">
            Complete Your Order
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Enter your delivery details and review your order.
          </p>
        </div>

        <form onSubmit={handlePlaceOrder}>
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-7 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#1760D6]">
                    <MapPin size={21} />
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-[#172033]">
                      Delivery Address
                    </h2>
                    <p className="mt-1 text-xs text-gray-400">
                      Where should we deliver your order?
                    </p>
                  </div>
                </div>
                {savedAddresses.length > 0 && (
  <div className="mb-5">
    <label className="mb-2 block text-sm font-semibold text-gray-700">
      Use a saved address
    </label>

    <select
      value={selectedAddressId}
      onChange={handleSavedAddressChange}
      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm outline-none focus:border-blue-500 focus:bg-white"
    >
      <option value="">Enter a new address</option>

      {savedAddresses.map((address) => (
        <option key={address._id} value={address._id}>
          {address.fullName} — {address.street}, {address.city}
        </option>
      ))}
    </select>
  </div>
)}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Full Name *
                    </label>

                    <div className="relative">
                      <User
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        type="text"
                        name="fullName"
                        value={form.fullName}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        maxLength={100}
                        required
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Phone Number *
                    </label>

                    <div className="relative">
                      <Phone
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="10-digit mobile number"
                        maxLength={10}
                        required
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      House / Flat / Street Address *
                    </label>

                    <textarea
                      name="addressLine"
                      value={form.addressLine}
                      onChange={handleChange}
                      placeholder="House number, building, street, locality..."
                      rows={3}
                      maxLength={300}
                      required
                      className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      City *
                    </label>

                    <input
                      type="text"
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      placeholder="Mumbai"
                      maxLength={100}
                      required
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      State *
                    </label>

                    <input
                      type="text"
                      name="state"
                      value={form.state}
                      onChange={handleChange}
                      placeholder="Maharashtra"
                      maxLength={100}
                      required
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      PIN Code *
                    </label>

                    <input
                      type="text"
                      name="postalCode"
                      value={form.postalCode}
                      onChange={handleChange}
                      placeholder="400001"
                      maxLength={6}
                      required
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Country
                    </label>

                    <input
                      type="text"
                      name="country"
                      value={form.country}
                      readOnly
                      className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 px-4 py-3.5 text-sm text-gray-500 outline-none"
                    />
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#1760D6]">
                    <ShieldCheck size={21} />
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-[#172033]">
                      Payment Method
                    </h2>
                    <p className="mt-1 text-xs text-gray-400">
                      Select how you want to pay.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <label
                    className={`flex cursor-pointer items-center gap-4 rounded-xl border-2 p-5 transition ${
                      paymentMethod === "COD"
                        ? "border-blue-500 bg-blue-50/50"
                        : "border-gray-200 hover:border-blue-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="COD"
                      checked={paymentMethod === "COD"}
                      onChange={() => setPaymentMethod("COD")}
                      className="h-4 w-4 accent-blue-600"
                    />

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#1760D6]">
                      <Wallet size={22} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-[#172033]">
                        Cash on Delivery
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Pay when your order arrives.
                      </p>
                    </div>

                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                      Available
                    </span>
                  </label>

                  <label
                    className={`flex cursor-pointer items-center gap-4 rounded-xl border-2 p-5 transition ${
                      paymentMethod === "ONLINE"
                        ? "border-blue-500 bg-blue-50/50"
                        : "border-gray-200 hover:border-blue-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="ONLINE"
                      checked={paymentMethod === "ONLINE"}
                      onChange={() => setPaymentMethod("ONLINE")}
                      className="h-4 w-4 accent-blue-600"
                    />

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#1760D6]">
                      <CreditCard size={22} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-[#172033]">
                        Pay Online
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        UPI, debit card, credit card and other supported methods.
                      </p>
                    </div>

                    <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                      Razorpay
                    </span>
                  </label>
                </div>

                <div className="mt-5 flex items-start gap-3 rounded-xl bg-gray-50 p-4">
                  <ShieldCheck
                    size={18}
                    className="mt-0.5 shrink-0 text-green-600"
                  />

                  <p className="text-xs leading-6 text-gray-500">
                    {paymentMethod === "ONLINE"
                      ? "You will be redirected to Razorpay's secure payment window to complete your transaction."
                      : "You can pay in cash when your order is delivered."}
                  </p>
                </div>
              </section>
            </div>

            <aside className="lg:sticky lg:top-8">
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold text-[#172033]">
                  Order Summary
                </h2>

                <p className="mt-1 text-xs text-gray-400">
                  {totalItems} items in your order
                </p>

                <div className="mt-6 max-h-72 space-y-4 overflow-y-auto">
                  {cartItems.map((item) => {
                    const product = item.product;
                    const price = getItemPrice(item);

                    return (
                      <div
                        key={product._id}
                        className="flex items-center gap-3"
                      >
                        <div className="relative h-16 w-16 shrink-0 rounded-xl bg-[#F8F8F6]">
                          {product.images?.[0] ? (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="h-full w-full rounded-xl object-contain p-2"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <Package className="text-gray-300" />
                            </div>
                          )}

                          <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#172033] text-[10px] font-bold text-white">
                            {item.quantity}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#172033]">
                            {product.name}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            Qty: {item.quantity}
                          </p>
                        </div>

                        <p className="shrink-0 text-sm font-bold text-[#172033]">
                          {formatPrice(price * item.quantity)}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 space-y-4 border-t border-gray-100 pt-5">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Subtotal</span>
                    <span className="font-semibold text-[#172033]">
                      {formatPrice(subtotal)}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Delivery</span>
                    <span className="font-semibold text-green-600">Free</span>
                  </div>
                </div>

                <div className="mt-5 flex justify-between border-t border-gray-100 pt-5">
                  <span className="font-bold text-[#172033]">Total</span>
                  <span className="text-xl font-extrabold text-[#1760D6]">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                {error && (
                  <div className="mt-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm leading-6 text-red-600">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || cartItems.length === 0}
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1760D6] px-5 py-4 text-sm font-bold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle size={19} className="animate-spin" />
                      {paymentMethod === "ONLINE"
                        ? "Opening Payment..."
                        : "Placing Order..."}
                    </>
                  ) : (
                    <>
                      {paymentMethod === "ONLINE" ? "Pay Now" : "Place Order"}
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>

                <div className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-400">
                  <ShieldCheck size={15} />
                  Your order details are securely submitted.
                </div>
              </div>

              <div className="mt-4 flex items-start gap-3 rounded-xl border border-gray-100 bg-white p-4">
                <Truck size={20} className="shrink-0 text-[#1760D6]" />
                <p className="text-xs leading-5 text-gray-500">
                  Your delivery address and order details will be saved with
                  your purchase.
                </p>
              </div>
            </aside>
          </div>
        </form>
      </div>
    </div>
  );
}
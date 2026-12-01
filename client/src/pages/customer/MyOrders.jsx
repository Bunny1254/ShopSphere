import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  ShoppingBag,
  ArrowRight,
  CalendarDays,
  MapPin,
  CreditCard,
  RefreshCw,
  X,
  CheckCircle2,
  Clock,
  Truck,
  PackageCheck,
  AlertCircle,
  Ban,
} from "lucide-react";

import API from "../../services/api";

const ORDER_STATUSES = [
  "Processing",
  "Confirmed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

const CANCELLABLE_STATUSES = ["Processing", "Confirmed"];

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatPrice = (price) =>
  `₹${Number(price || 0).toLocaleString("en-IN")}`;

const canCancelOrder = (order) =>
  CANCELLABLE_STATUSES.includes(order?.orderStatus) &&
  !(
    order?.paymentMethod === "ONLINE" &&
    order?.paymentStatus === "Paid"
  );

const getStatusStyle = (status) => {
  switch (status) {
    case "Delivered":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Shipped":
    case "Out for Delivery":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "Confirmed":
      return "bg-indigo-50 text-indigo-700 border-indigo-200";
    case "Cancelled":
      return "bg-red-50 text-red-700 border-red-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
};

const getStatusIcon = (status) => {
  switch (status) {
    case "Delivered":
      return <PackageCheck size={15} />;
    case "Shipped":
    case "Out for Delivery":
      return <Truck size={15} />;
    case "Confirmed":
      return <CheckCircle2 size={15} />;
    case "Cancelled":
      return <X size={15} />;
    default:
      return <Clock size={15} />;
  }
};

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancellingOrderId, setCancellingOrderId] = useState("");
  const [cancelError, setCancelError] = useState("");
  const [cancelSuccess, setCancelSuccess] = useState("");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/orders/myorders");

      const fetchedOrders =
        response.data.orders ||
        response.data.data?.orders ||
        response.data.data ||
        [];

      setOrders(Array.isArray(fetchedOrders) ? fetchedOrders : []);
    } catch (err) {
      console.error("Fetch orders error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelOrder = async (order) => {
    if (!canCancelOrder(order)) return;

    const confirmed = window.confirm(
      `Are you sure you want to cancel order #${order._id}?`
    );

    if (!confirmed) return;

    try {
      setCancellingOrderId(order._id);
      setCancelError("");
      setCancelSuccess("");

      await API.put(`/orders/${order._id}/cancel`);

      setCancelSuccess(`Order #${order._id} was cancelled successfully.`);

      if (selectedOrder?._id === order._id) {
        setSelectedOrder((current) =>
          current
            ? {
                ...current,
                orderStatus: "Cancelled",
              }
            : current
        );
      }

      await fetchOrders();
    } catch (err) {
      console.error("Cancel order error:", err);

      setCancelError(
        err.response?.data?.message ||
          "Unable to cancel this order. Please try again."
      );
    } finally {
      setCancellingOrderId("");
    }
  };

  const totalSpent = orders.reduce(
    (total, order) => total + Number(order.totalPrice || 0),
    0
  );

  return (
    <div className="min-h-screen bg-[#f8f9fc]">
      {/* PAGE HEADER */}
      <section className="bg-[#111827] px-5 py-12 text-white sm:px-8 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-4 flex items-center gap-2 text-sm text-gray-400">
            <Link to="/" className="transition hover:text-white">
              Home
            </Link>
            <span>/</span>
            <span className="text-white">My Orders</span>
          </div>

          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-400">
                Your shopping journey
              </p>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                My Orders
              </h1>

              <p className="mt-3 max-w-lg text-sm text-gray-400 sm:text-base">
                Track your purchases, view order details and stay updated
                on your deliveries.
              </p>
            </div>

            <Link
              to="/shop"
              className="inline-flex w-fit items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-gray-900 transition hover:bg-emerald-400"
            >
              Continue Shopping
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-16">
        {/* CANCELLATION FEEDBACK */}
        {cancelSuccess && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
            {cancelSuccess}
          </div>
        )}

        {cancelError && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
            {cancelError}
          </div>
        )}

        {/* SUMMARY CARDS */}
        <div className="mb-9 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ShoppingBag size={21} />
            </div>

            <p className="text-sm text-gray-500">Total Orders</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">
              {orders.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CreditCard size={21} />
            </div>

            <p className="text-sm text-gray-500">Total Order Value</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">
              {formatPrice(totalSpent)}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Package size={21} />
            </div>

            <p className="text-sm text-gray-500">Active Orders</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">
              {
                orders.filter(
                  (order) =>
                    !["Delivered", "Cancelled"].includes(order.orderStatus)
                ).length
              }
            </h2>
          </div>
        </div>

        {/* ORDERS HEADER */}
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Order History</h2>
            <p className="mt-1 text-sm text-gray-500">
              All your purchases in one place.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            disabled={loading}
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Orders
          </button>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white py-20">
            <RefreshCw
              className="mb-4 animate-spin text-emerald-600"
              size={32}
            />
            <p className="text-sm text-gray-500">Loading your orders...</p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
            <AlertCircle className="mx-auto mb-3 text-red-500" size={30} />
            <p className="font-semibold text-red-700">{error}</p>

            <button
              onClick={fetchOrders}
              className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && orders.length === 0 && (
          <div className="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
              <Package size={34} className="text-gray-400" />
            </div>

            <h3 className="text-xl font-bold text-gray-900">No orders yet</h3>

            <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
              You haven't placed any orders yet. Explore our products and
              find something you love.
            </p>

            <Link
              to="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gray-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600"
            >
              Explore Shop
              <ArrowRight size={17} />
            </Link>
          </div>
        )}

        {/* ORDER LIST */}
        {!loading && !error && orders.length > 0 && (
          <div className="space-y-5">
            {orders.map((order) => (
              <div
                key={order._id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:px-7">
                  <div className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-3">
                    <div>
                      <p className="mb-1 text-xs text-gray-400">ORDER PLACED</p>
                      <div className="flex items-center gap-2 text-sm font-semibold text-gray-800">
                        <CalendarDays size={15} className="text-gray-400" />
                        {formatDate(order.createdAt)}
                      </div>
                    </div>

                    <div>
                      <p className="mb-1 text-xs text-gray-400">TOTAL AMOUNT</p>
                      <p className="text-sm font-bold text-gray-900">
                        {formatPrice(order.totalPrice)}
                      </p>
                    </div>

                    <div className="col-span-2 sm:col-span-1">
                      <p className="mb-1 text-xs text-gray-400">ORDER ID</p>
                      <p className="max-w-[150px] truncate text-sm font-medium text-gray-700">
                        #{order._id}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                        order.orderStatus
                      )}`}
                    >
                      {getStatusIcon(order.orderStatus)}
                      {order.orderStatus}
                    </span>

                    <span
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                        order.paymentStatus === "Paid"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-amber-200 bg-amber-50 text-amber-700"
                      }`}
                    >
                      {order.paymentStatus}
                    </span>
                  </div>
                </div>

                <div className="p-5 sm:px-7">
                  <div className="space-y-4">
                    {(order.orderItems || []).map((item, index) => (
                      <div
                        key={item._id || index}
                        className="flex items-center gap-4"
                      >
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                          <img
                            src={item.image || ""}
                            alt={item.name}
                            className="h-full w-full object-cover"
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                            }}
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-sm font-semibold text-gray-900">
                            {item.name}
                          </h3>
                          <p className="mt-1 text-xs text-gray-500">
                            Quantity: {item.quantity}
                          </p>
                        </div>

                        <p className="shrink-0 text-sm font-bold text-gray-900">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 flex flex-col justify-between gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <MapPin size={15} />
                      Delivery to {order.shippingAddress?.city || "your address"}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-gray-900 hover:bg-gray-900 hover:text-white"
                      >
                        View Order Details
                        <ArrowRight size={16} />
                      </button>

                      <button
                        onClick={() => handleCancelOrder(order)}
                        disabled={
                          !canCancelOrder(order) ||
                          cancellingOrderId === order._id
                        }
                        title={
                          canCancelOrder(order)
                            ? "Cancel this order"
                            : "Cancellation is unavailable for this order status or payment"
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400"
                      >
                        {cancellingOrderId === order._id ? (
                          <RefreshCw size={15} className="animate-spin" />
                        ) : (
                          <Ban size={15} />
                        )}
                        {cancellingOrderId === order._id
                          ? "Cancelling..."
                          : "Cancel Order"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white p-5 sm:px-7">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Order Details</h2>
                <p className="mt-1 text-xs text-gray-500">
                  Order #{selectedOrder._id}
                </p>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100"
                aria-label="Close order details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-5 sm:p-7">
              {/* STATUS */}
              <div className="rounded-xl bg-gray-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-gray-500">ORDER STATUS</p>
                    <p className="mt-1 font-bold text-gray-900">
                      {selectedOrder.orderStatus}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                      selectedOrder.orderStatus
                    )}`}
                  >
                    {getStatusIcon(selectedOrder.orderStatus)}
                    {selectedOrder.orderStatus}
                  </span>
                </div>

                {selectedOrder.orderStatus !== "Cancelled" && (
                  <div className="mt-5">
                    <div className="mb-2 flex justify-between text-[10px] text-gray-400">
                      <span>Order placed</span>
                      <span>Delivered</span>
                    </div>

                    <div className="flex items-center">
                      {ORDER_STATUSES.map((status, index) => {
                        const currentIndex = ORDER_STATUSES.indexOf(
                          selectedOrder.orderStatus
                        );

                        const active = index <= currentIndex;

                        return (
                          <div
                            key={status}
                            className="flex flex-1 items-center last:flex-none"
                          >
                            <div
                              className={`h-3 w-3 shrink-0 rounded-full ${
                                active ? "bg-emerald-500" : "bg-gray-300"
                              }`}
                              title={status}
                            />
                            {index !== ORDER_STATUSES.length - 1 && (
                              <div
                                className={`h-1 w-full ${
                                  index < currentIndex
                                    ? "bg-emerald-500"
                                    : "bg-gray-300"
                                }`}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-2 flex justify-between gap-1 text-[9px] text-gray-400 sm:text-[10px]">
                      <span>Processing</span>
                      <span>Confirmed</span>
                      <span>Shipped</span>
                      <span>Out for Delivery</span>
                      <span>Delivered</span>
                    </div>
                  </div>
                )}

                {selectedOrder.orderStatus === "Cancelled" && (
                  <p className="mt-3 text-sm text-red-600">
                    This order has been cancelled.
                  </p>
                )}

                <div className="mt-4 border-t border-gray-200 pt-4">
                  <button
                    onClick={() => handleCancelOrder(selectedOrder)}
                    disabled={
                      !canCancelOrder(selectedOrder) ||
                      cancellingOrderId === selectedOrder._id
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400"
                  >
                    {cancellingOrderId === selectedOrder._id ? (
                      <RefreshCw size={15} className="animate-spin" />
                    ) : (
                      <Ban size={15} />
                    )}
                    {cancellingOrderId === selectedOrder._id
                      ? "Cancelling..."
                      : "Cancel Order"}
                  </button>

                  {!canCancelOrder(selectedOrder) && (
                    <p className="mt-2 text-xs text-gray-500">
                      This order can no longer be cancelled from your account.
                    </p>
                  )}
                </div>
              </div>

              {/* ITEMS */}
              <div>
                <h3 className="mb-4 font-bold text-gray-900">Items Ordered</h3>

                <div className="space-y-4">
                  {(selectedOrder.orderItems || []).map((item, index) => (
                    <div
                      key={item._id || index}
                      className="flex items-center gap-4"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-16 w-16 rounded-xl bg-gray-100 object-cover"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-gray-900">
                          {item.name}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {item.quantity} × {formatPrice(item.price)}
                        </p>
                      </div>

                      <p className="text-sm font-bold text-gray-900">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* PRICE SUMMARY */}
              <div className="rounded-xl border border-gray-100 p-4">
                <h3 className="mb-3 font-bold text-gray-900">
                  Payment Summary
                </h3>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Items total</span>
                    <span>{formatPrice(selectedOrder.itemsPrice)}</span>
                  </div>

                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span>{formatPrice(selectedOrder.shippingPrice)}</span>
                  </div>

                  <div className="flex justify-between border-t border-gray-100 pt-3 font-bold text-gray-900">
                    <span>Total</span>
                    <span>{formatPrice(selectedOrder.totalPrice)}</span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-gray-100 pt-4 text-sm">
                  <span className="text-gray-500">Payment method</span>
                  <span className="font-semibold text-gray-900">
                    {selectedOrder.paymentMethod}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap justify-between gap-2 text-sm">
                  <span className="text-gray-500">Payment status</span>
                  <span className="font-semibold text-gray-900">
                    {selectedOrder.paymentStatus}
                  </span>
                </div>
              </div>

              {/* SHIPPING ADDRESS */}
              <div>
                <h3 className="mb-3 font-bold text-gray-900">Delivery Address</h3>

                <div className="rounded-xl bg-gray-50 p-4 text-sm leading-6 text-gray-600">
                  <p className="font-semibold text-gray-900">
                    {selectedOrder.shippingAddress?.fullName}
                  </p>

                  <p>{selectedOrder.shippingAddress?.phone}</p>
                  <p>{selectedOrder.shippingAddress?.addressLine}</p>

                  <p>
                    {selectedOrder.shippingAddress?.city},{" "}
                    {selectedOrder.shippingAddress?.state} -{" "}
                    {selectedOrder.shippingAddress?.postalCode}
                  </p>

                  <p>{selectedOrder.shippingAddress?.country}</p>
                </div>
              </div>

              <div className="text-xs text-gray-400">
                Order placed on {formatDate(selectedOrder.createdAt)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOrders;
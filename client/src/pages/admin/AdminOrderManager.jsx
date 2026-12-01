import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Package,
  IndianRupee,
  Clock,
  CheckCircle,
  Eye,
  X,
  RefreshCw,
  Truck,
  MapPin,
  User,
  Calendar,
  CreditCard,
  ShoppingBag,
  AlertCircle,
} from "lucide-react";
import API from "../../services/api";

// Statuses that the backend allows admins to assign.
const ORDER_STATUSES = [
  "Processing",
  "Confirmed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

// Payment Pending is a display/filter status only.
const ORDER_FILTER_STATUSES = ["Payment Pending", ...ORDER_STATUSES];

const PAYMENT_STATUSES = ["Pending", "Paid", "Failed", "Refunded"];

const paymentStatusColors = {
  Pending: "bg-amber-100 text-amber-700",
  Paid: "bg-emerald-100 text-emerald-700",
  Failed: "bg-red-100 text-red-700",
  Refunded: "bg-purple-100 text-purple-700",
};

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(price || 0));

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const statusColors = {
  "Payment Pending": "bg-orange-100 text-orange-700",
  Processing: "bg-amber-100 text-amber-700",
  Confirmed: "bg-blue-100 text-blue-700",
  Shipped: "bg-indigo-100 text-indigo-700",
  "Out for Delivery": "bg-purple-100 text-purple-700",
  Delivered: "bg-emerald-100 text-emerald-700",
  Cancelled: "bg-red-100 text-red-700",
};

const AdminOrderManager = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("All");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  // ======================================
  // FETCH ALL ORDERS
  // ======================================

  const fetchOrders = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await API.get("/orders");

      const fetchedOrders =
        response.data.orders ||
        response.data.data?.orders ||
        [];

      setOrders(Array.isArray(fetchedOrders) ? fetchedOrders : []);
    } catch (err) {
      console.error("Fetch orders error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load orders. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // ======================================
  // UPDATE ORDER STATUS
  // ======================================

  const handleStatusUpdate = async (orderId, newStatus) => {
    const order = orders.find((item) => item._id === orderId);

    if (!order || order.orderStatus === newStatus) {
      return;
    }

    if (
      newStatus === "Cancelled" &&
      !window.confirm(
        "Are you sure you want to cancel this order? Its stock will be restored."
      )
    ) {
      return;
    }

    try {
      setUpdatingId(orderId);
      setError("");

      const response = await API.put(`/orders/${orderId}/status`, {
        orderStatus: newStatus,
      });

      const updatedOrder = response.data.order;

      setOrders((previousOrders) =>
        previousOrders.map((item) =>
          item._id === orderId ? updatedOrder : item
        )
      );

      if (selectedOrder?._id === orderId) {
        setSelectedOrder(updatedOrder);
      }
    } catch (err) {
      console.error("Update order error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update order status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // ======================================
  // FILTER ORDERS
  // ======================================

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const customerName =
        order.user?.name ||
        order.shippingAddress?.fullName ||
        "";

      const customerEmail = order.user?.email || "";
      const customerPhone =
        order.shippingAddress?.phone || order.user?.phone || "";
      const orderId = order._id || "";
      const paymentId = order.razorpayPaymentId || "";

      const matchesSearch = [
        customerName,
        customerEmail,
        customerPhone,
        orderId,
        paymentId,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ||
        order.orderStatus === statusFilter;

      const matchesPaymentStatus =
        paymentStatusFilter === "All" ||
        order.paymentStatus === paymentStatusFilter;

      const orderDate = order.createdAt ? new Date(order.createdAt) : null;

      const matchesFromDate =
        !fromDate ||
        (orderDate &&
          !Number.isNaN(orderDate.getTime()) &&
          orderDate >= new Date(`${fromDate}T00:00:00`));

      const matchesToDate =
        !toDate ||
        (orderDate &&
          !Number.isNaN(orderDate.getTime()) &&
          orderDate <= new Date(`${toDate}T23:59:59.999`));

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPaymentStatus &&
        matchesFromDate &&
        matchesToDate
      );
    });
  }, [orders, search, statusFilter, paymentStatusFilter, fromDate, toDate]);

  // ======================================
  // DASHBOARD STATISTICS
  // ======================================

  const totalOrders = orders.length;

  const pendingOrders = orders.filter((order) =>
    ["Processing", "Confirmed"].includes(order.orderStatus)
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.orderStatus === "Delivered"
  ).length;

  const paymentPendingOrders = orders.filter(
    (order) =>
      order.paymentMethod === "ONLINE" &&
      order.paymentStatus === "Pending" &&
      order.orderStatus === "Payment Pending"
  ).length;

  // Only delivered orders count towards delivered revenue.
  const totalRevenue = orders
    .filter((order) => order.orderStatus === "Delivered")
    .reduce(
      (total, order) => total + Number(order.totalPrice || 0),
      0
    );

  // ======================================
  // LOADING SCREEN
  // ======================================

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="mt-4 text-sm font-medium text-gray-500">
            Loading orders...
          </p>
        </div>
      </div>
    );
  }

  // ======================================
  // MAIN DASHBOARD
  // ======================================

  return (
    <div className="min-h-screen bg-slate-50 p-5 sm:p-8">
      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
            Store Management
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
            Order Management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            View, track and manage all customer orders.
          </p>
        </div>

        <button
          onClick={() => fetchOrders(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw
            size={17}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh Orders
        </button>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* STATISTICS */}
      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Total Orders"
          value={totalOrders}
          icon={ShoppingBag}
          color="blue"
        />

        <StatCard
          title="Pending Orders"
          value={pendingOrders}
          icon={Clock}
          color="amber"
        />

        <StatCard
          title="Delivered Orders"
          value={deliveredOrders}
          icon={CheckCircle}
          color="emerald"
        />

        <StatCard
          title="Payment Pending"
          value={paymentPendingOrders}
          icon={AlertCircle}
          color="rose"
        />

        <StatCard
          title="Delivered Revenue"
          value={formatPrice(totalRevenue)}
          icon={IndianRupee}
          color="purple"
        />
      </div>

      {/* ORDER TABLE */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* TABLE HEADER */}
        <div className="border-b border-slate-100 p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                All Orders
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {filteredOrders.length} orders found
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search orders or customers..."
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 sm:w-72"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium outline-none focus:border-blue-500"
              >
                <option value="All">All Order Statuses</option>

                {ORDER_FILTER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <select
                value={paymentStatusFilter}
                onChange={(e) => setPaymentStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium outline-none focus:border-blue-500"
              >
                <option value="All">All Payment Statuses</option>

                {PAYMENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <input
                type="date"
                aria-label="From date"
                value={fromDate}
                max={toDate || undefined}
                onChange={(e) => setFromDate(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
              />

              <input
                type="date"
                aria-label="To date"
                value={toDate}
                min={fromDate || undefined}
                onChange={(e) => setToDate(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-4 font-bold">Order</th>
                <th className="px-6 py-4 font-bold">Customer</th>
                <th className="px-6 py-4 font-bold">Date</th>
                <th className="px-6 py-4 font-bold">Total</th>
                <th className="px-6 py-4 font-bold">Payment</th>
                <th className="px-6 py-4 font-bold">Status</th>
                <th className="px-6 py-4 font-bold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-16 text-center">
                    <Package
                      size={40}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-4 font-semibold text-slate-700">
                      No orders found
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      Try changing your search or either status filter.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-5">
                      <p className="font-bold text-slate-800">
                        {order.orderNumber ||
                          `#${order._id.slice(-8).toUpperCase()}`}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {order.orderItems?.length || 0} products
                      </p>
                    </td>

                    <td className="px-6 py-5">
                      <p className="font-semibold text-slate-800">
                        {order.user?.name ||
                          order.shippingAddress?.fullName ||
                          "Customer"}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {order.user?.email || "No email available"}
                      </p>
                    </td>

                    <td className="px-6 py-5 text-sm text-slate-600">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="px-6 py-5 font-bold text-slate-900">
                      {formatPrice(order.totalPrice)}
                    </td>

                    <td className="px-6 py-5">
                      <p className="text-sm font-semibold text-slate-700">
                        {order.paymentMethod}
                      </p>

                      <span
                        className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          paymentStatusColors[order.paymentStatus] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {order.paymentStatus || "Unknown"}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${
                          statusColors[order.orderStatus] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          updating={updatingId === selectedOrder._id}
          onClose={() => setSelectedOrder(null)}
          onStatusUpdate={handleStatusUpdate}
        />
      )}
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, color }) => {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
    rose: "bg-rose-50 text-rose-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${
            colorClasses[color] || "bg-slate-100 text-slate-600"
          }`}
        >
          <Icon size={20} />
        </div>
      </div>

      <p className="mt-4 text-2xl font-extrabold text-slate-900">
        {value}
      </p>
    </div>
  );
};

const OrderDetailsModal = ({
  order,
  updating,
  onClose,
  onStatusUpdate,
}) => {
  const shippingAddress = order.shippingAddress || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        {/* MODAL HEADER */}
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-100 bg-white p-5 sm:p-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Order Details
            </p>

            <h2 className="mt-1 text-xl font-extrabold text-slate-900">
              {order.orderNumber || `#${order._id}`}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Placed {formatDate(order.createdAt)}
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            aria-label="Close order details"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          {/* STATUS */}
          <section className="rounded-xl border border-slate-200 p-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-semibold text-slate-700">
                  Order status
                </p>

                <span
                  className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${
                    statusColors[order.orderStatus] ||
                    "bg-slate-100 text-slate-600"
                  }`}
                >
                  {order.orderStatus}
                </span>
              </div>

              <div className="w-full sm:w-64">
                <label
                  htmlFor="admin-order-status"
                  className="mb-1 block text-xs font-semibold text-slate-500"
                >
                  Update status
                </label>

                <select
                  id="admin-order-status"
                  value={order.orderStatus}
                  disabled={updating}
                  onChange={(event) =>
                    onStatusUpdate(order._id, event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 disabled:opacity-60"
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* CUSTOMER AND SHIPPING */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <section className="rounded-xl border border-slate-200 p-4">
              <h3 className="mb-4 flex items-center gap-2 font-bold text-slate-800">
                <User size={17} className="text-blue-600" />
                Customer
              </h3>

              <div className="space-y-2 text-sm">
                <p className="font-semibold text-slate-800">
                  {order.user?.name || shippingAddress.fullName || "N/A"}
                </p>

                <p className="text-slate-500">
                  {order.user?.email || "No email available"}
                </p>

                <p className="text-slate-500">
                  {shippingAddress.phone || order.user?.phone || "No phone available"}
                </p>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 p-4">
              <h3 className="mb-4 flex items-center gap-2 font-bold text-slate-800">
                <MapPin size={17} className="text-blue-600" />
                Shipping Address
              </h3>

              <div className="space-y-1 text-sm text-slate-600">
                <p className="font-semibold text-slate-800">
                  {shippingAddress.fullName || "N/A"}
                </p>

                <p>{shippingAddress.phone}</p>
                <p>{shippingAddress.addressLine}</p>

                <p>
                  {[
                    shippingAddress.city,
                    shippingAddress.state,
                    shippingAddress.postalCode,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>

                <p>{shippingAddress.country}</p>
              </div>
            </section>
          </div>

          {/* ORDER ITEMS */}
          <section className="rounded-xl border border-slate-200">
            <div className="border-b border-slate-100 p-4">
              <h3 className="flex items-center gap-2 font-bold text-slate-800">
                <ShoppingBag size={17} className="text-blue-600" />
                Ordered Products
              </h3>
            </div>

            <div className="divide-y divide-slate-100">
              {(order.orderItems || []).map((item, index) => (
                <div
                  key={item._id || item.product?._id || index}
                  className="flex items-center gap-4 p-4"
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name || "Product"}
                      className="h-16 w-16 rounded-lg border border-slate-100 object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-slate-100">
                      <Package size={22} className="text-slate-400" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-800">
                      {item.name || "Product"}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Qty: {item.quantity} × {formatPrice(item.price)}
                    </p>
                  </div>

                  <p className="whitespace-nowrap font-bold text-slate-800">
                    {formatPrice(Number(item.price || 0) * Number(item.quantity || 0))}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* PAYMENT AND TOTALS */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <section className="rounded-xl border border-slate-200 p-4">
              <h3 className="mb-4 flex items-center gap-2 font-bold text-slate-800">
                <CreditCard size={17} className="text-blue-600" />
                Payment Information
              </h3>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Method</span>
                  <span className="font-semibold text-slate-800">
                    {order.paymentMethod || "N/A"}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Payment status</span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                      paymentStatusColors[order.paymentStatus] ||
                      "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {order.paymentStatus || "Unknown"}
                  </span>
                </div>

                {order.razorpayPaymentId && (
                  <div className="pt-2">
                    <p className="text-xs text-slate-500">
                      Payment ID
                    </p>
                    <p className="mt-1 break-all text-xs font-medium text-slate-700">
                      {order.razorpayPaymentId}
                    </p>
                  </div>
                )}
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 p-4">
              <h3 className="mb-4 flex items-center gap-2 font-bold text-slate-800">
                <IndianRupee size={17} className="text-blue-600" />
                Order Summary
              </h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Items total</span>
                  <span className="font-medium text-slate-800">
                    {formatPrice(order.itemsPrice)}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Shipping</span>
                  <span className="font-medium text-slate-800">
                    {formatPrice(order.shippingPrice)}
                  </span>
                </div>

                <div className="flex justify-between gap-3 border-t border-slate-100 pt-3">
                  <span className="font-bold text-slate-800">Total</span>
                  <span className="text-lg font-extrabold text-slate-900">
                    {formatPrice(order.totalPrice)}
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* FOOTER */}
          <div className="flex justify-end border-t border-slate-100 pt-4">
            <button
              onClick={onClose}
              className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOrderManager;
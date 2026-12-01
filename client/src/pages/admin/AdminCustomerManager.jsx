
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Users,
  ShoppingBag,
  IndianRupee,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  UserRound,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  Package,
  RefreshCw,
  LoaderCircle,
  AlertCircle
} from "lucide-react";

import API from "../../services/api";

const formatPrice = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(amount);

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const statusStyles = {
  Processing: "bg-amber-50 text-amber-700",
  Confirmed: "bg-blue-50 text-blue-700",
  Shipped: "bg-indigo-50 text-indigo-700",
  "Out for Delivery": "bg-purple-50 text-purple-700",
  Delivered: "bg-emerald-50 text-emerald-700",
  Cancelled: "bg-red-50 text-red-700"
};

function CustomerDetailsModal({ customerId, onClose }) {
  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(`/customers/${customerId}`);

        setCustomer(response.data.customer);
        setOrders(response.data.orders || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load customer details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [customerId]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Customer Details
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Profile information and order history
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close customer details"
          >
            <X size={21} />
          </button>
        </div>

        <div className="overflow-y-auto p-6">
          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <LoaderCircle className="animate-spin text-indigo-600" size={32} />
            </div>
          ) : error ? (
            <div className="rounded-xl bg-red-50 p-5 text-sm text-red-700">
              {error}
            </div>
          ) : customer ? (
            <div className="space-y-7">
              <div className="flex flex-col gap-5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white sm:flex-row sm:items-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20">
                  <UserRound size={32} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-xl font-bold">
                    {customer.name}
                  </h3>
                  <p className="mt-1 break-all text-sm text-indigo-100">
                    {customer.email}
                  </p>
                  <p className="mt-1 text-sm text-indigo-100">
                    Customer since {formatDate(customer.createdAt)}
                  </p>
                </div>

                <div className="rounded-xl bg-white/15 px-4 py-3">
                  <p className="text-xs text-indigo-100">Customer ID</p>
                  <p className="mt-1 font-mono text-sm">
                    {customer._id.slice(-8).toUpperCase()}
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-100 p-4">
                  <ShoppingBag className="mb-3 text-indigo-600" size={22} />
                  <p className="text-sm text-slate-500">Total Orders</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {customer.totalOrders || 0}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-100 p-4">
                  <IndianRupee className="mb-3 text-emerald-600" size={22} />
                  <p className="text-sm text-slate-500">Total Spending</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {formatPrice(customer.totalSpent)}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-100 p-4">
                  <CalendarDays className="mb-3 text-violet-600" size={22} />
                  <p className="text-sm text-slate-500">Joined On</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {formatDate(customer.createdAt)}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-4 font-bold text-slate-900">
                  Contact Information
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                    <Mail className="shrink-0 text-slate-400" size={19} />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">Email</p>
                      <p className="break-all text-sm font-medium text-slate-800">
                        {customer.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                    <Phone className="shrink-0 text-slate-400" size={19} />
                    <div>
                      <p className="text-xs text-slate-500">Phone</p>
                      <p className="text-sm font-medium text-slate-800">
                        {customer.phone}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {customer.addresses?.length > 0 && (
                <div>
                  <h3 className="mb-4 font-bold text-slate-900">
                    Saved Addresses
                  </h3>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {customer.addresses.map((address, index) => (
                      <div
                        key={index}
                        className="rounded-xl border border-slate-100 p-4"
                      >
                        <div className="mb-2 flex items-center gap-2">
                          <MapPin size={17} className="text-indigo-600" />
                          <span className="text-sm font-semibold text-slate-800">
                            Address {index + 1}
                          </span>
                        </div>

                        <p className="text-sm text-slate-600">
                          {[
                            address.fullName,
                            address.street,
                            address.city,
                            address.state,
                            address.postalCode,
                            address.country
                          ].filter(Boolean).join(", ")}
                        </p>

                        {address.phone && (
                          <p className="mt-2 text-xs text-slate-500">
                            Phone: {address.phone}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-bold text-slate-900">
                    Order History
                  </h3>
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                    {orders.length} Orders
                  </span>
                </div>

                {orders.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center">
                    <Package className="mx-auto mb-3 text-slate-300" size={30} />
                    <p className="text-sm text-slate-500">
                      This customer hasn't placed any orders yet.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map((order) => (
                      <div
                        key={order._id}
                        className="rounded-xl border border-slate-100 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="font-mono text-sm font-semibold text-slate-800">
                              #{order._id.slice(-8).toUpperCase()}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {formatDate(order.createdAt)}
                            </p>
                          </div>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              statusStyles[order.orderStatus] ||
                              "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {order.orderStatus}
                          </span>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                          <p className="text-sm text-slate-500">
                            {order.orderItems?.length || 0} product types
                            {" · "}
                            {order.paymentMethod}
                          </p>

                          <p className="font-bold text-slate-900">
                            {formatPrice(order.totalPrice)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>

        <div className="border-t border-slate-100 px-6 py-4 text-right">
          <button
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminCustomerManager() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCustomers: 0,
    limit: 10
  });
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/customers", {
        params: {
          search: search.trim(),
          page,
          limit: 10
        }
      });

      setCustomers(response.data.customers || []);
      setPagination(
        response.data.pagination || {
          currentPage: page,
          totalPages: 1,
          totalCustomers: 0,
          limit: 10
        }
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load customers. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const totalOrders = customers.reduce(
    (sum, customer) => sum + (customer.totalOrders || 0),
    0
  );

  const totalSpending = customers.reduce(
    (sum, customer) => sum + (customer.totalSpent || 0),
    0
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold text-indigo-600">
              SHOPSPHERE ADMIN
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Customer Management
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              View customers, account information and their purchase history.
            </p>
          </div>

          <button
            onClick={fetchCustomers}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Customers</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {pagination.totalCustomers}
                </p>
              </div>
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Users size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Orders on Current Page
                </p>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {totalOrders}
                </p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <ShoppingBag size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Spending on Current Page
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {formatPrice(totalSpending)}
                </p>
              </div>
              <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                <IndianRupee size={23} />
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-bold text-slate-900">
                Registered Customers
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Search and view customer information.
              </p>
            </div>

            <div className="relative w-full sm:max-w-sm">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, email or phone..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>
          </div>

          {error && (
            <div className="m-5 flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              <div className="flex-1">{error}</div>
              <button
                onClick={fetchCustomers}
                className="font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <LoaderCircle className="animate-spin text-indigo-600" size={32} />
            </div>
          ) : !error && customers.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <Users className="mx-auto mb-4 text-slate-300" size={38} />
              <h3 className="font-semibold text-slate-800">
                No customers found
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                {search
                  ? "Try a different search term."
                  : "Registered customers will appear here."}
              </p>
            </div>
          ) : !error ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">
                  <thead className="bg-slate-50">
                    <tr className="text-xs uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-4 font-semibold">Customer</th>
                      <th className="px-6 py-4 font-semibold">Phone</th>
                      <th className="px-6 py-4 font-semibold">Joined</th>
                      <th className="px-6 py-4 font-semibold">Orders</th>
                      <th className="px-6 py-4 font-semibold">Total Spending</th>
                      <th className="px-6 py-4 text-right font-semibold">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {customers.map((customer) => (
                      <tr
                        key={customer._id}
                        className="transition hover:bg-slate-50/80"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 font-bold text-indigo-700">
                              {customer.name?.charAt(0)?.toUpperCase() || "C"}
                            </div>

                            <div className="min-w-0">
                              <p className="font-semibold text-slate-800">
                                {customer.name}
                              </p>
                              <p className="mt-1 max-w-56 truncate text-xs text-slate-500">
                                {customer.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {customer.phone}
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {formatDate(customer.createdAt)}
                        </td>

                        <td className="px-6 py-4">
                          <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700">
                            {customer.totalOrders || 0}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                          {formatPrice(customer.totalSpent)}
                        </td>

                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() =>
                              setSelectedCustomerId(customer._id)
                            }
                            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600"
                          >
                            <Eye size={15} />
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
                <p className="text-sm text-slate-500">
                  Showing {customers.length} of {pagination.totalCustomers} customers
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((previous) => Math.max(1, previous - 1))}
                    disabled={page <= 1}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <span className="px-3 text-sm font-medium text-slate-700">
                    Page {pagination.currentPage} of {Math.max(1, pagination.totalPages)}
                  </span>

                  <button
                    onClick={() =>
                      setPage((previous) =>
                        Math.min(pagination.totalPages, previous + 1)
                      )
                    }
                    disabled={page >= pagination.totalPages}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Next page"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>

      {selectedCustomerId && (
        <CustomerDetailsModal
          customerId={selectedCustomerId}
          onClose={() => setSelectedCustomerId(null)}
        />
      )}
    </div>
  );
}


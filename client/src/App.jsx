
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  Outlet,
  NavLink,
} from "react-router-dom";

import {
  ShoppingBag,
  ArrowRight,
  Truck,
  ShieldCheck,
  Headphones,
  Star,
  LogOut,
  User,
  LayoutDashboard,
  Folder,
  Package,
  ShoppingCart,
  Users,
  Menu,
  X,
  Store,
  IndianRupee,
  TrendingUp,
  Clock3,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  CalendarDays,
  Eye,
  Boxes,
  Activity,
  Settings,
} from "lucide-react";

import { useEffect, useMemo, useState } from "react";
import API from "./services/api";
import { useAuth } from "./context/AuthContext";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import CategoryManager from "./pages/admin/CategoryManager";
import ProductManager from "./pages/admin/ProductManager";
import AdminOrderManager from "./pages/admin/AdminOrderManager";
import AdminCustomerManager from "./pages/admin/AdminCustomerManager";
import StoreSettings from "./pages/admin/StoreSettings";

import Shop from "./pages/customer/Shop";
import ProductDetails from "./pages/customer/ProductDetails";
import Cart from "./pages/customer/Cart";
import Checkout from "./pages/customer/Checkout";
import MyOrders from "./pages/customer/MyOrders";
import Profile from "./pages/customer/Profile";

// ======================================
// PROTECTED ROUTES
// ======================================

function ProtectedRoute({ adminOnly = false }) {
  const { loading, isAuthenticated, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

// ======================================
// GUEST ROUTES
// ======================================

function GuestRoute() {
  const { loading, isAuthenticated, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? "/admin" : "/"} replace />;
  }

  return <Outlet />;
}

// ======================================
// NAVBAR
// ======================================

function Navbar() {
  const { user, isAuthenticated, logout, isAdmin } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex min-h-[80px] w-full max-w-[1600px] items-center justify-between px-6 sm:px-10 lg:px-16 xl:px-24">
        <Link to="/" className="text-2xl font-extrabold tracking-tight">
          ShopSphere<span className="text-blue-600">.</span>
        </Link>

        <nav className="hidden items-center gap-9 text-sm font-semibold text-gray-600 md:flex">
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <a href="/#categories">Categories</a>
          <a href="/#featured">Featured</a>
        </nav>

        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <>
              <Link
                to={isAdmin ? "/admin" : "/profile"}
                className="hidden items-center gap-2 text-sm font-semibold text-gray-700 sm:flex"
              >
                <User size={18} />
                {user?.name?.split(" ")[0]}
              </Link>

              <button
                onClick={logout}
                className="flex items-center gap-2 rounded-full border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-red-200 hover:text-red-600"
              >
                <LogOut size={17} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden text-sm font-semibold text-gray-700 hover:text-blue-600 sm:block"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-full bg-gray-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-600"
              >
                Sign up
              </Link>
            </>
          )}

          <Link
            to="/cart"
            aria-label="Shopping cart"
            className="rounded-full border border-gray-200 p-3 transition hover:border-blue-600 hover:text-blue-600"
          >
            <ShoppingBag size={19} />
          </Link>
        </div>
      </div>
    </header>
  );
}

// ======================================
// HERO
// ======================================

function Hero() {
  return (
    <section className="w-full overflow-hidden bg-[#f5f7fb]">
      <div className="mx-auto grid min-h-[650px] w-full max-w-[1600px] grid-cols-1 items-center gap-12 px-8 py-16 sm:px-12 lg:grid-cols-2 lg:gap-16 lg:px-20 lg:py-24 xl:px-24">
        <div className="w-full max-w-2xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-xs font-bold tracking-wider text-blue-700">
            THE NEW WAY TO SHOP
          </div>

          <h1 className="text-5xl font-extrabold leading-[1.08] tracking-tight text-gray-950 sm:text-6xl lg:text-7xl">
            Find your next
            <br />
            <span className="text-blue-600">favourite thing.</span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-gray-500 sm:text-lg">
            Discover thoughtfully selected products, exceptional deals,
            and everything you love — all in one place.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              to="/shop"
              className="inline-flex items-center gap-3 rounded-full bg-blue-600 px-7 py-4 text-sm font-bold text-white shadow-lg transition hover:-translate-y-1 hover:bg-blue-700"
            >
              Explore collection
              <ArrowRight size={18} />
            </Link>

            <a
              href="#categories"
              className="rounded-full border border-gray-300 bg-white px-7 py-4 text-sm font-bold text-gray-800 hover:border-gray-950"
            >
              Browse categories
            </a>
          </div>

          <div className="mt-12 flex flex-wrap gap-8 border-t border-gray-200 pt-7">
            <div>
              <p className="text-2xl font-extrabold">10k+</p>
              <p className="text-xs text-gray-500">Happy customers</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold">500+</p>
              <p className="text-xs text-gray-500">Products to explore</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold">4.9/5</p>
              <p className="text-xs text-gray-500">Customer rating</p>
            </div>
          </div>
        </div>

        <div className="relative w-full">
          <div className="relative overflow-hidden rounded-[32px] bg-white p-3 shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200"
              alt="Modern shopping store"
              className="h-[360px] w-full rounded-[24px] object-cover sm:h-[450px] lg:h-[520px]"
            />

            <div className="absolute bottom-8 left-8 right-8 rounded-2xl bg-white/95 p-5 shadow-lg">
              <p className="text-xs font-bold tracking-widest text-blue-600">
                CURATED FOR YOU
              </p>
              <div className="mt-2 flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-gray-950">
                    Discover something new.
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Your next favourite is waiting.
                  </p>
                </div>
                <ArrowRight className="text-blue-600" size={22} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ======================================
// CATEGORIES
// ======================================

function Categories() {
  const categories = [
    ["⌘", "Electronics", "Technology for everyday life"],
    ["✦", "Fashion", "Style that speaks for you"],
    ["⌂", "Home & Living", "Make your space special"],
    ["◇", "Accessories", "The perfect finishing touch"],
  ];

  return (
    <section id="categories" className="w-full bg-white py-20">
      <div className="mx-auto w-full max-w-[1600px] px-8 sm:px-12 lg:px-20 xl:px-24">
        <p className="text-xs font-bold tracking-widest text-blue-600">
          EXPLORE MORE
        </p>

        <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
          Shop by category
        </h2>

        <p className="mt-2 text-gray-500">
          Find exactly what you are looking for.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map(([icon, name, description]) => (
            <Link
              to="/shop"
              key={name}
              className="group rounded-2xl border border-gray-100 bg-gray-50 p-7 transition hover:-translate-y-1 hover:border-blue-200 hover:bg-blue-50 hover:shadow-lg"
            >
              <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl text-blue-600 shadow-sm">
                {icon}
              </div>

              <h3 className="text-lg font-bold">{name}</h3>
              <p className="mt-2 text-sm text-gray-500">{description}</p>

              <div className="mt-6 flex items-center gap-2 text-sm font-bold text-blue-600">
                Explore <ArrowRight size={16} />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// ======================================
// FEATURED PRODUCTS
// ======================================

function FeaturedProducts() {
  const products = [
    {
      name: "Wireless Headphones",
      category: "Electronics",
      price: "₹2,499",
      rating: "4.8",
      image: "photo-1505740420928-5e560c06d30e",
    },
    {
      name: "Classic Wrist Watch",
      category: "Accessories",
      price: "₹1,899",
      rating: "4.7",
      image: "photo-1523275335684-37898b6baf30",
    },
    {
      name: "Premium Sneakers",
      category: "Fashion",
      price: "₹2,999",
      rating: "4.9",
      image: "photo-1542291026-7eec264c27ff",
    },
    {
      name: "Modern Backpack",
      category: "Accessories",
      price: "₹1,599",
      rating: "4.6",
      image: "photo-1553062407-98eeb64c6a62",
    },
  ];

  return (
    <section id="featured" className="w-full bg-[#f8fafc] py-20">
      <div className="mx-auto w-full max-w-[1600px] px-8 sm:px-12 lg:px-20 xl:px-24">
        <p className="text-xs font-bold tracking-widest text-blue-600">
          HANDPICKED FOR YOU
        </p>

        <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
          Featured products
        </h2>

        <p className="mt-2 text-gray-500">
          A few favourites worth checking out.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <Link
              to="/shop"
              key={product.name}
              className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="overflow-hidden bg-gray-100">
                <img
                  src={`https://images.unsplash.com/${product.image}?w=700`}
                  alt={product.name}
                  className="h-64 w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>

              <div className="p-5">
                <p className="text-xs text-gray-400">{product.category}</p>
                <h3 className="mt-2 font-bold">{product.name}</h3>

                <div className="mt-3 flex items-center gap-2 text-xs text-amber-500">
                  <Star size={14} fill="currentColor" />
                  <span className="font-bold text-gray-700">
                    {product.rating}
                  </span>
                </div>

                <p className="mt-4 text-lg font-extrabold">{product.price}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// ======================================
// BENEFITS
// ======================================

function Benefits() {
  const benefits = [
    {
      icon: Truck,
      title: "Reliable delivery",
      text: "Convenient delivery to your doorstep.",
    },
    {
      icon: ShieldCheck,
      title: "Secure payments",
      text: "Shop with confidence.",
    },
    {
      icon: Headphones,
      title: "Customer support",
      text: "We're here whenever you need us.",
    },
  ];

  return (
    <section className="border-y border-gray-100 bg-white py-12">
      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-9 px-8 sm:px-12 md:grid-cols-3 lg:px-20 xl:px-24">
        {benefits.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-center gap-4">
            <div className="rounded-2xl bg-blue-50 p-4 text-blue-600">
              <Icon size={25} />
            </div>
            <div>
              <h3 className="font-bold">{title}</h3>
              <p className="mt-1 text-sm text-gray-500">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ======================================
// FOOTER
// ======================================

function Footer() {
  return (
    <footer className="w-full bg-gray-950 py-12 text-white">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col justify-between gap-8 px-8 sm:px-12 md:flex-row md:items-center lg:px-20 xl:px-24">
        <div>
          <Link to="/" className="text-2xl font-extrabold">
            ShopSphere<span className="text-blue-400">.</span>
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-7 text-gray-400">
            A better way to discover, explore, and shop for the things you love.
          </p>
        </div>

        <div className="flex flex-wrap gap-6 text-sm text-gray-300">
          <Link to="/shop">Products</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
          <Link to="/cart">Cart</Link>
        </div>
      </div>

      <div className="mx-auto mt-10 w-full max-w-[1600px] border-t border-gray-800 px-8 pt-6 text-xs text-gray-500 sm:px-12 lg:px-20 xl:px-24">
        © {new Date().getFullYear()} ShopSphere. All rights reserved.
      </div>
    </footer>
  );
}

// ======================================
// HOME PAGE
// ======================================

function HomePage() {
  return (
    <main className="w-full flex-1">
      <Hero />
      <Categories />
      <FeaturedProducts />
      <Benefits />
    </main>
  );
}

// ======================================
// SHARED CUSTOMER STORE LAYOUT
// ======================================

function StoreLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F8F6]">
      <Navbar />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
    </div>
  );
}

// ======================================
// PLACEHOLDER PAGES
// ======================================

function PlaceholderPage({ title, description }) {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-gray-50 px-6 text-center">
      <Link to="/" className="mb-8 text-3xl font-extrabold">
        ShopSphere<span className="text-blue-600">.</span>
      </Link>

      <h1 className="text-3xl font-bold text-gray-900">{title}</h1>

      <p className="mt-3 max-w-md text-gray-500">{description}</p>

      <Link
        to="/"
        className="mt-8 rounded-full bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
      >
        Back to Home
      </Link>
    </div>
  );
}

// ======================================
// ADMIN SIDEBAR
// ======================================

function AdminLayout() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigation = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Categories",
      path: "/admin/categories",
      icon: Folder,
    },
    {
      name: "Products",
      path: "/admin/products",
      icon: Package,
    },
    {
      name: "Orders",
      path: "/admin/orders",
      icon: ShoppingCart,
    },
    {
      name: "Customers",
      path: "/admin/customers",
      icon: Users,
    },
    {
      name: "Store Settings",
      path: "/admin/settings",
      icon: Settings,
    },
  ];

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-slate-950 text-white">
      <div className="flex h-20 items-center justify-between border-b border-slate-800 px-6">
        <Link
          to="/admin"
          className="text-2xl font-extrabold tracking-tight"
        >
          ShopSphere<span className="text-blue-500">.</span>
        </Link>

        <button
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 lg:hidden"
        >
          <X size={20} />
        </button>
      </div>

      <div className="px-5 py-6">
        <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-slate-500">
          Main Menu
        </p>

        <nav className="space-y-2">
          {navigation.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              {name}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-auto border-t border-slate-800 p-5">
        <div className="mb-5 flex items-center gap-3 rounded-xl bg-slate-900 p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-bold">
            {user?.name?.charAt(0)?.toUpperCase() || "A"}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">
              {user?.name}
            </p>
            <p className="text-xs text-slate-400">Administrator</p>
          </div>
        </div>

        <Link
          to="/"
          className="mb-3 flex items-center gap-3 px-3 py-2 text-sm text-slate-400 hover:text-white"
        >
          <Store size={18} />
          View Store
        </Link>

        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* DESKTOP SIDEBAR */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        <SidebarContent />
      </aside>

      {/* MOBILE SIDEBAR */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close sidebar"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-black/50"
          />

          <aside className="absolute inset-y-0 left-0 w-72">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* MAIN CONTENT */}
      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                ShopSphere Admin
              </p>
              <p className="font-bold text-slate-900">Store Management</p>
            </div>
          </div>

          <div className="hidden items-center gap-3 sm:flex">
            <div className="text-right">
              <p className="text-sm font-bold text-slate-800">{user?.name}</p>
              <p className="text-xs text-slate-500">Administrator</p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
              {user?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>
          </div>
        </header>

        <main className="min-h-[calc(100vh-80px)]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

// ======================================
// ADMIN DASHBOARD HOME - LIVE ANALYTICS
// ======================================

function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = async () => {
    try {
      setError("");
      const response = await API.get("/analytics");
      setAnalytics(response.data?.analytics || null);
    } catch (err) {
      console.error("Dashboard analytics error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard analytics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const formatCurrency = (value = 0) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(value) || 0);

  const formatDate = (value) =>
    value
      ? new Date(value).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "—";

  const monthlyChart = useMemo(() => {
    const source = analytics?.monthlyRevenue || [];
    const now = new Date();

    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - 5 + index,
        1
      );

      const year = date.getFullYear();
      const month = date.getMonth() + 1;

      const found = source.find(
        (item) => item._id?.year === year && item._id?.month === month
      );

      return {
        label: date.toLocaleDateString("en-IN", { month: "short" }),
        revenue: found?.revenue || 0,
      };
    });

    const max = Math.max(...months.map((item) => item.revenue), 1);

    return months.map((item) => ({
      ...item,
      height: item.revenue
        ? Math.max((item.revenue / max) * 100, 5)
        : 3,
    }));
  }, [analytics]);

  const statusColors = {
    "Payment Pending": "bg-amber-50 text-amber-700",
    Processing: "bg-blue-50 text-blue-700",
    Confirmed: "bg-indigo-50 text-indigo-700",
    Shipped: "bg-violet-50 text-violet-700",
    "Out for Delivery": "bg-orange-50 text-orange-700",
    Delivered: "bg-emerald-50 text-emerald-700",
    Cancelled: "bg-red-50 text-red-700",
  };

  const paymentColors = {
    Pending: "bg-amber-50 text-amber-700",
    Paid: "bg-emerald-50 text-emerald-700",
    Failed: "bg-red-50 text-red-700",
    Refunded: "bg-slate-100 text-slate-600",
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <div className="h-11 w-11 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
        <p className="text-sm text-slate-500">
          Loading store analytics...
        </p>
      </div>
    );
  }

  if (error && !analytics) {
    return (
      <div className="p-5 sm:p-8">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center">
          <AlertTriangle className="mx-auto text-red-500" size={34} />
          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Analytics unavailable
          </h1>
          <p className="mt-2 text-sm text-slate-500">{error}</p>

          <button
            onClick={() => {
              setLoading(true);
              fetchAnalytics();
            }}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      </div>
    );
  }

  const orders = analytics?.recentOrders || [];
  const breakdown = analytics?.orderStatusBreakdown || [];
  const bestSellers = analytics?.bestSellingProducts || [];
  const lowStock = analytics?.lowStockProducts || [];

  const cards = [
    {
      title: "Total Revenue",
      value: formatCurrency(analytics?.totalRevenue),
      note: "Captured online + delivered COD",
      icon: IndianRupee,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Total Orders",
      value: analytics?.totalOrders ?? 0,
      note: "All orders placed",
      icon: ShoppingCart,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Total Customers",
      value: analytics?.totalCustomers ?? 0,
      note: "Registered customers",
      icon: Users,
      color: "bg-violet-50 text-violet-600",
    },
    {
      title: "Total Products",
      value: analytics?.totalProducts ?? 0,
      note: "Products in catalogue",
      icon: Boxes,
      color: "bg-orange-50 text-orange-600",
    },
  ];

  return (
    <div className="space-y-8 p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Store performance
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
            Dashboard Overview
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Here's what's happening with your ShopSphere store.
          </p>
        </div>

        <button
          onClick={() => {
            setLoading(true);
            fetchAnalytics();
          }}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:border-blue-200 hover:text-blue-600 sm:self-auto"
        >
          <RefreshCw size={16} />
          Refresh data
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-4">
        {cards.map(({ title, value, note, icon: Icon, color }) => (
          <div
            key={title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-500">{title}</p>
                <p className="mt-3 text-2xl font-extrabold text-slate-900">
                  {value}
                </p>
              </div>
              <div className={`rounded-xl p-3 ${color}`}>
                <Icon size={22} />
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-400">{note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
            <Clock3 size={23} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Pending / Processing</p>
            <p className="mt-1 text-2xl font-extrabold">
              {analytics?.pendingOrders ?? 0}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <CheckCircle2 size={23} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Delivered Orders</p>
            <p className="mt-1 text-2xl font-extrabold">
              {analytics?.deliveredOrders ?? 0}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <Activity size={23} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Order Status Types</p>
            <p className="mt-1 text-2xl font-extrabold">
              {breakdown.length}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Revenue Overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Monthly revenue for the last six months
              </p>
            </div>
            <TrendingUp className="text-blue-600" size={21} />
          </div>

          <div className="mt-8 flex h-56 items-end gap-3 border-b border-slate-100 px-1 sm:gap-5">
            {monthlyChart.map((month, index) => (
              <div
                key={`${month.label}-${index}`}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
              >
                <div className="flex h-full w-full items-end justify-center">
                  <div
                    title={`${month.label}: ${formatCurrency(month.revenue)}`}
                    className="w-full max-w-14 rounded-t-lg bg-blue-500 transition-all hover:bg-blue-600"
                    style={{ height: `${month.height}%` }}
                  />
                </div>
                <span className="pb-2 text-xs font-medium text-slate-500">
                  {month.label}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex justify-between gap-3 text-xs text-slate-400">
            <span>Captured online payments + delivered COD</span>
            <strong className="whitespace-nowrap text-sm text-slate-800">
              {formatCurrency(
                monthlyChart.reduce((sum, item) => sum + item.revenue, 0)
              )}
            </strong>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Order Breakdown
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Orders by current status
              </p>
            </div>
            <CalendarDays className="text-slate-400" size={20} />
          </div>

          {breakdown.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-400">
              No orders available yet.
            </p>
          ) : (
            <div className="mt-6 space-y-5">
              {breakdown.map((item) => {
                const percent = analytics?.totalOrders
                  ? (item.count / analytics.totalOrders) * 100
                  : 0;

                return (
                  <div key={item._id}>
                    <div className="mb-2 flex justify-between gap-3 text-sm">
                      <span className="text-slate-600">{item._id}</span>
                      <strong>{item.count}</strong>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-blue-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recent Orders</h2>
            <p className="mt-1 text-sm text-slate-500">
              The latest customer purchases
            </p>
          </div>
          <Link
            to="/admin/orders"
            className="text-sm font-bold text-blue-600 hover:text-blue-700"
          >
            View all →
          </Link>
        </div>

        {orders.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-slate-400">
            No orders have been placed yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Total</th>
                  <th className="px-6 py-4">Payment</th>
                  <th className="px-6 py-4">Order Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">
                        {order.user?.name || "Customer"}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {order.user?.email || ""}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-800">
                      {formatCurrency(order.totalPrice)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          paymentColors[order.paymentStatus] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {order.paymentStatus || "Pending"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                          statusColors[order.orderStatus] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Best-Selling Products
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Top products by units sold
              </p>
            </div>
            <TrendingUp className="text-emerald-600" size={20} />
          </div>

          {bestSellers.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-400">
              Sales data will appear after completed purchases.
            </p>
          ) : (
            <div className="mt-5 divide-y divide-slate-100">
              {bestSellers.map((product, index) => (
                <div
                  key={product._id || product.name}
                  className="flex items-center gap-4 py-4"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-blue-700">
                    {index + 1}
                  </span>

                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-12 w-12 rounded-xl border border-slate-100 object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                      <Package size={20} />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {product.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {product.totalSold} units sold
                    </p>
                  </div>

                  <strong className="whitespace-nowrap text-sm text-slate-800">
                    {formatCurrency(product.totalSales)}
                  </strong>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Low Stock Alerts
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Active products with 5 or fewer units
              </p>
            </div>
            <AlertTriangle className="text-amber-600" size={21} />
          </div>

          {lowStock.length === 0 ? (
            <p className="py-12 text-center text-sm text-emerald-600">
              All active products have sufficient stock.
            </p>
          ) : (
            <div className="mt-5 divide-y divide-slate-100">
              {lowStock.map((product) => (
                <div
                  key={product._id}
                  className="flex items-center justify-between gap-4 py-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {product.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      SKU: {product.sku}
                    </p>
                  </div>

                  <span
                    className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${
                      product.stock === 0
                        ? "bg-red-50 text-red-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {product.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}

          <Link
            to="/admin/products"
            className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700"
          >
            Manage inventory <Eye size={16} />
          </Link>
        </section>
      </div>

      <p className="text-center text-xs text-slate-400">
        Analytics are calculated from your ShopSphere database.
      </p>
    </div>
  );
}

// ======================================
// MAIN APP ROUTER
// ======================================

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* PUBLIC CUSTOMER STORE ROUTES */}
        <Route element={<StoreLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/products" element={<Shop />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />
        </Route>

        {/* GUEST AUTHENTICATION ROUTES */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* CUSTOMER PROTECTED ROUTES */}
        <Route element={<ProtectedRoute />}>
          <Route element={<StoreLayout />}>
            <Route path="/profile" element={<Profile />} />
            <Route path="/orders" element={<MyOrders />} />
          </Route>

          <Route element={<StoreLayout />}>
            <Route path="/checkout" element={<Checkout />} />
          </Route>
        </Route>

        {/* ADMIN PROTECTED ROUTES */}
        <Route element={<ProtectedRoute adminOnly />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />

            <Route
              path="dashboard"
              element={<AdminDashboard />}
            />

            <Route
              path="categories"
              element={<CategoryManager />}
            />

            <Route
              path="products"
              element={<ProductManager />}
            />

            <Route
              path="orders"
              element={<AdminOrderManager />}
            />

            <Route
              path="customers"
              element={<AdminCustomerManager />}
            />

            {/* NEW STORE SETTINGS PAGE */}
            <Route
              path="settings"
              element={<StoreSettings />}
            />
          </Route>
        </Route>

        {/* 404 */}
        <Route
          path="*"
          element={
            <PlaceholderPage
              title="404 - Page Not Found"
              description="The page you are looking for does not exist."
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

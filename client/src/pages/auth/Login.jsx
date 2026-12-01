
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  ShoppingBag,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);
    setError("");

    const result = await login({
      email: formData.email.trim(),
      password: formData.password,
    });

    setLoading(false);

    if (!result.success) {
      setError(result.message);
      return;
    }

    if (result.user.role === "admin") {
      navigate("/admin", { replace: true });
    } else {
      navigate("/", { replace: true });
    }
  };

  return (
    <div className="min-h-screen w-full bg-white lg:grid lg:grid-cols-2">

      {/* LEFT BRANDING SECTION */}
      <div className="relative hidden min-h-screen overflow-hidden bg-[#101b35] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">

        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />

        <Link
          to="/"
          className="relative z-10 flex items-center gap-3 text-2xl font-extrabold tracking-tight"
        >
          <div className="rounded-xl bg-blue-600 p-2.5">
            <ShoppingBag size={23} />
          </div>
          ShopSphere<span className="text-blue-400">.</span>
        </Link>

        <div className="relative z-10 max-w-xl">
          <span className="rounded-full border border-blue-400/30 bg-blue-400/10 px-4 py-2 text-xs font-bold tracking-widest text-blue-300">
            WELCOME BACK
          </span>

          <h1 className="mt-8 text-5xl font-extrabold leading-tight xl:text-6xl">
            Your next
            <span className="block text-blue-400">
              great find
            </span>
            starts here.
          </h1>

          <p className="mt-6 max-w-md text-base leading-8 text-slate-300">
            Sign in to discover products you love, manage your
            orders, and enjoy a seamless shopping experience.
          </p>

          <div className="mt-12 flex items-center gap-4 border-t border-white/10 pt-8">
            <div className="rounded-xl bg-white/10 p-3">
              <ShieldCheck size={25} className="text-blue-400" />
            </div>

            <div>
              <p className="font-semibold">Shopping made secure</p>
              <p className="mt-1 text-sm text-slate-400">
                Your account and information matter to us.
              </p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          © {new Date().getFullYear()} ShopSphere. All rights reserved.
        </p>
      </div>

      {/* RIGHT LOGIN SECTION */}
      <div className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-12 lg:px-16">

        <div className="w-full max-w-md">

          {/* MOBILE LOGO */}
          <Link
            to="/"
            className="mb-12 flex items-center justify-center gap-2 text-2xl font-extrabold tracking-tight text-gray-950 lg:hidden"
          >
            <ShoppingBag className="text-blue-600" size={26} />
            ShopSphere<span className="text-blue-600">.</span>
          </Link>

          <div className="mb-10">
            <p className="text-sm font-bold tracking-widest text-blue-600">
              YOUR ACCOUNT
            </p>

            <h2 className="mt-3 text-4xl font-extrabold tracking-tight text-gray-950">
              Welcome back
            </h2>

            <p className="mt-3 text-gray-500">
              Enter your details to access your account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* EMAIL */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-4 pl-12 pr-4 text-sm transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-600/10"
                  required
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-gray-700"
                >
                  Password
                </label>
              </div>

              <div className="relative">
                <Lock
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-4 pl-12 pr-12 text-sm transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-600/10"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-700"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
              >
                {error}
              </div>
            )}

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-blue-600 py-4 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                "Signing you in..."
              ) : (
                <>
                  Sign in to your account
                  <ArrowRight size={18} />
                </>
              )}
            </button>

          </form>

          {/* REGISTER LINK */}
          <div className="mt-9 text-center text-sm text-gray-500">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-bold text-blue-600 transition hover:text-blue-800"
            >
              Create account
            </Link>
          </div>

          <div className="mt-10 border-t border-gray-100 pt-6 text-center">
            <Link
              to="/"
              className="text-sm font-medium text-gray-500 transition hover:text-blue-600"
            >
              ← Back to ShopSphere
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Login;

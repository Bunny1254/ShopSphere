import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Truck,
  PackageCheck,
} from "lucide-react";
import API from "../../services/api";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);

const getItemPrice = (item) =>
  Number(item.product?.discountPrice ?? item.product?.price) || 0;

export default function Cart() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cartError, setCartError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadCart = async () => {
    try {
      setCartError("");
      const response = await API.get("/cart");
      setCartItems(
        (response.data.items || []).filter((item) => item.product)
      );
    } catch (error) {
      console.error("Load cart error:", error);
      setCartError(
        error.response?.data?.message ||
          "Unable to load your cart. Please log in and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (total, item) => total + getItemPrice(item) * item.quantity,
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

  const updateQuantity = async (productId, quantity) => {
    if (busy) return;

    try {
      setBusy(true);
      setCartError("");

      const response = await API.put(`/cart/items/${productId}`, {
        quantity,
      });

      setCartItems(
        (response.data.items || []).filter((item) => item.product)
      );
    } catch (error) {
      setCartError(
        error.response?.data?.message || "Unable to update item quantity."
      );
    } finally {
      setBusy(false);
    }
  };

  const removeItem = async (productId) => {
    if (busy) return;

    try {
      setBusy(true);
      setCartError("");

      const response = await API.delete(`/cart/items/${productId}`);

      setCartItems(
        (response.data.items || []).filter((item) => item.product)
      );
    } catch (error) {
      setCartError(
        error.response?.data?.message || "Unable to remove this item."
      );
    } finally {
      setBusy(false);
    }
  };

  const clearCart = async () => {
    if (busy || cartItems.length === 0) return;

    try {
      setBusy(true);
      setCartError("");

      await Promise.all(
        cartItems.map((item) =>
          API.delete(`/cart/items/${item.product._id}`)
        )
      );

      setCartItems([]);
    } catch (error) {
      setCartError(
        error.response?.data?.message || "Unable to clear your cart."
      );
      await loadCart();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8F6] px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <div className="mb-10">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[#1760D6]">
            <ShoppingBag size={17} />
            <span>Your Shopping Bag</span>
          </div>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-[#172033] sm:text-4xl">
                Shopping Cart
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Review your selected products before checkout.
              </p>
            </div>

            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#1760D6] transition hover:gap-3"
            >
              <ArrowLeft size={17} />
              Continue Shopping
            </Link>
          </div>
        </div>

        {cartError && (
          <div className="mb-6 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
            {cartError}
          </div>
        )}

        {loading ? (
          <div className="rounded-3xl border border-gray-100 bg-white px-6 py-20 text-center shadow-sm">
            <p className="text-sm text-gray-500">Loading your cart…</p>
          </div>
        ) : cartItems.length === 0 ? (
          /* Empty Cart */
          <div className="rounded-3xl border border-gray-100 bg-white px-6 py-20 text-center shadow-sm">
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-blue-50">
              <ShoppingBag size={42} className="text-[#1760D6]" />
            </div>

            <h2 className="text-2xl font-bold text-[#172033]">
              Your cart is empty
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
              Looks like you haven't added anything to your cart yet.
              Explore our collection and find something you love.
            </p>

            <Link
              to="/shop"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#1760D6] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700"
            >
              Explore Products
              <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
            {/* Cart Products */}
            <div className="space-y-5 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#172033]">
                  Your Items ({totalItems})
                </h2>

                <button
                  onClick={clearCart}
                  disabled={busy}
                  className="text-sm font-medium text-red-500 transition hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Clear Cart
                </button>
              </div>

              {cartItems.map((item) => {
                const product = item.product;
                const productId = product._id;
                const itemPrice = getItemPrice(item);
                const originalPrice = Number(product.price) || 0;
                const stock = Number(product.stock) || 0;

                return (
                  <div
                    key={productId}
                    className="flex flex-col gap-5 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md sm:flex-row"
                  >
                    {/* Product Image */}
                    <Link
                      to={`/products/${productId}`}
                      className="flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F8F8F6] sm:w-36"
                    >
                      {product.images?.[0] ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="h-full w-full object-contain p-3"
                        />
                      ) : (
                        <ShoppingBag size={38} className="text-gray-300" />
                      )}
                    </Link>

                    {/* Product Details */}
                    <div className="flex flex-1 flex-col justify-between gap-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link
                            to={`/products/${productId}`}
                            className="text-base font-bold text-[#172033] transition hover:text-[#1760D6]"
                          >
                            {product.name}
                          </Link>

                          <p className="mt-2 text-xs text-gray-400">
                            SKU: {product.sku || productId}
                          </p>

                          <p className="mt-3 text-lg font-bold text-[#1760D6]">
                            {formatPrice(itemPrice)}
                          </p>

                          {originalPrice > itemPrice && (
                            <p className="mt-1 text-xs text-gray-400 line-through">
                              {formatPrice(originalPrice)}
                            </p>
                          )}
                        </div>

                        <button
                          onClick={() => removeItem(productId)}
                          disabled={busy}
                          title="Remove product"
                          className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Trash2 size={19} />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4">
                        {/* Quantity Controls */}
                        <div className="flex items-center rounded-xl border border-gray-200">
                          <button
                            onClick={() =>
                              updateQuantity(productId, item.quantity - 1)
                            }
                            disabled={busy || item.quantity <= 1}
                            className="p-2.5 text-gray-600 transition hover:text-[#1760D6] disabled:cursor-not-allowed disabled:opacity-30"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={15} />
                          </button>

                          <span className="min-w-10 text-center text-sm font-semibold text-[#172033]">
                            {item.quantity}
                          </span>

                          <button
                            onClick={() =>
                              updateQuantity(productId, item.quantity + 1)
                            }
                            disabled={busy || item.quantity >= stock}
                            className="p-2.5 text-gray-600 transition hover:text-[#1760D6] disabled:cursor-not-allowed disabled:opacity-30"
                            aria-label="Increase quantity"
                          >
                            <Plus size={15} />
                          </button>
                        </div>

                        <p className="text-sm font-bold text-[#172033]">
                          Total: {formatPrice(itemPrice * item.quantity)}
                        </p>
                      </div>

                      {stock > 0 && item.quantity >= stock && (
                        <p className="text-xs text-orange-600">
                          Maximum available stock reached.
                        </p>
                      )}

                      {stock <= 0 && (
                        <p className="text-xs text-red-600">
                          This product is currently out of stock.
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Order Summary */}
            <div className="lg:sticky lg:top-8">
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold text-[#172033]">
                  Order Summary
                </h2>

                <div className="mt-6 space-y-4 border-b border-gray-100 pb-5">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">
                      Subtotal ({totalItems} items)
                    </span>
                    <span className="font-semibold text-[#172033]">
                      {formatPrice(subtotal)}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Delivery</span>
                    <span className="font-medium text-gray-500">
                      Calculated at checkout
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between py-5">
                  <span className="font-bold text-[#172033]">Total</span>

                  <span className="text-2xl font-bold text-[#1760D6]">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <p className="mb-5 text-xs text-gray-400">
                  Delivery charges, if applicable, will be calculated at checkout.
                </p>

                <Link
                  to="/checkout"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1760D6] px-5 py-4 text-sm font-bold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700"
                >
                  Proceed to Checkout
                  <ArrowRight size={18} />
                </Link>

                <div className="mt-6 space-y-4 border-t border-gray-100 pt-5">
                  <div className="flex items-center gap-3">
                    <ShieldCheck size={19} className="text-[#1760D6]" />
                    <span className="text-xs text-gray-500">
                      Secure shopping experience
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Truck size={19} className="text-[#1760D6]" />
                    <span className="text-xs text-gray-500">
                      Delivery details at checkout
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <PackageCheck size={19} className="text-[#1760D6]" />
                    <span className="text-xs text-gray-500">
                      Carefully packed orders
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-center text-xs text-gray-400">
                Thank you for shopping with ShopSphere!
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
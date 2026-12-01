
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  ShieldCheck,
  Truck,
  RotateCcw,
  Package,
  Star,
} from "lucide-react";
import API from "../../services/api";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(`/products/${id}`);

        const productData =
          response.data.product ||
          response.data.data ||
          response.data;

        setProduct(productData);
      } catch (err) {
        console.error("Product fetch error:", err);
        setError(
          err.response?.data?.message ||
            "Unable to load this product. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const images = product?.images?.length
    ? product.images
    : [];

  const originalPrice = Number(product?.price || 0);
  const discountPrice = Number(product?.discountPrice || 0);

  const hasDiscount =
    discountPrice > 0 &&
    discountPrice < originalPrice;

  const finalPrice = hasDiscount
    ? discountPrice
    : originalPrice;

  const discountPercentage = hasDiscount
    ? Math.round(
        ((originalPrice - discountPrice) / originalPrice) * 100
      )
    : 0;

  const stock = Number(product?.stock || 0);
  const isAvailable = product?.isActive !== false && stock > 0;

  const handleQuantityChange = (type) => {
    setQuantity((current) => {
      if (type === "increase") {
        return Math.min(current + 1, stock);
      }

      return Math.max(1, current - 1);
    });

    setAddedToCart(false);
  };

  const handleAddToCart = async () => {
  if (!product || !isAvailable) return;

  try {
    setError("");

    await API.post("/cart/items", {
      productId: product._id,
      quantity,
    });

    setAddedToCart(true);
  } catch (err) {
    console.error("Add to cart error:", err);

    setError(
      err.response?.data?.message ||
        "Unable to add this product to your cart. Please log in and try again."
    );
  }
};

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F8F6] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-gray-500">
            Loading product details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#F8F8F6] flex items-center justify-center px-5">
        <div className="max-w-md text-center bg-white border border-gray-100 rounded-3xl p-10 shadow-sm">
          <ShoppingBag
            size={38}
            className="mx-auto text-gray-400 mb-5"
          />

          <h2 className="text-2xl font-bold text-[#172033] mb-3">
            Product unavailable
          </h2>

          <p className="text-gray-500 mb-7">
            {error || "We couldn't find this product."}
          </p>

          <Link
            to="/shop"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full font-semibold text-sm transition"
          >
            Back to Shop
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F8F6] text-[#172033]">

      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-8">
        <div className="flex items-center gap-2 text-sm text-gray-400 flex-wrap">
          <Link
            to="/"
            className="hover:text-blue-600 transition"
          >
            Home
          </Link>

          <span>/</span>

          <Link
            to="/shop"
            className="hover:text-blue-600 transition"
          >
            Shop
          </Link>

          <span>/</span>

          <span className="text-[#172033] font-medium truncate max-w-[180px]">
            {product.name}
          </span>
        </div>

        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600 mt-6 transition"
        >
          <ArrowLeft size={16} />
          Back to collection
        </Link>
      </div>

      {/* Product Section */}
      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-10 lg:py-14">

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">

          {/* Product Images */}
          <div>
            <div className="relative bg-white rounded-[28px] border border-gray-100 overflow-hidden aspect-square flex items-center justify-center p-8 sm:p-12">

              {hasDiscount && (
                <span className="absolute top-6 left-6 z-10 bg-blue-600 text-white text-xs font-bold px-4 py-2 rounded-full">
                  {discountPercentage}% OFF
                </span>
              )}

              <button
                onClick={() => setIsWishlisted(!isWishlisted)}
                className="absolute top-6 right-6 z-10 w-11 h-11 rounded-full bg-[#F8F8F6] flex items-center justify-center hover:bg-blue-50 transition"
                aria-label="Toggle wishlist"
              >
                <Heart
                  size={19}
                  className={
                    isWishlisted
                      ? "fill-blue-600 text-blue-600"
                      : "text-gray-500"
                  }
                />
              </button>

              {images.length > 0 ? (
                <img
                  src={images[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-gray-300 flex flex-col items-center gap-3">
                  <Package size={64} strokeWidth={1} />
                  <span className="text-sm">
                    No product image available
                  </span>
                </div>
              )}
            </div>

            {/* Image thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-3 mt-5 overflow-x-auto pb-2">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`w-20 h-20 shrink-0 rounded-2xl bg-white border p-2 transition ${
                      selectedImage === index
                        ? "border-blue-600 ring-2 ring-blue-100"
                        : "border-gray-100 hover:border-gray-300"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Information */}
          <div className="flex flex-col pt-2">

            <div className="flex items-center gap-2 mb-5">
              <span className="text-blue-600 text-xs font-bold tracking-[0.18em] uppercase">
                {product.category?.name || "ShopSphere Collection"}
              </span>

              {product.isFeatured && (
                <span className="bg-blue-50 text-blue-600 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  Featured
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] leading-tight font-extrabold tracking-tight text-[#172033]">
              {product.name}
            </h1>

            {/* Rating placeholder */}
            <div className="flex items-center gap-2 mt-5">
              <div className="flex items-center gap-1 text-amber-400">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={15}
                    fill="currentColor"
                    strokeWidth={0}
                  />
                ))}
              </div>

              <span className="text-xs text-gray-400">
                New arrival
              </span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-3 mt-7 flex-wrap">
              <span className="text-3xl font-extrabold text-[#172033]">
                ₹{finalPrice.toLocaleString("en-IN")}
              </span>

              {hasDiscount && (
                <>
                  <span className="text-lg text-gray-400 line-through">
                    ₹{originalPrice.toLocaleString("en-IN")}
                  </span>

                  <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full">
                    Save {discountPercentage}%
                  </span>
                </>
              )}
            </div>

            <div className="h-px bg-gray-200 my-8" />

            {/* Description */}
            <div>
              <h3 className="font-bold text-[#172033] mb-3">
                Product Description
              </h3>

              <p className="text-gray-500 leading-7 text-sm sm:text-base whitespace-pre-line">
                {product.description}
              </p>
            </div>

            {/* Stock status */}
            <div className="mt-7 flex items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isAvailable ? "bg-green-500" : "bg-red-500"
                }`}
              />

              <span
                className={`text-sm font-semibold ${
                  isAvailable ? "text-green-700" : "text-red-600"
                }`}
              >
                {isAvailable
                  ? stock <= 5
                    ? `Only ${stock} left in stock`
                    : "In stock and ready to ship"
                  : "Currently unavailable"}
              </span>
            </div>

            {/* Quantity */}
            <div className="mt-8">
              <label className="block text-sm font-bold mb-3">
                Quantity
              </label>

              <div className="inline-flex items-center border border-gray-200 bg-white rounded-full p-1">
                <button
                  onClick={() => handleQuantityChange("decrease")}
                  disabled={quantity <= 1}
                  className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-gray-100 disabled:opacity-30 transition"
                >
                  <Minus size={16} />
                </button>

                <span className="w-12 text-center font-bold text-sm">
                  {quantity}
                </span>

                <button
                  onClick={() => handleQuantityChange("increase")}
                  disabled={quantity >= stock}
                  className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-gray-100 disabled:opacity-30 transition"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Add to cart */}
            <div className="mt-8 flex flex-col sm:flex-row gap-3">

              <button
                onClick={handleAddToCart}
                disabled={!isAvailable}
                className="flex-1 flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold py-4 px-7 rounded-full transition shadow-lg shadow-blue-600/15"
              >
                {addedToCart ? (
                  <>
                    <Check size={19} />
                    Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingBag size={19} />
                    Add to Cart
                  </>
                )}
              </button>

              {addedToCart && (
                <button
                  onClick={() => navigate("/cart")}
                  className="flex items-center justify-center gap-2 border border-gray-200 bg-white hover:bg-gray-50 text-[#172033] font-semibold py-4 px-6 rounded-full transition"
                >
                  View Cart
                  <ArrowRight size={17} />
                </button>
              )}
            </div>

            {/* Product benefits */}
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">

              <div className="bg-white border border-gray-100 rounded-2xl p-4">
                <Truck size={21} className="text-blue-600 mb-3" />
                <p className="text-xs font-bold text-[#172033]">
                  Easy Delivery
                </p>
                <p className="text-[11px] text-gray-400 mt-1">
                  Convenient shopping
                </p>
              </div>

              <div className="bg-white border border-gray-100 rounded-2xl p-4">
                <ShieldCheck size={21} className="text-blue-600 mb-3" />
                <p className="text-xs font-bold text-[#172033]">
                  Secure Shopping
                </p>
                <p className="text-[11px] text-gray-400 mt-1">
                  Safe experience
                </p>
              </div>

              <div className="bg-white border border-gray-100 rounded-2xl p-4">
                <RotateCcw size={21} className="text-blue-600 mb-3" />
                <p className="text-xs font-bold text-[#172033]">
                  Easy Returns
                </p>
                <p className="text-[11px] text-gray-400 mt-1">
                  Shop with confidence
                </p>
              </div>

            </div>

            {/* SKU */}
            <div className="mt-8 pt-5 border-t border-gray-200">
              <p className="text-xs text-gray-400">
                SKU:
                <span className="ml-2 text-gray-600 font-semibold">
                  {product.sku || "N/A"}
                </span>
              </p>
            </div>

          </div>
        </div>

        {/* Bottom collection link */}
        <div className="mt-20 border-t border-gray-200 pt-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5">
          <div>
            <p className="text-blue-600 text-xs font-bold tracking-widest uppercase mb-2">
              Explore more
            </p>

            <h2 className="text-2xl font-extrabold text-[#172033]">
              Find your next favourite thing.
            </h2>
          </div>

          <Link
            to="/shop"
            className="inline-flex items-center gap-2 bg-white border border-gray-200 hover:border-blue-600 hover:text-blue-600 px-6 py-3 rounded-full text-sm font-semibold transition"
          >
            Continue Shopping
            <ArrowRight size={17} />
          </Link>
        </div>

      </main>
    </div>
  );
};

export default ProductDetails;

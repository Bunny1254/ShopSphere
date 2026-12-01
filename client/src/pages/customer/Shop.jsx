
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  ShoppingBag,
  SlidersHorizontal,
  ArrowUpDown,
  Star,
  Package,
  RefreshCw,
  ArrowRight,
  X,
} from "lucide-react";
import API from "../../services/api";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price || 0);

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchShopData = async () => {
      try {
        setLoading(true);
        setError("");

        const [productResponse, categoryResponse] = await Promise.all([
          API.get("/products?limit=100&sort=newest"),
          API.get("/categories"),
        ]);

        const productData = productResponse.data;
        const categoryData = categoryResponse.data;

        const productList = Array.isArray(productData)
          ? productData
          : productData.products || productData.data || [];

        const categoryList = Array.isArray(categoryData)
          ? categoryData
          : categoryData.categories || categoryData.data || [];

        setProducts(
          productList.filter((product) => product.isActive !== false)
        );

        setCategories(
          categoryList.filter((category) => category.isActive !== false)
        );
      } catch (err) {
        console.error("Shop loading error:", err);
        setError(
          err.response?.data?.message ||
            "Unable to load products. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchShopData();
  }, []);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter((product) =>
        `${product.name} ${product.description} ${product.sku}`
          .toLowerCase()
          .includes(query)
      );
    }

    if (selectedCategory !== "All") {
      result = result.filter((product) => {
        const categoryName =
          typeof product.category === "object"
            ? product.category?.name
            : product.category;

        return categoryName === selectedCategory;
      });
    }

    if (sort === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      result.sort(
        (a, b) =>
          new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
    }

    return result;
  }, [products, search, selectedCategory, sort]);

  return (
    <main className="min-h-screen bg-[#F8F8F6] text-[#172033]">

      {/* Shop Hero */}
      <section className="relative overflow-hidden bg-white border-b border-gray-100 px-5 py-16 sm:px-10 lg:py-24">
        <div className="absolute -right-20 -top-28 h-80 w-80 rounded-full bg-blue-100/60 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.3em] text-blue-600">
            The ShopSphere Collection
          </p>

          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
            Find something
            <span className="block text-blue-600">
              worth keeping.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-sm leading-7 text-gray-500 sm:text-base">
            Explore thoughtfully selected products for your everyday life.
            Discover your next favourite.
          </p>

          <div className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#F8F8F6] px-5 py-3 text-sm font-medium text-[#172033]">
            <ShoppingBag size={18} className="text-blue-600" />
            <span>{products.length} products available</span>
          </div>
        </div>
      </section>

      {/* Shop Content */}
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-10 lg:py-16">

        {/* Search and Filters */}
        <div className="mb-10 flex flex-col gap-6">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-blue-600">
                Explore our collection
              </p>

              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#172033]">
                All Products
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Find the perfect products for your lifestyle.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              {/* Search */}
              <div className="flex min-w-0 items-center gap-3 rounded-full border border-gray-200 bg-white px-5 py-3.5 transition focus-within:border-blue-500 sm:w-72">
                <Search size={18} className="shrink-0 text-gray-400" />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products..."
                  className="w-full bg-transparent text-sm text-[#172033] outline-none placeholder:text-gray-400"
                />

                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="text-gray-400 hover:text-blue-600"
                    aria-label="Clear search"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {/* Sorting */}
              <div className="flex items-center gap-3 rounded-full border border-gray-200 bg-white px-5 py-3.5">
                <ArrowUpDown size={17} className="text-blue-600" />

                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full bg-transparent text-sm text-[#172033] outline-none sm:w-40"
                >
                  <option value="newest">Newest first</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal
              size={17}
              className="mr-1 text-blue-600"
            />

            <button
              onClick={() => setSelectedCategory("All")}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                selectedCategory === "All"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/15"
                  : "border border-gray-200 bg-white text-gray-600 hover:border-blue-500 hover:text-blue-600"
              }`}
            >
              All
            </button>

            {categories.map((category) => (
              <button
                key={category._id}
                onClick={() => setSelectedCategory(category.name)}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                  selectedCategory === category.name
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/15"
                    : "border border-gray-200 bg-white text-gray-600 hover:border-blue-500 hover:text-blue-600"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex min-h-72 items-center justify-center">
            <div className="text-center">
              <RefreshCw
                className="mx-auto animate-spin text-blue-600"
                size={32}
              />

              <p className="mt-4 text-sm text-gray-500">
                Loading your collection...
              </p>
            </div>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-3xl border border-red-100 bg-red-50 p-8 text-center">
            <p className="text-sm text-red-700">{error}</p>

            <button
              onClick={() => window.location.reload()}
              className="mt-5 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Try again
            </button>
          </div>
        )}

        {/* Product Grid */}
        {!loading && !error && (
          <>
            <div className="mb-6 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Showing{" "}
                <span className="font-semibold text-[#172033]">
                  {filteredProducts.length}
                </span>{" "}
                products
              </p>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="rounded-3xl border border-gray-100 bg-white px-5 py-20 text-center shadow-sm">
                <Package
                  size={42}
                  className="mx-auto text-gray-300"
                />

                <h3 className="mt-5 text-xl font-bold text-[#172033]">
                  No products found
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Try another search or category.
                </p>

                <button
                  onClick={() => {
                    setSearch("");
                    setSelectedCategory("All");
                  }}
                  className="mt-6 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                {filteredProducts.map((product) => {
                  const image = product.images?.[0];

                  const hasDiscount =
                    product.discountPrice != null &&
                    product.discountPrice > 0 &&
                    product.discountPrice < product.price;

                  const categoryName =
                    typeof product.category === "object"
                      ? product.category?.name
                      : product.category || "";

                  return (
                    <article
                      key={product._id}
                      className="group"
                    >
                      {/* Product Image */}
                      <Link
                        to={`/products/${product._id}`}
                        className="relative block aspect-[4/5] overflow-hidden rounded-3xl border border-gray-100 bg-white"
                      >
                        {image ? (
                          <img
                            src={image}
                            alt={product.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-gray-300">
                            <Package size={48} strokeWidth={1.2} />
                          </div>
                        )}

                        {product.isFeatured && (
                          <span className="absolute left-4 top-4 rounded-full bg-white px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-blue-600 shadow-sm">
                            Featured
                          </span>
                        )}

                        {hasDiscount && (
                          <span className="absolute right-4 top-4 rounded-full bg-blue-600 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
                            Sale
                          </span>
                        )}

                        {product.stock <= 0 && (
                          <span className="absolute inset-x-0 bottom-0 bg-[#172033]/85 py-3 text-center text-xs font-bold uppercase tracking-widest text-white">
                            Out of stock
                          </span>
                        )}
                      </Link>

                      {/* Product Information */}
                      <div className="pt-5">
                        {categoryName && (
                          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">
                            {categoryName}
                          </p>
                        )}

                        <Link to={`/products/${product._id}`}>
                          <h3 className="mt-2 text-base font-bold text-[#172033] transition group-hover:text-blue-600">
                            {product.name}
                          </h3>
                        </Link>

                        <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-gray-500">
                          {product.description}
                        </p>

                        {/* Price */}
                        <div className="mt-4 flex items-center gap-2">
                          <span className="text-base font-extrabold text-[#172033]">
                            {formatPrice(
                              hasDiscount
                                ? product.discountPrice
                                : product.price
                            )}
                          </span>

                          {hasDiscount && (
                            <span className="text-sm text-gray-400 line-through">
                              {formatPrice(product.price)}
                            </span>
                          )}
                        </div>

                        {/* View Product */}
                        <Link
                          to={`/products/${product._id}`}
                          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-4 py-3.5 text-xs font-bold text-white shadow-md shadow-blue-600/10 transition hover:bg-blue-700"
                        >
                          View Product
                          <ArrowRight size={15} />
                        </Link>
                      </div>
                    </article>
                  );
                })}

              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}

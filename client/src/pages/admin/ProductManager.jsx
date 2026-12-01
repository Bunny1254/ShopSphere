
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Package,
  Image as ImageIcon,
  Star,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Boxes,
  Tag,
  IndianRupee,
  Eye,
  EyeOff,
  Upload,
  Link as LinkIcon,
  ImagePlus,
} from "lucide-react";

import API from "../../services/api";

// ======================================
// CLOUDINARY CONFIGURATION
// ======================================

const CLOUDINARY_CLOUD_NAME = "dcyyf8odw";
const CLOUDINARY_UPLOAD_PRESET = "shopsphere_products";

const CLOUDINARY_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

const initialForm = {
  name: "",
  description: "",
  sku: "",
  price: "",
  discountPrice: "",
  category: "",
  stock: "0",
  images: [],
  imageUrl: "",
  isFeatured: false,
  isActive: true,
};

// ======================================
// HELPERS
// ======================================

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(price || 0);

const getCategoryId = (category) => {
  if (!category) return "";
  return typeof category === "object" ? category._id : category;
};

const isValidImageUrl = (value) => {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
};

// ======================================
// MAIN COMPONENT
// ======================================

export default function ProductManager() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [uploadProgress, setUploadProgress] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState(initialForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fileInputRef = useRef(null);

  // ======================================
  // FETCH PRODUCTS AND CATEGORIES
  // ======================================

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [productResponse, categoryResponse] = await Promise.all([
        API.get("/products?limit=100&sort=newest"),
        API.get("/categories"),
      ]);

      setProducts(productResponse.data.products || []);

      setCategories(
        (categoryResponse.data.categories || []).filter(
          (category) => category.isActive
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load products. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ======================================
  // FILTER PRODUCTS
  // ======================================

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchMatch =
        product.name?.toLowerCase().includes(search.toLowerCase()) ||
        product.sku?.toLowerCase().includes(search.toLowerCase());

      const statusMatch =
        statusFilter === "all" ||
        (statusFilter === "active" && product.isActive) ||
        (statusFilter === "inactive" && !product.isActive);

      return searchMatch && statusMatch;
    });
  }, [products, search, statusFilter]);

  // ======================================
  // STATISTICS
  // ======================================

  const stats = useMemo(
    () => ({
      total: products.length,
      active: products.filter((product) => product.isActive).length,
      inactive: products.filter((product) => !product.isActive).length,
      lowStock: products.filter(
        (product) => Number(product.stock) <= 5
      ).length,
    }),
    [products]
  );

  // ======================================
  // FORM HANDLERS
  // ======================================

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditingId(product._id);

    setForm({
      name: product.name || "",
      description: product.description || "",
      sku: product.sku || "",
      price: String(product.price ?? ""),
      discountPrice:
        product.discountPrice == null
          ? ""
          : String(product.discountPrice),
      category: getCategoryId(product.category),
      stock: String(product.stock ?? 0),
      images: product.images || [],
      imageUrl: "",
      isFeatured: Boolean(product.isFeatured),
      isActive: Boolean(product.isActive),
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving || uploading) return;

    setShowModal(false);
    setEditingId(null);
    setForm(initialForm);
    setError("");
  };

  // ======================================
  // CLOUDINARY IMAGE UPLOAD
  // ======================================

  const uploadImages = async (files) => {
    if (!files || files.length === 0) return;

    const selectedFiles = Array.from(files);

    const validTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    for (const file of selectedFiles) {
      if (!validTypes.includes(file.type)) {
        setError(
          `${file.name} is not supported. Use JPG, PNG, WebP or GIF.`
        );
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError(`${file.name} exceeds the 5 MB upload limit.`);
        return;
      }
    }

    setUploading(true);
    setError("");
    setUploadProgress("Preparing image uploads...");

    try {
      const uploadedUrls = [];

      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];

        setUploadProgress(
          `Uploading image ${i + 1} of ${selectedFiles.length}...`
        );

        const uploadData = new FormData();

        uploadData.append("file", file);
        uploadData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

        const response = await fetch(CLOUDINARY_UPLOAD_URL, {
          method: "POST",
          body: uploadData,
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error?.message || "Cloudinary upload failed."
          );
        }

        if (!result.secure_url) {
          throw new Error("Cloudinary did not return an image URL.");
        }

        uploadedUrls.push(result.secure_url);
      }

      setForm((previous) => ({
        ...previous,
        images: [...previous.images, ...uploadedUrls],
      }));

      setSuccess(
        `${uploadedUrls.length} image(s) uploaded successfully!`
      );

      setUploadProgress("");
    } catch (err) {
      setError(
        err.message ||
          "Image upload failed. Please check your Cloudinary settings."
      );
      setUploadProgress("");
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // ======================================
  // ADD IMAGE USING URL
  // ======================================

  const addImageUrl = () => {
    const url = form.imageUrl.trim();

    if (!url) {
      setError("Please enter an image URL.");
      return;
    }

    if (!isValidImageUrl(url)) {
      setError("Please enter a valid HTTP or HTTPS image URL.");
      return;
    }

    setForm((previous) => ({
      ...previous,
      images: [...previous.images, url],
      imageUrl: "",
    }));

    setError("");
    setSuccess("Image URL added successfully.");
  };

  // ======================================
  // REMOVE IMAGE
  // ======================================

  const removeImage = (index) => {
    setForm((previous) => ({
      ...previous,
      images: previous.images.filter((_, i) => i !== index),
    }));
  };

  // ======================================
  // VALIDATION
  // ======================================

  const validateForm = () => {
    if (!form.name.trim()) return "Product name is required.";
    if (!form.description.trim()) return "Description is required.";
    if (!form.sku.trim()) return "SKU is required.";
    if (!form.category) return "Please select a category.";

    const price = Number(form.price);
    const stock = Number(form.stock);

    if (
      form.price.trim() === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      return "Enter a valid product price.";
    }

    if (
      form.stock.trim() === "" ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      return "Stock must be a whole number greater than or equal to zero.";
    }

    if (form.discountPrice.trim() !== "") {
      const discount = Number(form.discountPrice);

      if (!Number.isFinite(discount) || discount < 0) {
        return "Enter a valid discount price.";
      }

      if (discount >= price) {
        return "Discount price must be lower than the regular price.";
      }
    }

    return "";
  };

  // ======================================
  // SAVE PRODUCT
  // ======================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    if (uploading) {
      setError("Please wait for image uploads to finish.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      sku: form.sku.trim().toUpperCase(),
      price: Number(form.price),
      discountPrice:
        form.discountPrice.trim() === ""
          ? null
          : Number(form.discountPrice),
      category: form.category,
      stock: Number(form.stock),
      images: form.images,
      isFeatured: form.isFeatured,
      isActive: form.isActive,
    };

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        await API.put(`/products/${editingId}`, payload);
        setSuccess("Product updated successfully.");
      } else {
        await API.post("/products", payload);
        setSuccess("Product added successfully.");
      }

      setShowModal(false);
      setEditingId(null);
      setForm(initialForm);

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong while saving the product."
      );
    } finally {
      setSaving(false);
    }
  };

  // ======================================
  // DELETE PRODUCT
  // ======================================

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      await API.delete(`/products/${product._id}`);

      setSuccess("Product deleted successfully.");

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete this product."
      );
    }
  };

  // ======================================
  // ACTIVATE / DEACTIVATE PRODUCT
  // ======================================

  const toggleStatus = async (product) => {
    try {
      setError("");

      await API.put(`/products/${product._id}`, {
        isActive: !product.isActive,
      });

      setSuccess(
        product.isActive
          ? "Product deactivated successfully."
          : "Product activated successfully."
      );

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update product status."
      );
    }
  };

  // ======================================
  // STYLING
  // ======================================

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

  // ======================================
  // UI
  // ======================================

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-600">
              <Package size={17} />
              ShopSphere Admin
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Product Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage your store inventory, pricing and product catalogue.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={openAddModal}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700"
            >
              <Plus size={18} />
              Add Product
            </button>
          </div>
        </div>

        {/* NOTIFICATIONS */}

        {error && !showModal && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle2 size={19} />
            {success}

            <button
              onClick={() => setSuccess("")}
              className="ml-auto"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* STATISTICS */}

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total Products",
              value: stats.total,
              icon: Package,
              color: "bg-indigo-50 text-indigo-600",
            },
            {
              label: "Active Products",
              value: stats.active,
              icon: CheckCircle2,
              color: "bg-emerald-50 text-emerald-600",
            },
            {
              label: "Inactive Products",
              value: stats.inactive,
              icon: EyeOff,
              color: "bg-slate-100 text-slate-600",
            },
            {
              label: "Low Stock (5 or less)",
              value: stats.lowStock,
              icon: Boxes,
              color: "bg-amber-50 text-amber-600",
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">
                      {stat.label}
                    </p>

                    <h2 className="mt-2 text-3xl font-bold text-slate-900">
                      {stat.value}
                    </h2>
                  </div>

                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon size={23} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* PRODUCT LIST */}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                All Products
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {filteredProducts.length} products found
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products or SKU..."
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 sm:w-64"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-slate-500">
              <RefreshCw size={28} className="animate-spin text-indigo-600" />
              <p className="text-sm">Loading products...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
              <div className="mb-4 rounded-2xl bg-slate-100 p-5 text-slate-400">
                <Package size={35} />
              </div>

              <h3 className="text-lg font-bold text-slate-800">
                No products found
              </h3>

              <p className="mt-2 max-w-sm text-sm text-slate-500">
                Add your first product or try changing your search filters.
              </p>

              <button
                onClick={openAddModal}
                className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Add Your First Product
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Product</th>
                    <th className="px-6 py-4 font-semibold">Category</th>
                    <th className="px-6 py-4 font-semibold">Price</th>
                    <th className="px-6 py-4 font-semibold">Stock</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 text-right font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.map((product) => (
                    <tr
                      key={product._id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-100">
                            {product.images?.[0] ? (
                              <img
                                src={product.images[0]}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <ImageIcon
                                size={22}
                                className="text-slate-400"
                              />
                            )}
                          </div>

                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-slate-800">
                                {product.name}
                              </p>

                              {product.isFeatured && (
                                <Star
                                  size={14}
                                  className="fill-amber-400 text-amber-400"
                                />
                              )}
                            </div>

                            <p className="mt-1 text-xs text-slate-400">
                              SKU: {product.sku}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {product.category?.name || "Uncategorized"}
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">
                          {formatPrice(
                            product.discountPrice ?? product.price
                          )}
                        </p>

                        {product.discountPrice != null && (
                          <p className="text-xs text-slate-400 line-through">
                            {formatPrice(product.price)}
                          </p>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`text-sm font-semibold ${
                            product.stock <= 5
                              ? "text-amber-600"
                              : "text-slate-700"
                          }`}
                        >
                          {product.stock}
                        </span>

                        <p className="text-xs text-slate-400">units</p>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            product.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {product.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => toggleStatus(product)}
                            title={
                              product.isActive
                                ? "Deactivate product"
                                : "Activate product"
                            }
                            className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100"
                          >
                            {product.isActive ? (
                              <EyeOff size={16} />
                            ) : (
                              <Eye size={16} />
                            )}
                          </button>

                          <button
                            onClick={() => openEditModal(product)}
                            title="Edit product"
                            className="rounded-lg border border-indigo-100 p-2 text-indigo-600 transition hover:bg-indigo-50"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => handleDelete(product)}
                            title="Delete product"
                            className="rounded-lg border border-red-100 p-2 text-red-500 transition hover:bg-red-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ADD / EDIT MODAL */}

        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-6">
            <div className="flex max-h-[95vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

              {/* MODAL HEADER */}

              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {editingId ? "Edit Product" : "Add New Product"}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Enter the product information below.
                  </p>
                </div>

                <button
                  onClick={closeModal}
                  disabled={saving || uploading}
                  className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100"
                >
                  <X size={21} />
                </button>
              </div>

              {/* MODAL FORM */}

              <form
                onSubmit={handleSubmit}
                className="overflow-y-auto p-6"
              >
                {error && (
                  <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <AlertCircle size={18} className="mt-0.5 shrink-0" />
                    {error}
                  </div>
                )}

                {success && (
                  <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                    <CheckCircle2 size={18} />
                    {success}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                  {/* PRODUCT NAME */}

                  <div className="md:col-span-2">
                    <label className={labelClass}>
                      Product Name *
                    </label>

                    <input
                      className={inputClass}
                      placeholder="e.g. Wireless Headphones"
                      value={form.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      required
                    />
                  </div>

                  {/* DESCRIPTION */}

                  <div className="md:col-span-2">
                    <label className={labelClass}>
                      Product Description *
                    </label>

                    <textarea
                      className={inputClass}
                      rows={4}
                      placeholder="Describe the product..."
                      value={form.description}
                      onChange={(e) =>
                        updateField("description", e.target.value)
                      }
                      required
                    />
                  </div>

                  {/* SKU */}

                  <div>
                    <label className={labelClass}>SKU *</label>

                    <input
                      className={inputClass}
                      placeholder="e.g. ELEC-001"
                      value={form.sku}
                      onChange={(e) => updateField("sku", e.target.value)}
                      required
                    />
                  </div>

                  {/* CATEGORY */}

                  <div>
                    <label className={labelClass}>Category *</label>

                    <select
                      className={inputClass}
                      value={form.category}
                      onChange={(e) =>
                        updateField("category", e.target.value)
                      }
                      required
                    >
                      <option value="">Select category</option>

                      {categories.map((category) => (
                        <option
                          key={category._id}
                          value={category._id}
                        >
                          {category.name}
                        </option>
                      ))}
                    </select>

                    {categories.length === 0 && (
                      <p className="mt-2 text-xs text-amber-600">
                        No active categories found. Create an active category first.
                      </p>
                    )}
                  </div>

                  {/* REGULAR PRICE */}

                  <div>
                    <label className={labelClass}>
                      Regular Price (₹) *
                    </label>

                    <div className="relative">
                      <IndianRupee
                        size={16}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className={`${inputClass} pl-10`}
                        placeholder="999"
                        value={form.price}
                        onChange={(e) =>
                          updateField("price", e.target.value)
                        }
                        required
                      />
                    </div>
                  </div>

                  {/* DISCOUNT PRICE */}

                  <div>
                    <label className={labelClass}>
                      Discount Price (₹)
                    </label>

                    <div className="relative">
                      <Tag
                        size={16}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className={`${inputClass} pl-10`}
                        placeholder="Optional"
                        value={form.discountPrice}
                        onChange={(e) =>
                          updateField("discountPrice", e.target.value)
                        }
                      />
                    </div>
                  </div>

                  {/* STOCK */}

                  <div className="md:col-span-2">
                    <label className={labelClass}>
                      Stock Quantity *
                    </label>

                    <input
                      type="number"
                      min="0"
                      step="1"
                      className={inputClass}
                      placeholder="50"
                      value={form.stock}
                      onChange={(e) =>
                        updateField("stock", e.target.value)
                      }
                      required
                    />
                  </div>

                  {/* IMAGE MANAGEMENT */}

                  <div className="md:col-span-2">
                    <div className="mb-3">
                      <label className={labelClass}>
                        Product Images
                      </label>

                      <p className="text-xs text-slate-500">
                        Upload images to Cloudinary or add an image URL.
                        You can add multiple images.
                      </p>
                    </div>

                    {/* UPLOAD FROM COMPUTER */}

                    <div className="rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/50 p-5">
                      <div className="flex flex-col items-center text-center">
                        <div className="mb-3 rounded-xl bg-white p-3 text-indigo-600 shadow-sm">
                          <Upload size={25} />
                        </div>

                        <h3 className="font-semibold text-slate-800">
                          Upload images
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          JPG, PNG, WebP or GIF · Maximum 5 MB per image
                        </p>

                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          multiple
                          disabled={uploading || saving}
                          onChange={(e) =>
                            uploadImages(e.target.files)
                          }
                          className="hidden"
                          id="product-image-upload"
                        />

                        <label
                          htmlFor="product-image-upload"
                          className={`mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 ${
                            uploading || saving
                              ? "pointer-events-none opacity-50"
                              : ""
                          }`}
                        >
                          <ImagePlus size={17} />
                          Choose Images
                        </label>

                        {uploading && (
                          <div className="mt-4 flex items-center gap-2 text-sm font-medium text-indigo-700">
                            <RefreshCw
                              size={16}
                              className="animate-spin"
                            />
                            {uploadProgress}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* IMAGE URL */}

                    <div className="my-5 flex items-center gap-3">
                      <div className="h-px flex-1 bg-slate-200" />
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        OR ADD IMAGE URL
                      </span>
                      <div className="h-px flex-1 bg-slate-200" />
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                      <div className="relative flex-1">
                        <LinkIcon
                          size={17}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                          type="url"
                          className={`${inputClass} pl-11`}
                          placeholder="https://example.com/product-image.jpg"
                          value={form.imageUrl}
                          onChange={(e) =>
                            updateField("imageUrl", e.target.value)
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              addImageUrl();
                            }
                          }}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={addImageUrl}
                        className="flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-5 py-3 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50"
                      >
                        <Plus size={17} />
                        Add URL
                      </button>
                    </div>

                    {/* IMAGE PREVIEWS */}

                    {form.images.length > 0 && (
                      <div className="mt-6">
                        <div className="mb-3 flex items-center justify-between">
                          <p className="text-sm font-semibold text-slate-700">
                            Selected Images ({form.images.length})
                          </p>

                          <button
                            type="button"
                            onClick={() =>
                              updateField("images", [])
                            }
                            className="text-xs font-semibold text-red-500 hover:text-red-700"
                          >
                            Remove all
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                          {form.images.map((image, index) => (
                            <div
                              key={`${image}-${index}`}
                              className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                            >
                              <img
                                src={image}
                                alt={`Product image ${index + 1}`}
                                className="h-32 w-full object-cover"
                              />

                              <div className="absolute inset-x-0 bottom-0 bg-slate-950/70 px-2 py-1.5 text-center text-xs font-medium text-white">
                                Image {index + 1}
                                {index === 0 ? " · Main" : ""}
                              </div>

                              <button
                                type="button"
                                onClick={() => removeImage(index)}
                                title="Remove image"
                                className="absolute right-2 top-2 rounded-full bg-white p-1.5 text-red-500 shadow-md transition hover:bg-red-50"
                              >
                                <X size={15} />
                              </button>
                            </div>
                          ))}
                        </div>

                        <p className="mt-3 text-xs text-slate-400">
                          The first image will be used as the main product image.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* PRODUCT OPTIONS */}

                  <div className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 md:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                    <label className="flex cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={form.isFeatured}
                        onChange={(e) =>
                          updateField("isFeatured", e.target.checked)
                        }
                        className="h-4 w-4 accent-indigo-600"
                      />

                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          Featured Product
                        </p>

                        <p className="text-xs text-slate-500">
                          Highlight this product on the homepage.
                        </p>
                      </div>
                    </label>

                    <label className="flex cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={form.isActive}
                        onChange={(e) =>
                          updateField("isActive", e.target.checked)
                        }
                        className="h-4 w-4 accent-indigo-600"
                      />

                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          Active Product
                        </p>

                        <p className="text-xs text-slate-500">
                          Make this product available in the store.
                        </p>
                      </div>
                    </label>
                  </div>

                </div>

                {/* FORM ACTIONS */}

                <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={saving || uploading}
                    className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={
                      saving ||
                      uploading ||
                      categories.length === 0
                    }
                    className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <>
                        <RefreshCw
                          size={17}
                          className="animate-spin"
                        />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Plus size={17} />
                        {editingId ? "Update Product" : "Save Product"}
                      </>
                    )}
                  </button>
                </div>

              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

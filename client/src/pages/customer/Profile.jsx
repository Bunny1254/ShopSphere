import { useState } from "react";
import {
  UserRound,
  Package,
  MapPin,
  LockKeyhole,
  ChevronRight,
  ShoppingBag,
  Pencil,
  Trash2,
  Plus,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import API from "../../services/api";

const emptyAddress = {
  fullName: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  postalCode: "",
  country: "",
};

const Profile = () => {
  const { user, updateUser } = useAuth();

  const [activeSection, setActiveSection] = useState("overview");
  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });

  const [addressForm, setAddressForm] = useState(emptyAddress);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const addresses = user?.addresses || [];
  const initial = (user?.name || "U").charAt(0).toUpperCase();

  const profileItems = [
    {
      title: "Personal Information",
      description: "Edit your account details",
      icon: UserRound,
      action: () => setActiveSection("personal"),
    },
    {
      title: "My Orders",
      description: "View orders and track deliveries",
      icon: Package,
      link: "/orders",
    },
    {
      title: "Saved Addresses",
      description: "Manage your delivery addresses",
      icon: MapPin,
      action: () => setActiveSection("addresses"),
    },
    {
      title: "Account Security",
      description: "Manage your account security",
      icon: LockKeyhole,
      action: () => {
        setMessage("Account security settings are not available yet.");
        setError("");
      },
    },
  ];

  const clearMessages = () => {
    setMessage("");
    setError("");
  };

  const handleProfileChange = (event) => {
    setProfileForm({
      ...profileForm,
      [event.target.name]: event.target.value,
    });
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    clearMessages();
    setSaving(true);

    try {
      const response = await API.put("/auth/me", profileForm);
      updateUser(response.data.user);
      setMessage("Personal information updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update personal information."
      );
    } finally {
      setSaving(false);
    }
  };

  const openAddAddressForm = () => {
    setAddressForm(emptyAddress);
    setEditingAddressId(null);
    setShowAddressForm(true);
    clearMessages();
  };

  const openEditAddressForm = (address) => {
    setAddressForm({
      fullName: address.fullName || "",
      phone: address.phone || "",
      street: address.street || "",
      city: address.city || "",
      state: address.state || "",
      postalCode: address.postalCode || "",
      country: address.country || "",
    });
    setEditingAddressId(address._id);
    setShowAddressForm(true);
    clearMessages();
  };

  const handleAddressChange = (event) => {
    setAddressForm({
      ...addressForm,
      [event.target.name]: event.target.value,
    });
  };

  const handleAddressSubmit = async (event) => {
    event.preventDefault();
    clearMessages();
    setSaving(true);

    try {
      const response = editingAddressId
        ? await API.put(
            `/auth/addresses/${editingAddressId}`,
            addressForm
          )
        : await API.post("/auth/addresses", addressForm);

      updateUser({
        ...user,
        addresses: response.data.addresses,
      });

      setShowAddressForm(false);
      setAddressForm(emptyAddress);
      setEditingAddressId(null);
      setMessage(
        editingAddressId
          ? "Address updated successfully."
          : "Address added successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save address."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this address?"
    );

    if (!confirmed) return;

    clearMessages();

    try {
      const response = await API.delete(
        `/auth/addresses/${addressId}`
      );

      updateUser({
        ...user,
        addresses: response.data.addresses,
      });

      setMessage("Address deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete address."
      );
    }
  };

  const goToOverview = () => {
    setActiveSection("overview");
    setShowAddressForm(false);
    clearMessages();
  };

  return (
    <div className="min-h-screen bg-[#f8f9fc] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <p className="text-sm font-medium text-gray-500">
            Home / My Account
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            My Account
          </h1>

          <p className="mt-2 text-gray-500">
            Manage your profile, orders and account preferences.
          </p>
        </div>

        <div className="mb-8 rounded-2xl bg-gradient-to-r from-gray-900 to-gray-700 p-7 text-white shadow-lg sm:p-9">
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/15 text-3xl font-bold ring-4 ring-white/10">
              {initial}
            </div>

            <div className="text-center sm:text-left">
              <p className="text-sm text-gray-300">Welcome back,</p>
              <h2 className="mt-1 text-2xl font-bold">
                {user?.name || "Customer"}
              </h2>
              <p className="mt-1 text-sm text-gray-300">
                {user?.email || ""}
              </p>
            </div>
          </div>
        </div>

        {message && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {activeSection === "overview" && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              {profileItems.map((item) => {
                const Icon = item.icon;

                const content = (
                  <>
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-700 transition group-hover:bg-gray-900 group-hover:text-white">
                      <Icon size={22} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-gray-900">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {item.description}
                      </p>
                    </div>

                    <ChevronRight
                      size={20}
                      className="shrink-0 text-gray-400 transition group-hover:translate-x-1"
                    />
                  </>
                );

                const className =
                  "group flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-gray-200 hover:shadow-md";

                return item.link ? (
                  <Link
                    to={item.link}
                    key={item.title}
                    className={className}
                  >
                    {content}
                  </Link>
                ) : (
                  <button
                    type="button"
                    key={item.title}
                    onClick={item.action}
                    className={className}
                  >
                    {content}
                  </button>
                );
              })}
            </div>

            <div className="mt-8 rounded-2xl border border-gray-100 bg-white p-6">
              <div className="flex items-center gap-3">
                <ShoppingBag className="text-gray-700" size={22} />
                <h3 className="font-semibold text-gray-900">
                  Shopping with ShopSphere
                </h3>
              </div>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Your account is your place to manage purchases and keep
                track of your ShopSphere shopping experience.
              </p>
            </div>
          </>
        )}

        {activeSection === "personal" && (
          <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                Personal Information
              </h2>

              <button
                type="button"
                onClick={goToOverview}
                className="text-sm font-medium text-gray-500 hover:text-gray-900"
              >
                Back to account
              </button>
            </div>

            <form onSubmit={handleProfileSubmit} className="space-y-5">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Full name
                </label>
                <input
                  name="name"
                  value={profileForm.name}
                  onChange={handleProfileChange}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-gray-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Email address
                </label>
                <input
                  type="email"
                  name="email"
                  value={profileForm.email}
                  onChange={handleProfileChange}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-gray-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Phone number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={profileForm.phone}
                  onChange={handleProfileChange}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-gray-900"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-gray-900 px-6 py-3 font-semibold text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
            </form>
          </section>
        )}

        {activeSection === "addresses" && (
          <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Saved Addresses
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Manage addresses for your deliveries.
                </p>
              </div>

              <button
                type="button"
                onClick={openAddAddressForm}
                className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-700"
              >
                <Plus size={18} />
                Add address
              </button>
            </div>

            {showAddressForm && (
              <form
                onSubmit={handleAddressSubmit}
                className="mb-8 rounded-xl border border-gray-200 bg-gray-50 p-5"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900">
                    {editingAddressId ? "Edit address" : "Add new address"}
                  </h3>

                  <button
                    type="button"
                    onClick={() => setShowAddressForm(false)}
                    aria-label="Close address form"
                    className="text-gray-500 hover:text-gray-900"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    ["fullName", "Full name"],
                    ["phone", "Phone number"],
                    ["street", "Street address"],
                    ["city", "City"],
                    ["state", "State"],
                    ["postalCode", "Postal code"],
                    ["country", "Country"],
                  ].map(([name, label]) => (
                    <div
                      key={name}
                      className={name === "street" ? "sm:col-span-2" : ""}
                    >
                      <label className="mb-1 block text-sm font-medium text-gray-700">
                        {label}
                      </label>
                      <input
                        name={name}
                        value={addressForm[name]}
                        onChange={handleAddressChange}
                        required
                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 outline-none focus:border-gray-900"
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-gray-900 px-5 py-2.5 font-semibold text-white hover:bg-gray-700 disabled:opacity-60"
                  >
                    {saving
                      ? "Saving..."
                      : editingAddressId
                      ? "Update address"
                      : "Save address"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowAddressForm(false)}
                    className="rounded-lg border border-gray-300 px-5 py-2.5 font-semibold text-gray-700 hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {addresses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center">
                <MapPin className="mx-auto mb-3 text-gray-400" size={30} />
                <p className="font-medium text-gray-700">
                  No saved addresses yet
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Add an address to make checkout easier.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {addresses.map((address) => (
                  <div
                    key={address._id}
                    className="rounded-xl border border-gray-200 p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {address.fullName}
                        </h3>
                        <p className="mt-1 text-sm text-gray-600">
                          {address.phone}
                        </p>
                      </div>

                      <MapPin size={20} className="shrink-0 text-gray-400" />
                    </div>

                    <p className="mt-3 text-sm leading-6 text-gray-600">
                      {address.street}
                      <br />
                      {address.city}, {address.state} {address.postalCode}
                      <br />
                      {address.country}
                    </p>

                    <div className="mt-4 flex gap-3 border-t border-gray-100 pt-4">
                      <button
                        type="button"
                        onClick={() => openEditAddressForm(address)}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700 hover:text-gray-900"
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(address._id)}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600 hover:text-red-700"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={goToOverview}
              className="mt-6 text-sm font-medium text-gray-500 hover:text-gray-900"
            >
              Back to account
            </button>
          </section>
        )}
      </div>
    </div>
  );
};

export default Profile;
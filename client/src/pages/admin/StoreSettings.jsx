
import { useEffect, useState } from "react";
import {
  Store,
  Save,
  RefreshCw,
  Image as ImageIcon,
  MapPin,
  Phone,
  Mail,
  Truck,
  Megaphone,
  Settings,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import API from "../../services/api";

const initialSettings = {
  storeName: "",
  logo: "",
  description: "",
  contactEmail: "",
  contactPhone: "",
  address: {
    street: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  },
  currency: "INR",
  taxPercentage: 0,
  shippingCharge: 0,
  freeShippingThreshold: 999,
  announcement: "",
  isAnnouncementActive: false,
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";

const labelClass =
  "mb-2 block text-sm font-semibold text-gray-700";

function Section({ icon: Icon, title, description, children }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6 flex items-start gap-3">
        <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
          <Icon size={21} />
        </div>
        <div>
          <h2 className="font-bold text-gray-900">{title}</h2>
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        </div>
      </div>

      {children}
    </section>
  );
}

function StoreSettings() {
  const [settings, setSettings] = useState(initialSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/store-settings");

      if (response.data.success && response.data.settings) {
        setSettings({
          ...initialSettings,
          ...response.data.settings,
          address: {
            ...initialSettings.address,
            ...(response.data.settings.address || {}),
          },
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load store settings."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setSuccess("");
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;

    setSettings((prev) => ({
      ...prev,
      address: {
        ...prev.address,
        [name]: value,
      },
    }));

    setSuccess("");
  };

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        ...settings,
        taxPercentage: Number(settings.taxPercentage),
        shippingCharge: Number(settings.shippingCharge),
        freeShippingThreshold: Number(
          settings.freeShippingThreshold
        ),
      };

      const response = await API.put(
        "/store-settings",
        payload
      );

      if (response.data.success) {
        setSettings({
          ...initialSettings,
          ...response.data.settings,
          address: {
            ...initialSettings.address,
            ...(response.data.settings.address || {}),
          },
        });

        setSuccess("Store settings saved successfully!");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save store settings."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <RefreshCw
            className="mx-auto animate-spin text-indigo-600"
            size={32}
          />
          <p className="mt-3 text-sm text-gray-500">
            Loading store settings...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">
      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-indigo-600">
            <Settings size={16} />
            <span className="font-semibold">Store Management</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Store Settings
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your store information and shopping configuration.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchSettings}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* ALERTS */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={20} />
          {success}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* STORE IDENTITY */}
        <Section
          icon={Store}
          title="Store Identity"
          description="Manage your store's name, logo and description."
        >
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass}>Store Name</label>
              <input
                name="storeName"
                value={settings.storeName}
                onChange={handleChange}
                className={inputClass}
                placeholder="ShopSphere"
                required
              />
            </div>

            <div>
              <label className={labelClass}>Logo Image URL</label>
              <input
                name="logo"
                value={settings.logo}
                onChange={handleChange}
                className={inputClass}
                placeholder="https://example.com/logo.png"
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Store Description</label>
              <textarea
                name="description"
                value={settings.description}
                onChange={handleChange}
                rows={3}
                className={inputClass}
                placeholder="Describe your store..."
              />
            </div>

            {settings.logo && (
              <div className="md:col-span-2">
                <p className={labelClass}>Logo Preview</p>
                <div className="flex min-h-24 items-center rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4">
                  <img
                    src={settings.logo}
                    alt="Store logo"
                    className="max-h-20 max-w-48 object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </Section>

        {/* CONTACT DETAILS */}
        <Section
          icon={Phone}
          title="Contact Information"
          description="Provide the contact details customers can use."
        >
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass}>
                <Mail size={14} className="mr-2 inline" />
                Contact Email
              </label>
              <input
                type="email"
                name="contactEmail"
                value={settings.contactEmail}
                onChange={handleChange}
                className={inputClass}
                placeholder="support@example.com"
              />
            </div>

            <div>
              <label className={labelClass}>
                <Phone size={14} className="mr-2 inline" />
                Contact Phone
              </label>
              <input
                type="tel"
                name="contactPhone"
                value={settings.contactPhone}
                onChange={handleChange}
                className={inputClass}
                placeholder="9876543210"
              />
            </div>
          </div>
        </Section>

        {/* ADDRESS */}
        <Section
          icon={MapPin}
          title="Store Address"
          description="Set your business or registered store address."
        >
          <div className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className={labelClass}>Street Address</label>
              <input
                name="street"
                value={settings.address.street}
                onChange={handleAddressChange}
                className={inputClass}
                placeholder="Street, building, area"
              />
            </div>

            <div>
              <label className={labelClass}>City</label>
              <input
                name="city"
                value={settings.address.city}
                onChange={handleAddressChange}
                className={inputClass}
                placeholder="Mumbai"
              />
            </div>

            <div>
              <label className={labelClass}>State</label>
              <input
                name="state"
                value={settings.address.state}
                onChange={handleAddressChange}
                className={inputClass}
                placeholder="Maharashtra"
              />
            </div>

            <div>
              <label className={labelClass}>Postal Code</label>
              <input
                name="postalCode"
                value={settings.address.postalCode}
                onChange={handleAddressChange}
                className={inputClass}
                placeholder="400001"
              />
            </div>

            <div>
              <label className={labelClass}>Country</label>
              <input
                name="country"
                value={settings.address.country}
                onChange={handleAddressChange}
                className={inputClass}
                placeholder="India"
              />
            </div>
          </div>
        </Section>

        {/* TAX AND SHIPPING */}
        <Section
          icon={Truck}
          title="Tax & Shipping"
          description="Configure your store's tax and delivery charges."
        >
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass}>Currency</label>
              <select
                name="currency"
                value={settings.currency}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="INR">INR - Indian Rupee</option>
                <option value="USD">USD - US Dollar</option>
                <option value="EUR">EUR - Euro</option>
                <option value="GBP">GBP - British Pound</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Tax Percentage (%)</label>
              <input
                type="number"
                name="taxPercentage"
                min="0"
                max="100"
                step="0.01"
                value={settings.taxPercentage}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Shipping Charge (₹)
              </label>
              <input
                type="number"
                name="shippingCharge"
                min="0"
                value={settings.shippingCharge}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Free Shipping Above (₹)
              </label>
              <input
                type="number"
                name="freeShippingThreshold"
                min="0"
                value={settings.freeShippingThreshold}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
          </div>
        </Section>

        {/* ANNOUNCEMENT */}
        <Section
          icon={Megaphone}
          title="Store Announcement"
          description="Display a promotional message on your storefront."
        >
          <div className="space-y-5">
            <div>
              <label className={labelClass}>Announcement Message</label>
              <textarea
                name="announcement"
                value={settings.announcement}
                onChange={handleChange}
                rows={3}
                className={inputClass}
                placeholder="Welcome to ShopSphere! Enjoy shopping."
              />
            </div>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
              <div>
                <p className="text-sm font-semibold text-gray-800">
                  Activate Announcement
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Allow this message to appear on the storefront.
                </p>
              </div>

              <input
                type="checkbox"
                name="isAnnouncementActive"
                checked={settings.isAnnouncementActive}
                onChange={handleChange}
                className="h-5 w-5 accent-indigo-600"
              />
            </label>
          </div>
        </Section>

        {/* SAVE BUTTON */}
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <button
            type="button"
            onClick={fetchSettings}
            className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            Reset Changes
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <RefreshCw size={17} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={17} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default StoreSettings;

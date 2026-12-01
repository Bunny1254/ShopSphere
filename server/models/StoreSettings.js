
const mongoose = require("mongoose");

const storeSettingsSchema = new mongoose.Schema(
  {
    storeName: {
      type: String,
      default: "ShopSphere",
      trim: true,
    },

    logo: {
      type: String,
      default: "",
    },

    description: {
      type: String,
      default: "Your one-stop online shopping destination.",
      trim: true,
    },

    contactEmail: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },

    contactPhone: {
      type: String,
      default: "",
      trim: true,
    },

    address: {
      street: { type: String, default: "" },
      city: { type: String, default: "" },
      state: { type: String, default: "" },
      postalCode: { type: String, default: "" },
      country: { type: String, default: "India" },
    },

    currency: {
      type: String,
      default: "INR",
      uppercase: true,
    },

    taxPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    shippingCharge: {
      type: Number,
      default: 0,
      min: 0,
    },

    freeShippingThreshold: {
      type: Number,
      default: 999,
      min: 0,
    },

    announcement: {
      type: String,
      default: "",
      trim: true,
    },

    isAnnouncementActive: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "StoreSettings",
  storeSettingsSchema
);

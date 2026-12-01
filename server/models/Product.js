
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: 120
    },

    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true
    },

    sku: {
      type: String,
      required: [true, "SKU is required"],
      unique: true,
      trim: true,
      uppercase: true
    },

    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: 0
    },

    discountPrice: {
      type: Number,
      default: null,
      min: 0
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Product category is required"]
    },

    images: {
      type: [String],
      default: []
    },

    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    },

    isFeatured: {
      type: Boolean,
      default: false
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Product", productSchema);

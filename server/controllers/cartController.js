const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }

  return cart;
};

const getCart = async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user._id);

    await cart.populate({
      path: "items.product",
      select: "name price discountPrice images stock isActive",
    });

    // Remove products that were deleted or deactivated.
    cart.items = cart.items.filter(
      (item) => item.product && item.product.isActive
    );
    await cart.save();

    return res.json({ items: cart.items });
  } catch (error) {
    console.error("Get cart error:", error);
    return res.status(500).json({ message: "Unable to load cart." });
  }
};

const addCartItem = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    const parsedQuantity = Number(quantity);
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      return res.status(400).json({ message: "Quantity must be a positive integer." });
    }

    const product = await Product.findOne({
      _id: productId,
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({ message: "Product is unavailable." });
    }

    const cart = await getOrCreateCart(req.user._id);
    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId
    );

    const nextQuantity = (existingItem?.quantity || 0) + parsedQuantity;

    if (product.stock < nextQuantity) {
      return res.status(400).json({
        message: `Only ${product.stock} unit(s) of ${product.name} are available.`,
      });
    }

    if (existingItem) {
      existingItem.quantity = nextQuantity;
    } else {
      cart.items.push({ product: product._id, quantity: parsedQuantity });
    }

    await cart.save();
    await cart.populate({
      path: "items.product",
      select: "name price discountPrice images stock isActive",
    });

    return res.status(200).json({ message: "Cart updated.", items: cart.items });
  } catch (error) {
    console.error("Add cart item error:", error);
    return res.status(500).json({ message: "Unable to add item to cart." });
  }
};

const updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const quantity = Number(req.body.quantity);

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: "Quantity must be a positive integer." });
    }

    const product = await Product.findOne({
      _id: productId,
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({ message: "Product is unavailable." });
    }

    if (quantity > product.stock) {
      return res.status(400).json({
        message: `Only ${product.stock} unit(s) are available.`,
      });
    }

    const cart = await getOrCreateCart(req.user._id);
    const item = cart.items.find(
      (entry) => entry.product.toString() === productId
    );

    if (!item) {
      return res.status(404).json({ message: "Item is not in your cart." });
    }

    item.quantity = quantity;
    await cart.save();
    await cart.populate({
      path: "items.product",
      select: "name price discountPrice images stock isActive",
    });

    return res.json({ message: "Cart updated.", items: cart.items });
  } catch (error) {
    console.error("Update cart item error:", error);
    return res.status(500).json({ message: "Unable to update cart item." });
  }
};

const removeCartItem = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    const cart = await getOrCreateCart(req.user._id);
    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );

    await cart.save();
    await cart.populate({
      path: "items.product",
      select: "name price discountPrice images stock isActive",
    });

    return res.json({ message: "Item removed.", items: cart.items });
  } catch (error) {
    console.error("Remove cart item error:", error);
    return res.status(500).json({ message: "Unable to remove cart item." });
  }
};

module.exports = {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
};
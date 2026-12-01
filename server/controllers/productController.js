
const Product = require("../models/Product");
const Category = require("../models/Category");
const mongoose = require("mongoose");

// CREATE PRODUCT
const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      sku,
      price,
      discountPrice,
      category,
      images,
      stock,
      isFeatured
    } = req.body;

    // Validate required fields
    if (
      !name ||
      !description ||
      !sku ||
      price === undefined ||
      !category
    ) {
      return res.status(400).json({
        message: "Please provide all required product fields"
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(category)
    ) {
      return res.status(400).json({
        message: "Invalid category ID"
      });
    }

    // Check category
    const categoryExists = await Category.findOne({
      _id: category,
      isActive: true
    });

    if (!categoryExists) {
      return res.status(400).json({
        message: "Selected category does not exist or is inactive"
      });
    }

    // Check SKU
    const existingProduct = await Product.findOne({
      sku: sku.trim().toUpperCase()
    });

    if (existingProduct) {
      return res.status(409).json({
        message: "Product SKU already exists"
      });
    }

    // Validate discount
    if (
      discountPrice !== undefined &&
      discountPrice !== null &&
      (
        Number(discountPrice) < 0 ||
        Number(discountPrice) >= Number(price)
      )
    ) {
      return res.status(400).json({
        message: "Discount price must be less than the original price"
      });
    }

    const product = await Product.create({
      name,
      description,
      sku,
      price,
      discountPrice,
      category,
      images: Array.isArray(images) ? images : [],
      stock,
      isFeatured
    });

    const populatedProduct = await Product.findById(
      product._id
    ).populate("category", "name");

    return res.status(201).json({
      message: "Product created successfully",
      product: populatedProduct
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Product SKU already exists"
      });
    }

    console.error("Create product error:", error);

    return res.status(500).json({
      message: "Unable to create product"
    });
  }
};

// GET ALL PRODUCTS
const getProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      featured,
      page = 1,
      limit = 12,
      sort = "newest"
    } = req.query;

    const filter = {
      isActive: true
    };

    // Search by product name or description
    if (search) {
      filter.$or = [
        {
          name: {
            $regex: search,
            $options: "i"
          }
        },
        {
          description: {
            $regex: search,
            $options: "i"
          }
        }
      ];
    }

    // Filter by category
    if (category) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        return res.status(400).json({
          message: "Invalid category ID"
        });
      }

      filter.category = category;
    }

    // Filter by price
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};

      if (minPrice !== undefined) {
        filter.price.$gte = Number(minPrice);
      }

      if (maxPrice !== undefined) {
        filter.price.$lte = Number(maxPrice);
      }

      if (
        Object.values(filter.price).some(
          (value) => !Number.isFinite(value) || value < 0
        )
      ) {
        return res.status(400).json({
          message: "Invalid price filter"
        });
      }
    }

    // Filter featured products
    if (featured === "true") {
      filter.isFeatured = true;
    }

    // Sorting
    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      priceLow: { price: 1 },
      priceHigh: { price: -1 },
      nameAZ: { name: 1 },
      nameZA: { name: -1 }
    };

    const sortOrder =
      sortOptions[sort] || sortOptions.newest;

    // Pagination validation
    const pageNumber = Math.max(1, Number(page));
    const limitNumber = Math.min(
      50,
      Math.max(1, Number(limit))
    );

    if (
      !Number.isInteger(pageNumber) ||
      !Number.isInteger(limitNumber)
    ) {
      return res.status(400).json({
        message: "Invalid pagination values"
      });
    }

    const skip = (pageNumber - 1) * limitNumber;

    const [products, totalProducts] = await Promise.all([
      Product.find(filter)
        .populate("category", "name")
        .sort(sortOrder)
        .skip(skip)
        .limit(limitNumber),

      Product.countDocuments(filter)
    ]);

    return res.status(200).json({
      products,
      pagination: {
        totalProducts,
        currentPage: pageNumber,
        totalPages: Math.ceil(
          totalProducts / limitNumber
        ),
        limit: limitNumber
      }
    });

  } catch (error) {
    console.error("Get products error:", error);

    return res.status(500).json({
      message: "Unable to fetch products"
    });
  }
};

// GET SINGLE PRODUCT
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid product ID"
      });
    }

    const product = await Product.findOne({
      _id: id,
      isActive: true
    }).populate("category", "name");

    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    return res.status(200).json({
      product
    });

  } catch (error) {
    console.error("Get product error:", error);

    return res.status(500).json({
      message: "Unable to fetch product"
    });
  }
};

// UPDATE PRODUCT
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid product ID"
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    const {
      name,
      description,
      sku,
      price,
      discountPrice,
      category,
      images,
      stock,
      isFeatured,
      isActive
    } = req.body;

    // Validate category if changed
    if (category !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        return res.status(400).json({
          message: "Invalid category ID"
        });
      }

      const categoryExists = await Category.findOne({
        _id: category,
        isActive: true
      });

      if (!categoryExists) {
        return res.status(400).json({
          message: "Selected category does not exist or is inactive"
        });
      }

      product.category = category;
    }

    // Validate SKU uniqueness
    if (sku !== undefined) {
      const normalizedSKU = sku.trim().toUpperCase();

      const duplicateSKU = await Product.findOne({
        sku: normalizedSKU,
        _id: { $ne: id }
      });

      if (duplicateSKU) {
        return res.status(409).json({
          message: "Product SKU already exists"
        });
      }

      product.sku = normalizedSKU;
    }

    if (name !== undefined) product.name = name;
    if (description !== undefined) {
      product.description = description;
    }

    if (price !== undefined) product.price = price;

    if (discountPrice !== undefined) {
      product.discountPrice =
        discountPrice === "" ? null : discountPrice;
    }

    if (images !== undefined) {
      if (!Array.isArray(images)) {
        return res.status(400).json({
          message: "Images must be an array"
        });
      }

      product.images = images;
    }

    if (stock !== undefined) product.stock = stock;

    if (isFeatured !== undefined) {
      product.isFeatured = isFeatured;
    }

    if (isActive !== undefined) {
      product.isActive = isActive;
    }

    const finalPrice =
      price !== undefined ? Number(price) : product.price;

    const finalDiscount =
      product.discountPrice === null
        ? null
        : Number(product.discountPrice);

    if (
      finalDiscount !== null &&
      (
        !Number.isFinite(finalDiscount) ||
        finalDiscount < 0 ||
        finalDiscount >= finalPrice
      )
    ) {
      return res.status(400).json({
        message: "Discount price must be less than the original price"
      });
    }

    await product.save();

    const updatedProduct = await Product.findById(
      product._id
    ).populate("category", "name");

    return res.status(200).json({
      message: "Product updated successfully",
      product: updatedProduct
    });

  } catch (error) {
    console.error("Update product error:", error);

    return res.status(500).json({
      message: "Unable to update product"
    });
  }
};

// DELETE PRODUCT
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid product ID"
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    await product.deleteOne();

    return res.status(200).json({
      message: "Product deleted successfully"
    });

  } catch (error) {
    console.error("Delete product error:", error);

    return res.status(500).json({
      message: "Unable to delete product"
    });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct
};

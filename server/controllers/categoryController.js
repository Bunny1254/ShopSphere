
const Category = require("../models/Category");

// CREATE CATEGORY
const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Category name is required"
      });
    }

    const existingCategory = await Category.findOne({
      name: name.trim()
    });

    if (existingCategory) {
      return res.status(409).json({
        message: "Category already exists"
      });
    }

    const category = await Category.create({
      name: name.trim(),
      description
    });

    return res.status(201).json({
      message: "Category created successfully",
      category
    });

  } catch (error) {
    console.error("Create category error:", error);

    return res.status(500).json({
      message: "Unable to create category"
    });
  }
};

// GET ALL CATEGORIES
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({
      createdAt: -1
    });

    return res.status(200).json({
      count: categories.length,
      categories
    });

  } catch (error) {
    console.error("Get categories error:", error);

    return res.status(500).json({
      message: "Unable to fetch categories"
    });
  }
};

// GET SINGLE CATEGORY
const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        message: "Category not found"
      });
    }

    return res.status(200).json({
      category
    });

  } catch (error) {
    return res.status(400).json({
      message: "Invalid category ID"
    });
  }
};

// UPDATE CATEGORY
const updateCategory = async (req, res) => {
  try {
    const { name, description, isActive } = req.body;

    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        message: "Category not found"
      });
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          message: "Category name cannot be empty"
        });
      }

      const duplicate = await Category.findOne({
        name: name.trim(),
        _id: { $ne: category._id }
      });

      if (duplicate) {
        return res.status(409).json({
          message: "Another category already uses this name"
        });
      }

      category.name = name.trim();
    }

    if (description !== undefined) {
      category.description = description;
    }

    if (isActive !== undefined) {
      category.isActive = isActive;
    }

    await category.save();

    return res.status(200).json({
      message: "Category updated successfully",
      category
    });

  } catch (error) {
    console.error("Update category error:", error);

    return res.status(500).json({
      message: "Unable to update category"
    });
  }
};

// DELETE CATEGORY
const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        message: "Category not found"
      });
    }

    await category.deleteOne();

    return res.status(200).json({
      message: "Category deleted successfully"
    });

  } catch (error) {
    console.error("Delete category error:", error);

    return res.status(500).json({
      message: "Unable to delete category"
    });
  }
};

module.exports = {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory
};

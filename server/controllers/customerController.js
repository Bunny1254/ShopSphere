
const User = require("../models/User");
const Order = require("../models/Order");

// @desc    Get all customers
// @route   GET /api/customers
// @access  Admin
const getCustomers = async (req, res) => {
  try {
    const {
      search = "",
      page = 1,
      limit = 10
    } = req.query;

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const perPage = Math.min(
      100,
      Math.max(1, parseInt(limit, 10) || 10)
    );

    const searchFilter = {
      role: "customer"
    };

    if (search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const regex = new RegExp(escapedSearch, "i");

      searchFilter.$or = [
        { name: regex },
        { email: regex },
        { phone: regex }
      ];
    }

    const totalCustomers = await User.countDocuments(searchFilter);

    const customers = await User.find(searchFilter)
      .select("-passwordHash")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * perPage)
      .limit(perPage)
      .lean();

    const customerIds = customers.map((customer) => customer._id);

    const orderStats = await Order.aggregate([
      {
        $match: {
          user: { $in: customerIds }
        }
      },
      {
        $group: {
          _id: "$user",
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: "$totalPrice" }
        }
      }
    ]);

    const statsMap = new Map(
      orderStats.map((stat) => [
        stat._id.toString(),
        {
          totalOrders: stat.totalOrders,
          totalSpent: stat.totalSpent
        }
      ])
    );

    const customersWithStats = customers.map((customer) => {
      const stats = statsMap.get(customer._id.toString()) || {
        totalOrders: 0,
        totalSpent: 0
      };

      return {
        ...customer,
        totalOrders: stats.totalOrders,
        totalSpent: stats.totalSpent
      };
    });

    res.status(200).json({
      success: true,
      customers: customersWithStats,
      pagination: {
        currentPage,
        totalPages: Math.ceil(totalCustomers / perPage),
        totalCustomers,
        limit: perPage
      }
    });
  } catch (error) {
    console.error("Get customers error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch customers"
    });
  }
};

// @desc    Get a single customer's details and orders
// @route   GET /api/customers/:id
// @access  Admin
const getCustomerById = async (req, res) => {
  try {
    const customer = await User.findOne({
      _id: req.params.id,
      role: "customer"
    })
      .select("-passwordHash")
      .lean();

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    const orders = await Order.find({
      user: customer._id
    })
      .sort({ createdAt: -1 })
      .lean();

    const totalSpent = orders.reduce(
      (total, order) => total + order.totalPrice,
      0
    );

    res.status(200).json({
      success: true,
      customer: {
        ...customer,
        totalOrders: orders.length,
        totalSpent
      },
      orders
    });
  } catch (error) {
    console.error("Get customer details error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID"
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to fetch customer details"
    });
  }
};

module.exports = {
  getCustomers,
  getCustomerById
};

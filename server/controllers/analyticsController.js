
const Order = require("../models/Order");
const User = require("../models/User");
const Product = require("../models/Product");

// GET ADMIN DASHBOARD ANALYTICS
const getDashboardAnalytics = async (req, res) => {
  try {
    // Revenue includes captured payments and delivered COD orders.
    const revenueMatch = {
      $or: [
        { paymentStatus: "Paid" },
        {
          paymentMethod: "COD",
          orderStatus: "Delivered",
        },
      ],
    };

    // 1. BASIC COUNTS
    const [
      totalOrders,
      totalCustomers,
      totalProducts,
      pendingOrders,
      deliveredOrders,
      revenueResult,
    ] = await Promise.all([
      Order.countDocuments(),

      User.countDocuments({ role: "customer" }),

      Product.countDocuments(),

      Order.countDocuments({
        orderStatus: {
          $in: ["Payment Pending", "Processing"],
        },
      }),

      Order.countDocuments({
        orderStatus: "Delivered",
      }),

      Order.aggregate([
        { $match: revenueMatch },
        {
          $group: {
            _id: null,
            total: { $sum: "$totalPrice" },
          },
        },
      ]),
    ]);

    const totalRevenue = revenueResult[0]?.total || 0;

    // 2. MONTHLY REVENUE — LAST 6 MONTHS
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);

    const monthlyRevenue = await Order.aggregate([
      {
        $match: {
          ...revenueMatch,
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          revenue: { $sum: "$totalPrice" },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
    ]);

    // 3. ORDER STATUS BREAKDOWN
    const orderStatusBreakdown = await Order.aggregate([
      {
        $group: {
          _id: "$orderStatus",
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);

    // 4. RECENT ORDERS
    const recentOrders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(5)
      .select(
        "user orderItems totalPrice paymentMethod paymentStatus orderStatus createdAt"
      );

    // 5. BEST-SELLING PRODUCTS
    const bestSellingProducts = await Order.aggregate([
      {
        $match: {
          orderStatus: { $ne: "Cancelled" },
          $or: [
            { paymentStatus: "Paid" },
            {
              paymentMethod: "COD",
              orderStatus: "Delivered",
            },
          ],
        },
      },
      {
        $unwind: "$orderItems",
      },
      {
        $group: {
          _id: "$orderItems.product",
          name: { $first: "$orderItems.name" },
          image: { $first: "$orderItems.image" },
          totalSold: {
            $sum: "$orderItems.quantity",
          },
          totalSales: {
            $sum: {
              $multiply: [
                "$orderItems.price",
                "$orderItems.quantity",
              ],
            },
          },
        },
      },
      {
        $sort: { totalSold: -1 },
      },
      {
        $limit: 5,
      },
    ]);

    // 6. LOW-STOCK PRODUCTS
    const lowStockProducts = await Product.find({
      isActive: true,
      stock: { $lte: 5 },
    })
      .select("name sku stock images")
      .sort({ stock: 1 })
      .limit(10);

    // SEND ANALYTICS RESPONSE
    return res.status(200).json({
      success: true,
      analytics: {
        totalOrders,
        totalCustomers,
        totalProducts,
        totalRevenue,
        pendingOrders,
        deliveredOrders,
        monthlyRevenue,
        orderStatusBreakdown,
        recentOrders,
        bestSellingProducts,
        lowStockProducts,
      },
    });
  } catch (error) {
    console.error("Dashboard analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard analytics.",
    });
  }
};

module.exports = {
  getDashboardAnalytics,
};

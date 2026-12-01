
const express = require("express");
const router = express.Router();

const {
  getDashboardAnalytics,
} = require("../controllers/analyticsController");

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

// Admin-only dashboard analytics
router.get("/", protect, admin, getDashboardAnalytics);

module.exports = router;

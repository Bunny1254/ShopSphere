
const express = require("express");
const router = express.Router();

const {
  getCustomers,
  getCustomerById
} = require("../controllers/customerController");

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

// All customer management routes are admin-only
router.get("/", protect, admin, getCustomers);
router.get("/:id", protect, admin, getCustomerById);

module.exports = router;

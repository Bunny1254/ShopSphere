
const express = require("express");
const router = express.Router();

const {
  getStoreSettings,
  updateStoreSettings,
} = require("../controllers/storeSettingsController");

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

// PUBLIC: Get store settings for the storefront
router.get("/", getStoreSettings);

// ADMIN ONLY: Update store settings
router.put("/", protect, admin, updateStoreSettings);

module.exports = router;

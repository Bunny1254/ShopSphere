const express = require("express");
const router = express.Router();

const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  verifyPayment,
  cancelMyOrder,
} = require("../controllers/orderController");

const { recordPaymentFailure } = require("../controllers/paymentController");
const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

router.post("/", protect, createOrder);
router.post("/verify-payment", protect, verifyPayment);
router.post("/payment-failure", protect, recordPaymentFailure);

router.get("/myorders", protect, getMyOrders);
router.put("/:id/cancel", protect, cancelMyOrder);

router.get("/", protect, admin, getAllOrders);
router.get("/:id", protect, getOrderById);
router.put("/:id/status", protect, admin, updateOrderStatus);

module.exports = router;
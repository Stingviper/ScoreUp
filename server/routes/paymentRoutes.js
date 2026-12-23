
const express = require("express");

const {
  getPayments,
  addPayment,
  updatePayment,
  deletePayment
} = require("../controllers/paymentController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, getPayments);
router.post("/", protect, addPayment);
router.put("/:id", protect, updatePayment);
router.delete("/:id", protect, deletePayment);

module.exports = router;

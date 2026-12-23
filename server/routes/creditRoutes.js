const express = require("express");

const {
  getCreditDetails,
  updateCreditDetails,
  changeAccount
} = require("../controllers/creditController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, getCreditDetails);
router.put("/", protect, updateCreditDetails);
router.post("/accounts", protect, changeAccount);
router.put("/accounts/:id", protect, changeAccount);
router.delete("/accounts/:id", protect, changeAccount);

module.exports = router;
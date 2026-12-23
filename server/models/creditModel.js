const mongoose = require("mongoose");

const scoreHistorySchema = new mongoose.Schema(
  {
    score: {
      type: Number,
      required: true,
      min: 300,
      max: 900
    },
    recordedAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const accountSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  type: { type: String, enum: ["Credit card", "Loan"], required: true },
  limit: { type: Number, min: 0, default: 0 },
  outstanding: { type: Number, min: 0, required: true }
});

const creditSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },
    creditScore: {
      type: Number,
      min: 300,
      max: 900,
      default: null
    },
    targetScore: {
      type: Number,
      min: 300,
      max: 900,
      default: null
    },
    totalLimit: {
      type: Number,
      min: 0,
      default: 0
    },
    outstandingBalance: {
      type: Number,
      min: 0,
      default: 0
    },
    accounts: {
      type: [accountSchema],
      default: []
    },
    scoreHistory: {
      type: [scoreHistorySchema],
      default: []
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Credit", creditSchema);
const Credit = require("../models/creditModel");

// When cards are listed, the overall totals come from them (loans are excluded)
const applyCardTotals = (credit, force = false) => {
  const cards = credit.accounts.filter((item) => item.type === "Credit card");
  if (!cards.length && !force) return;

  credit.totalLimit = cards.reduce((sum, item) => sum + item.limit, 0);
  credit.outstandingBalance = cards.reduce((sum, item) => sum + item.outstanding, 0);
};

// Handles add (POST), edit (PUT) and delete (DELETE)
const changeAccount = async (req, res) => {
  try {
    const credit =
      (await Credit.findOne({ user: req.userId })) ||
      new Credit({ user: req.userId });
    const account = req.params.id ? credit.accounts.id(req.params.id) : null;

    if (req.params.id && !account) {
      return res.status(404).json({ success: false, message: "Account not found" });
    }

    const hadCard = credit.accounts.some((item) => item.type === "Credit card");

    if (req.method === "DELETE") {
      account.deleteOne();
    } else {
      const { name, type, limit, outstanding } = req.body;
      const isCard = type === "Credit card";

      if (
        !name?.trim() ||
        !["Credit card", "Loan"].includes(type) ||
        !Number.isFinite(Number(outstanding)) ||
        Number(outstanding) < 0 ||
        (isCard && !(Number(limit) > 0))
      ) {
        return res.status(400).json({ success: false, message: "Please enter valid account details" });
      }

      const values = {
        name: name.trim(),
        type,
        limit: isCard ? Number(limit) : 0,
        outstanding: Number(outstanding)
      };

      if (account) account.set(values);
      else credit.accounts.push(values);
    }

    applyCardTotals(credit, hadCard);
    await credit.save();

    res.status(200).json({ success: true, credit });
  } catch (error) {
    res.status(500).json({ success: false, message: "Unable to save the account" });
  }
};

const getCreditDetails = async (req, res) => {
  try {
    const credit = await Credit.findOne({ user: req.userId });

    res.status(200).json({
      success: true,
      credit: credit || null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch credit details"
    });
  }
};

const updateCreditDetails = async (req, res) => {
  try {
    const { creditScore, targetScore, totalLimit, outstandingBalance } =
      req.body;

    if (
      creditScore !== undefined &&
      creditScore !== null &&
      creditScore !== "" &&
      (!Number.isFinite(Number(creditScore)) ||
        Number(creditScore) < 300 ||
        Number(creditScore) > 900)
    ) {
      return res.status(400).json({
        success: false,
        message: "Credit score must be between 300 and 900"
      });
    }

    if (
      targetScore !== undefined &&
      targetScore !== null &&
      targetScore !== "" &&
      (!Number.isFinite(Number(targetScore)) ||
        Number(targetScore) < 300 ||
        Number(targetScore) > 900)
    ) {
      return res.status(400).json({
        success: false,
        message: "Target score must be between 300 and 900"
      });
    }

    if (
      !Number.isFinite(Number(totalLimit)) ||
      Number(totalLimit) < 0 ||
      !Number.isFinite(Number(outstandingBalance)) ||
      Number(outstandingBalance) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid credit amounts"
      });
    }

    let credit = await Credit.findOne({ user: req.userId });

    if (!credit) {
      credit = new Credit({
        user: req.userId,
        totalLimit,
        outstandingBalance
      });
    }

    credit.totalLimit = Number(totalLimit);
    credit.outstandingBalance = Number(outstandingBalance);

    if (creditScore === "" || creditScore === null) {
      credit.creditScore = null;
    } else if (creditScore !== undefined) {
      const newScore = Number(creditScore);

      credit.creditScore = newScore;

      const lastEntry = credit.scoreHistory[credit.scoreHistory.length - 1];

      // Only record a new entry when the score has changed
      if (!lastEntry || lastEntry.score !== newScore) {
        credit.scoreHistory.push({
          score: newScore,
          recordedAt: new Date()
        });
      }
    }

    if (targetScore !== undefined) {
      credit.targetScore =
        targetScore === "" || targetScore === null ? null : Number(targetScore);
    }

    applyCardTotals(credit);
    await credit.save();

    res.status(200).json({
      success: true,
      message: "Credit details updated successfully",
      credit
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update credit details"
    });
  }
};

module.exports = {
  getCreditDetails,
  updateCreditDetails,
  changeAccount
};
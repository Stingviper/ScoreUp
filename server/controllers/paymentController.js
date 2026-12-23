const Payment = require("../models/paymentModel");

const getPayments = async (req, res) => {
  try {
    const payments = await Payment.find({
      user: req.userId
    }).sort({ dueDate: 1 });

    res.status(200).json({
      success: true,
      payments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch payments"
    });
  }
};

const addPayment = async (req, res) => {
  try {
    const { title, amount, dueDate, cardId } = req.body;

    if (
      !title?.trim() ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0 ||
      !dueDate ||
      Number.isNaN(new Date(dueDate).getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid payment details"
      });
    }

    const payment = await Payment.create({
      user: req.userId,
      title: title.trim(),
      amount: Number(amount),
      dueDate,
      cardId: cardId || "",
      status: "Pending"
    });

    res.status(201).json({
      success: true,
      message: "Payment added successfully",
      payment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to add payment"
    });
  }
};

const updatePayment = async (req, res) => {
  try {
    const { status, title, amount, dueDate, cardId } = req.body;
    const editing = status === undefined;

    if (editing) {
      if (
        !title?.trim() ||
        !Number.isFinite(Number(amount)) ||
        Number(amount) <= 0 ||
        !dueDate ||
        Number.isNaN(new Date(dueDate).getTime())
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter valid payment details"
        });
      }
    } else if (!["Pending", "Paid"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status"
      });
    }

    const payment = await Payment.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found"
      });
    }

    if (editing) {
      payment.set({ title: title.trim(), amount: Number(amount), dueDate, cardId: cardId || "" });
      await payment.save();
    } else if (payment.status !== status) {
      payment.status = status;
      payment.paidAt = status === "Paid" ? new Date() : null;
      await payment.save();
    }

    res.status(200).json({
      success: true,
      message: "Payment updated",
      payment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update payment"
    });
  }
};

const deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findOneAndDelete({
      _id: req.params.id,
      user: req.userId
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Payment deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to delete payment"
    });
  }
};

module.exports = {
  getPayments,
  addPayment,
  updatePayment,
  deletePayment
};
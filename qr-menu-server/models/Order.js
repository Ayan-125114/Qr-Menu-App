const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    tableNo: {
      type: String,
      default: "Takeaway",
      trim: true,
    },
    items: [
      {
        name: { type: String, required: true, trim: true },
        price: { type: Number, required: true, min: 0 },
        qty: { type: Number, required: true, min: 1 },
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    customerNote: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: ["NEW", "PREPARING", "SERVED"],
      default: "NEW",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);

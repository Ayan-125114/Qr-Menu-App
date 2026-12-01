const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    tableNo: {
      type: String,
      default: "Takeaway",
    },
    items: [
      {
        name: { type: String, required: true },
        price: { type: Number, required: true },
        qty: { type: Number, required: true },
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
    },
    customerNote: {
      type: String,
      default: "",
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
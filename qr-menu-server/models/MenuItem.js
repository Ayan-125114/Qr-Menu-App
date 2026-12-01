const mongoose = require("mongoose");

const menuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, default: "Mains" },
    price: { type: Number, required: true },
    isVeg: { type: Boolean, default: true },
    inStock: { type: Boolean, default: true },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MenuItem", menuItemSchema);
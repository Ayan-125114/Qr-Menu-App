const express = require("express");
const Order = require("../models/Order");

const router = express.Router();
const VALID_STATUSES = ["NEW", "PREPARING", "SERVED"];

// POST /api/orders - Place a new customer order (shown on Owner Dashboard)
router.post("/", async (req, res) => {
  try {
    const { tableNo, items, customerNote } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Order must contain at least one item" });
    }

    const sanitizedItems = items.map((item) => ({
      name: String(item.name || "").trim(),
      price: Number(item.price),
      qty: Number(item.qty),
    }));

    const hasInvalidItem = sanitizedItems.some(
      (item) =>
        !item.name ||
        Number.isNaN(item.price) ||
        item.price < 0 ||
        Number.isNaN(item.qty) ||
        item.qty < 1
    );

    if (hasInvalidItem) {
      return res.status(400).json({ error: "Order contains invalid item data" });
    }

    const totalAmount = sanitizedItems.reduce(
      (sum, item) => sum + item.price * item.qty,
      0
    );

    const order = await Order.create({
      tableNo: tableNo && String(tableNo).trim() ? String(tableNo).trim() : "Takeaway",
      items: sanitizedItems,
      totalAmount,
      customerNote: customerNote ? String(customerNote).trim() : "",
    });

    res.status(201).json(order);
  } catch (err) {
    console.error("Error placing order:", err.message);
    res.status(500).json({ error: "Failed to place order" });
  }
});

// GET /api/orders - Fetch recent orders for the Owner Dashboard
router.get("/", async (_req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(50);
    res.json(orders);
  } catch (err) {
    console.error("Error fetching orders:", err.message);
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

// PATCH /api/orders/:id/status - Update order status (NEW -> PREPARING -> SERVED)
router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Invalid order status" });
    }

    const updated = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json(updated);
  } catch (err) {
    console.error("Error updating order status:", err.message);
    res.status(500).json({ error: "Failed to update order status" });
  }
});

module.exports = router;

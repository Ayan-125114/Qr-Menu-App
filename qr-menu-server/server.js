require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const Order = require("./models/Order");
const MenuItem = require("./models/MenuItem");


const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB Atlas
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// 1. Place a new order (Customer -> Kitchen)
app.post("/api/orders", async (req, res) => {
  try {
    const { tableNo, items, totalAmount, customerNote } = req.body;
    if (!items || items.length === 0) {
      return res.status(400).json({ error: "Order must contain at least one item" });
    }

    const order = await Order.create({
      tableNo: tableNo || "Takeaway",
      items,
      totalAmount,
      customerNote,
    });

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: "Failed to place order" });
  }
});

// 2. Fetch orders for the Kitchen Dashboard (newest first)
app.get("/api/orders", async (req, res) => {
  try {
    // Fetch last 50 orders so the kitchen screen stays fast
    const orders = await Order.find().sort({ createdAt: -1 }).limit(50);
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

// 3. Update order status (NEW -> PREPARING -> SERVED)
app.patch("/api/orders/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Order not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Failed to update status" });
  }
});

// --- MENU MANAGEMENT ROUTES ---

// 1. Get all menu items
app.get("/api/menu", async (req, res) => {
  try {
    const items = await MenuItem.find().sort({ category: 1, createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch menu" });
  }
});

// 2. Add a new dish
app.post("/api/menu", async (req, res) => {
  try {
    const { name, category, price, isVeg, description } = req.body;
    if (!name || price === undefined) {
      return res.status(400).json({ error: "Name and price are required" });
    }
    const item = await MenuItem.create({
      name,
      category: category || "Mains",
      price: Number(price),
      isVeg: isVeg !== undefined ? isVeg : true,
      description: description || "",
    });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: "Failed to add menu item" });
  }
});

// 3. Update price, stock status, or details
app.patch("/api/menu/:id", async (req, res) => {
  try {
    const updated = await MenuItem.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Item not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Failed to update menu item" });
  }
});

// 4. Delete a dish
app.delete("/api/menu/:id", async (req, res) => {
  try {
    const deleted = await MenuItem.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Item not found" });
    res.json({ message: "Item deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete menu item" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
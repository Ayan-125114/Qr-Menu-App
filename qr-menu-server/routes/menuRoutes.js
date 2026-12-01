const express = require("express");
const MenuItem = require("../models/MenuItem");
const SAMPLE_MENU = require("../data/sampleMenu");

const router = express.Router();

// GET /api/menu - Fetch all menu items sorted by category and newest first
router.get("/", async (_req, res) => {
  try {
    const items = await MenuItem.find().sort({ category: 1, createdAt: -1 });
    res.json(items);
  } catch (err) {
    console.error("Error fetching menu:", err.message);
    res.status(500).json({ error: "Failed to fetch menu" });
  }
});

// POST /api/menu/seed - Populate sample dishes when menu is empty
router.post("/seed", async (_req, res) => {
  try {
    const existingCount = await MenuItem.countDocuments();
    if (existingCount > 0) {
      return res
        .status(400)
        .json({ error: "Menu already has items. Delete them first to re-seed." });
    }

    const created = await MenuItem.insertMany(SAMPLE_MENU);
    res.status(201).json(created);
  } catch (err) {
    console.error("Error seeding menu:", err.message);
    res.status(500).json({ error: "Failed to seed sample menu" });
  }
});

// POST /api/menu - Add a new dish
router.post("/", async (req, res) => {
  try {
    const { name, category, price, isVeg, inStock, description } = req.body;
    const numericPrice = Number(price);

    if (!name || !name.trim() || price === undefined || Number.isNaN(numericPrice) || numericPrice < 0) {
      return res.status(400).json({ error: "Valid dish name and price are required" });
    }

    const item = await MenuItem.create({
      name: name.trim(),
      category: category?.trim() || "Mains",
      price: numericPrice,
      isVeg: isVeg !== undefined ? Boolean(isVeg) : true,
      inStock: inStock !== undefined ? Boolean(inStock) : true,
      description: description?.trim() || "",
    });

    res.status(201).json(item);
  } catch (err) {
    console.error("Error adding menu item:", err.message);
    res.status(500).json({ error: "Failed to add menu item" });
  }
});

// PATCH /api/menu/:id - Update dish details, price, or stock status
router.patch("/:id", async (req, res) => {
  try {
    const allowedFields = ["name", "category", "price", "isVeg", "inStock", "description"];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.name !== undefined) {
      updates.name = String(updates.name).trim();
      if (!updates.name) {
        return res.status(400).json({ error: "Dish name cannot be empty" });
      }
    }

    if (updates.price !== undefined) {
      const numericPrice = Number(updates.price);
      if (Number.isNaN(numericPrice) || numericPrice < 0) {
        return res.status(400).json({ error: "Price must be a valid positive number" });
      }
      updates.price = numericPrice;
    }

    const updated = await MenuItem.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ error: "Dish not found" });
    }

    res.json(updated);
  } catch (err) {
    console.error("Error updating menu item:", err.message);
    res.status(500).json({ error: "Failed to update menu item" });
  }
});

// DELETE /api/menu/:id - Delete a dish permanently
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await MenuItem.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Dish not found" });
    }
    res.json({ message: "Dish deleted", id: deleted._id });
  } catch (err) {
    console.error("Error deleting menu item:", err.message);
    res.status(500).json({ error: "Failed to delete menu item" });
  }
});

module.exports = router;

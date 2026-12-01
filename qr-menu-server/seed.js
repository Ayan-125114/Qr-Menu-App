require("dotenv").config();
const mongoose = require("mongoose");
const MenuItem = require("./models/MenuItem");
const Order = require("./models/Order");
const SAMPLE_MENU = require("./data/sampleMenu");

async function resetAndSeed() {
  if (!process.env.MONGO_URI) {
    console.error("Missing MONGO_URI in .env");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  const deletedMenu = await MenuItem.deleteMany({});
  const deletedOrders = await Order.deleteMany({});
  console.log(
    `Deleted previous data: ${deletedMenu.deletedCount} menu items, ${deletedOrders.deletedCount} orders`
  );

  const inserted = await MenuItem.insertMany(SAMPLE_MENU);
  console.log(`Inserted ${inserted.length} sample menu items`);

  await mongoose.disconnect();
}

resetAndSeed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});

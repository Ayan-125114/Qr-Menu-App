export const RESTAURANT_CONFIG = {
  name: "Spice & Brew Cafe",
  tagline: "Freshly Prepared • Order Directly to Kitchen",
  whatsappNumber: "918357806673", // Country code + 10-digit number (no '+' or spaces)
  currency: "₹",
};

export const CATEGORIES = ["All", "Starters", "Mains", "Beverages", "Desserts"];

export const INITIAL_MENU = [
  {
    id: 1,
    name: "Paneer Tikka",
    category: "Starters",
    price: 220,
    isVeg: true,
    inStock: true,
    description: "Char-grilled cottage cheese cubes with mint chutney.",
  },
  {
    id: 2,
    name: "Crispy Chilli Potato",
    category: "Starters",
    price: 160,
    isVeg: true,
    inStock: true,
    description: "Wok-tossed crispy fries in sweet & spicy glaze.",
  },
  {
    id: 3,
    name: "Chicken Tikka Masala",
    category: "Mains",
    price: 310,
    isVeg: false,
    inStock: true,
    description: "Tender tandoori chicken simmered in rich tomato gravy.",
  },
  {
    id: 4,
    name: "Butter Naan",
    category: "Mains",
    price: 45,
    isVeg: true,
    inStock: true,
    description: "Soft tandoor-baked flatbread brushed with butter.",
  },
  {
    id: 5,
    name: "Cold Coffee with Ice Cream",
    category: "Beverages",
    price: 130,
    isVeg: true,
    inStock: true,
    description: "Thick blended espresso topped with vanilla scoop.",
  },
  {
    id: 6,
    name: "Sizzling Brownie",
    category: "Desserts",
    price: 180,
    isVeg: true,
    inStock: true,
    description: "Warm walnut brownie drizzled with hot chocolate sauce.",
  },
];
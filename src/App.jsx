import { useState, useMemo, useEffect } from "react";
import {
  Search,
  ShoppingBag,
  Plus,
  Minus,
  X,
  Send,
  UtensilsCrossed,
  Settings,
  CheckCircle,
} from "lucide-react";
import {
  RESTAURANT_CONFIG,
  CATEGORIES,
  INITIAL_MENU,
} from "./data/menuData";
import { generateWhatsAppOrderUrl } from "./utils/whatsapp";
import KitchenDashboard from "./components/KitchenDashboard";



const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function App() {
  const params = new URLSearchParams(window.location.search);

  // Route to Kitchen Dashboard when ?view=kitchen is in the URL
  if (params.get("view") === "kitchen") {
    return <KitchenDashboard />;
  }

  const [menu, setMenu] = useState(INITIAL_MENU);

useEffect(() => {
  fetch(`${API_URL}/api/menu`)
    .then((res) => res.json())
    .then((data) => {
      if (Array.isArray(data) && data.length > 0) {
        // Normalize _id to id so existing cart logic works cleanly
        setMenu(data.map((item) => ({ ...item, id: item._id })));
      }
    })
    .catch((err) => console.error("Using fallback menu:", err));
}, []);

  return <CustomerMenu params={params} />;
}

function CustomerMenu({ params }) {
  const initialTable = params.get("table") || "";
  const isAdminUrl = params.get("admin") === "true";

  const [tableNo, setTableNo] = useState(initialTable);
  const [menu, setMenu] = useState(() => {
    const saved = localStorage.getItem("qr_menu_items");
    return saved ? JSON.parse(saved) : INITIAL_MENU;
  });

  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [vegOnly, setVegOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [customerNote, setCustomerNote] = useState("");
  const [adminMode, setAdminMode] = useState(isAdminUrl);

  // Direct ordering state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);

  // Toggle item availability (persisted in localStorage for demo)
  const toggleStock = (id) => {
    const updated = menu.map((item) =>
      item.id === id ? { ...item, inStock: !item.inStock } : item
    );
    setMenu(updated);
    localStorage.setItem("qr_menu_items", JSON.stringify(updated));
  };

  // Cart helpers
  const getItemQty = (id) => cart.find((item) => item.id === id)?.qty || 0;

  const updateCart = (item, delta) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (!existing && delta > 0) {
        return [...prev, { ...item, qty: 1 }];
      }
      return prev
        .map((i) => (i.id === item.id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0);
    });
  };

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  // Filtered menu
  const filteredMenu = useMemo(() => {
    return menu.filter((item) => {
      if (!adminMode && !item.inStock) return false;
      if (selectedCategory !== "All" && item.category !== selectedCategory)
        return false;
      if (vegOnly && !item.isVeg) return false;
      if (
        searchQuery &&
        !item.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
        return false;
      return true;
    });
  }, [menu, selectedCategory, vegOnly, searchQuery, adminMode]);

  // Primary: Send order directly to Kitchen Dashboard (MongoDB backend)
  const handleDirectOrder = async () => {
    if (cart.length === 0 || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tableNo: tableNo || "Takeaway",
          items: cart.map(({ name, price, qty }) => ({ name, price, qty })),
          totalAmount: totalPrice,
          customerNote,
        }),
      });

      if (!res.ok) throw new Error("Order failed");
      const savedOrder = await res.json();

      setOrderSuccess(savedOrder);
      setCart([]);
      setCustomerNote("");
      setIsCartOpen(false);
    } catch (err) {
      alert("Could not reach the kitchen. Try sending via WhatsApp instead.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Fallback: Send order via WhatsApp
  const handleSendWhatsApp = () => {
    if (cart.length === 0) return;
    const url = generateWhatsAppOrderUrl({ cart, tableNo, customerNote });
    window.open(url, "_blank");
  };

  return (
    <div className="min-h-screen bg-stone-50 pb-28 text-stone-900">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white shadow-xs">
        <div className="mx-auto max-w-md px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-600 text-white">
                <UtensilsCrossed size={18} />
              </div>
              <div>
                <h1 className="text-base font-bold leading-tight">
                  {RESTAURANT_CONFIG.name}
                </h1>
                <p className="text-xs text-stone-500">
                  {RESTAURANT_CONFIG.tagline}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {tableNo ? (
                <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-800">
                  Table #{tableNo}
                </span>
              ) : (
                <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-600">
                  Takeaway
                </span>
              )}
              <button
                onClick={() => setAdminMode((prev) => !prev)}
                title="Toggle Owner Mode"
                className={`rounded-lg p-1.5 ${
                  adminMode
                    ? "bg-stone-900 text-white"
                    : "text-stone-400 hover:bg-stone-100"
                }`}
              >
                <Settings size={16} />
              </button>
            </div>
          </div>

          {/* Search & Veg Filter */}
          <div className="mt-3 flex items-center gap-2">
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
              />
              <input
                type="text"
                placeholder="Search dishes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2 pl-9 pr-3 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>

            <button
              onClick={() => setVegOnly((prev) => !prev)}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                vegOnly
                  ? "border-green-600 bg-green-50 text-green-700"
                  : "border-stone-200 bg-white text-stone-600"
              }`}
            >
              Veg Only
            </button>
          </div>

          {/* Categories */}
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? "bg-stone-900 text-white"
                    : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Owner Mode Banner */}
      {adminMode && (
        <div className="mx-auto mt-3 max-w-md px-4">
          <div className="rounded-xl bg-amber-100 px-3 py-2 text-xs font-medium text-amber-900">
            Owner Mode Active: Tap any item's stock badge to hide/show it on the
            customer menu.
          </div>
        </div>
      )}

      {/* Menu List */}
      <main className="mx-auto max-w-md space-y-3 px-4 pt-4">
        {filteredMenu.map((item) => {
          const qty = getItemQty(item.id);
          return (
            <div
              key={item.id}
              className={`flex items-center justify-between gap-3 rounded-2xl border bg-white p-3.5 shadow-xs ${
                !item.inStock ? "border-red-200 opacity-60" : "border-stone-100"
              }`}
            >
              <div className="flex-1">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`h-2.5 w-2.5 rounded-xs border ${
                      item.isVeg
                        ? "border-green-600 bg-green-600"
                        : "border-red-600 bg-red-600"
                    }`}
                  />
                  <h2 className="text-sm font-bold text-stone-900">
                    {item.name}
                  </h2>
                </div>
                <p className="mt-1 text-xs text-stone-500">
                  {item.description}
                </p>
                <p className="mt-1.5 text-sm font-bold text-stone-900">
                  {RESTAURANT_CONFIG.currency}
                  {item.price}
                </p>
              </div>

              {/* Action Button */}
              {adminMode ? (
                <button
                  onClick={() => toggleStock(item.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                    item.inStock
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {item.inStock ? "In Stock" : "Out of Stock"}
                </button>
              ) : qty === 0 ? (
                <button
                  onClick={() => updateCart(item, 1)}
                  className="rounded-xl border border-orange-600 bg-orange-50 px-4 py-1.5 text-xs font-bold text-orange-700 active:scale-95"
                >
                  ADD
                </button>
              ) : (
                <div className="flex items-center gap-2 rounded-xl bg-orange-600 px-2 py-1 text-white">
                  <button
                    onClick={() => updateCart(item, -1)}
                    className="p-0.5"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="min-w-4 text-center text-xs font-bold">
                    {qty}
                  </span>
                  <button onClick={() => updateCart(item, 1)} className="p-0.5">
                    <Plus size={14} />
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {filteredMenu.length === 0 && (
          <p className="py-12 text-center text-sm text-stone-400">
            No dishes match your filter.
          </p>
        )}
      </main>

      {/* Sticky Bottom Cart Bar */}
      {totalItems > 0 && !adminMode && (
        <div className="fixed bottom-4 left-0 right-0 z-30 mx-auto max-w-md px-4">
          <button
            onClick={() => setIsCartOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl bg-orange-600 px-4 py-3.5 text-white shadow-lg active:scale-[0.99]"
          >
            <div className="flex items-center gap-2.5">
              <ShoppingBag size={18} />
              <div className="text-left">
                <p className="text-xs font-medium opacity-90">
                  {totalItems} {totalItems === 1 ? "item" : "items"}
                </p>
                <p className="text-sm font-bold">
                  {RESTAURANT_CONFIG.currency}
                  {totalPrice}
                </p>
              </div>
            </div>
            <span className="text-sm font-bold">View Order →</span>
          </button>
        </div>
      )}

      {/* Checkout Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50">
          <div className="w-full max-w-md rounded-t-3xl bg-white p-5">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold">Your Order</h3>
              <button
                onClick={() => setIsCartOpen(false)}
                className="rounded-full bg-stone-100 p-1.5 text-stone-600"
              >
                <X size={18} />
              </button>
            </div>

            {/* Table Number Input */}
            <div className="mt-3">
              <label className="text-xs font-semibold text-stone-600">
                Table Number (leave blank for Takeaway)
              </label>
              <input
                type="text"
                value={tableNo}
                onChange={(e) => setTableNo(e.target.value)}
                placeholder="e.g. 4"
                className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>

            {/* Cart Items */}
            <div className="mt-3 max-h-52 space-y-2.5 overflow-y-auto">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between text-sm"
                >
                  <div>
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-xs text-stone-500">
                      {RESTAURANT_CONFIG.currency}
                      {item.price} × {item.qty}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">
                      {RESTAURANT_CONFIG.currency}
                      {item.price * item.qty}
                    </span>
                    <button
                      onClick={() => updateCart(item, -1)}
                      className="rounded-lg bg-stone-100 p-1"
                    >
                      <Minus size={12} />
                    </button>
                    <button
                      onClick={() => updateCart(item, 1)}
                      className="rounded-lg bg-stone-100 p-1"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Special Instructions */}
            <div className="mt-3">
              <input
                type="text"
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="Cooking instructions (e.g., Less spicy, no onion)"
                className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>

            {/* Total & Order Buttons */}
            <div className="mt-4 border-t pt-3">
              <div className="mb-3 flex items-center justify-between text-base font-bold">
                <span>Grand Total</span>
                <span>
                  {RESTAURANT_CONFIG.currency}
                  {totalPrice}
                </span>
              </div>

              <button
                onClick={handleDirectOrder}
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-600 py-3.5 text-sm font-bold text-white shadow-md hover:bg-orange-700 disabled:opacity-50"
              >
                {isSubmitting ? "Sending to Kitchen..." : "Place Order Directly"}
              </button>

              <button
                onClick={handleSendWhatsApp}
                className="mt-2.5 flex w-full items-center justify-center gap-1.5 py-2 text-xs font-semibold text-green-700 hover:underline"
              >
                <Send size={13} />
                Or send order via WhatsApp instead
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Order Confirmation Modal */}
      {orderSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600">
              <CheckCircle size={28} />
            </div>
            <h3 className="mt-3 text-lg font-bold text-stone-900">
              Order Sent to Kitchen!
            </h3>
            <p className="mt-1 text-xs text-stone-500">
              Table #{orderSuccess.tableNo} • Total:{" "}
              {RESTAURANT_CONFIG.currency}
              {orderSuccess.totalAmount}
            </p>
            <p className="mt-3 rounded-xl bg-stone-50 p-3 text-xs text-stone-600">
              Your food is being prepared. You can pay at the counter or ask
              your server for the bill.
            </p>
            <button
              onClick={() => setOrderSuccess(null)}
              className="mt-4 w-full rounded-xl bg-stone-900 py-2.5 text-sm font-bold text-white"
            >
              Back to Menu
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
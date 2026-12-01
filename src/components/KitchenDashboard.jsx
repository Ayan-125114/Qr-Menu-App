import { useState, useEffect, useRef } from "react";
import {
  Bell,
  BellOff,
  ChefHat,
  CheckCircle,
  Clock,
  RefreshCw,
  Utensils,
  Plus,
  Trash2,
  Save,
} from "lucide-react";
import { RESTAURANT_CONFIG, CATEGORIES } from "../data/menuData";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function playOrderChime() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  const ctx = new AudioCtx();
  const playTone = (freq, startTime, duration) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.3, startTime);
    gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration);
  };

  playTone(880, ctx.currentTime, 0.25);
  playTone(660, ctx.currentTime + 0.22, 0.4);
}

export default function KitchenDashboard() {
  const [activeTab, setActiveTab] = useState("ORDERS"); // ORDERS | MENU
  const [orders, setOrders] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [orderFilter, setOrderFilter] = useState("ACTIVE");
  const knownOrderIds = useRef(new Set());
  const isFirstLoad = useRef(true);

  // Menu Manager state
  const [menuItems, setMenuItems] = useState([]);
  const [editingPriceId, setEditingPriceId] = useState(null);
  const [tempPrice, setTempPrice] = useState("");
  const [newDish, setNewDish] = useState({
    name: "",
    category: "Starters",
    price: "",
    isVeg: true,
    description: "",
  });

  // Fetch Orders
  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_URL}/api/orders`);
      const data = await res.json();

      let hasNewOrder = false;
      data.forEach((order) => {
        if (!knownOrderIds.current.has(order._id)) {
          knownOrderIds.current.add(order._id);
          if (!isFirstLoad.current && order.status === "NEW") {
            hasNewOrder = true;
          }
        }
      });

      isFirstLoad.current = false;
      setOrders(data);

      if (hasNewOrder && soundEnabled) {
        playOrderChime();
      }
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    }
  };

  // Fetch Menu
  const fetchMenu = async () => {
    try {
      const res = await fetch(`${API_URL}/api/menu`);
      const data = await res.json();
      setMenuItems(data);
    } catch (err) {
      console.error("Failed to fetch menu:", err);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchMenu();
    const interval = setInterval(fetchOrders, 5000);
    return () => clearInterval(interval);
  }, [soundEnabled]);

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await fetch(`${API_URL}/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o))
      );
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  // Menu CRUD handlers
  const handleAddDish = async (e) => {
    e.preventDefault();
    if (!newDish.name.trim() || !newDish.price) return;

    try {
      const res = await fetch(`${API_URL}/api/menu`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newDish,
          price: Number(newDish.price),
        }),
      });
      if (!res.ok) throw new Error("Failed to add");
      const created = await res.json();
      setMenuItems((prev) => [created, ...prev]);
      setNewDish({
        name: "",
        category: "Starters",
        price: "",
        isVeg: true,
        description: "",
      });
    } catch (err) {
      alert("Could not add dish. Check backend connection.");
    }
  };

  const toggleStock = async (item) => {
    try {
      const res = await fetch(`${API_URL}/api/menu/${item._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inStock: !item.inStock }),
      });
      const updated = await res.json();
      setMenuItems((prev) =>
        prev.map((m) => (m._id === item._id ? updated : m))
      );
    } catch (err) {
      console.error("Failed to toggle stock:", err);
    }
  };

  const savePrice = async (itemId) => {
    if (!tempPrice || isNaN(Number(tempPrice))) return;
    try {
      const res = await fetch(`${API_URL}/api/menu/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ price: Number(tempPrice) }),
      });
      const updated = await res.json();
      setMenuItems((prev) =>
        prev.map((m) => (m._id === itemId ? updated : m))
      );
      setEditingPriceId(null);
    } catch (err) {
      console.error("Failed to update price:", err);
    }
  };

  const deleteDish = async (itemId) => {
    if (!window.confirm("Delete this dish permanently?")) return;
    try {
      await fetch(`${API_URL}/api/menu/${itemId}`, { method: "DELETE" });
      setMenuItems((prev) => prev.filter((m) => m._id !== itemId));
    } catch (err) {
      console.error("Failed to delete dish:", err);
    }
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) playOrderChime();
  };

  const visibleOrders = orders.filter((o) =>
    orderFilter === "ACTIVE" ? o.status !== "SERVED" : o.status === "SERVED"
  );

  const dishCategories = CATEGORIES.filter((c) => c !== "All");

  return (
    <div className="min-h-screen bg-stone-900 p-4 text-stone-100">
      <div className="mx-auto max-w-5xl">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-600">
              <ChefHat size={20} />
            </div>
            <div>
              <h1 className="text-lg font-bold">
                {RESTAURANT_CONFIG.name} — Owner Panel
              </h1>
              <p className="text-xs text-stone-400">
                Live orders & real-time menu updates
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleSound}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                soundEnabled
                  ? "bg-green-600 text-white"
                  : "bg-stone-800 text-stone-300 hover:bg-stone-700"
              }`}
            >
              {soundEnabled ? <Bell size={15} /> : <BellOff size={15} />}
              {soundEnabled ? "Sound ON" : "Enable Sound"}
            </button>

            <button
              onClick={() => {
                fetchOrders();
                fetchMenu();
              }}
              className="rounded-xl bg-stone-800 p-2 text-stone-300 hover:bg-stone-700"
              title="Refresh Now"
            >
              <RefreshCw size={16} />
            </button>
          </div>
        </header>

        {/* Main Navigation Tabs */}
        <div className="mt-4 flex gap-2 border-b border-stone-800 pb-3">
          <button
            onClick={() => setActiveTab("ORDERS")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeTab === "ORDERS"
                ? "bg-orange-600 text-white"
                : "bg-stone-800 text-stone-400 hover:text-white"
            }`}
          >
            <ChefHat size={16} />
            Live Orders ({orders.filter((o) => o.status !== "SERVED").length})
          </button>

          <button
            onClick={() => setActiveTab("MENU")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeTab === "MENU"
                ? "bg-orange-600 text-white"
                : "bg-stone-800 text-stone-400 hover:text-white"
            }`}
          >
            <Utensils size={16} />
            Menu Manager ({menuItems.length})
          </button>
        </div>

        {/* TAB 1: LIVE ORDERS */}
        {activeTab === "ORDERS" && (
          <>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => setOrderFilter("ACTIVE")}
                className={`rounded-xl px-4 py-1.5 text-xs font-bold ${
                  orderFilter === "ACTIVE"
                    ? "bg-stone-700 text-white"
                    : "bg-stone-800 text-stone-400"
                }`}
              >
                Active ({orders.filter((o) => o.status !== "SERVED").length})
              </button>
              <button
                onClick={() => setOrderFilter("SERVED")}
                className={`rounded-xl px-4 py-1.5 text-xs font-bold ${
                  orderFilter === "SERVED"
                    ? "bg-stone-700 text-white"
                    : "bg-stone-800 text-stone-400"
                }`}
              >
                Served ({orders.filter((o) => o.status === "SERVED").length})
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleOrders.map((order) => (
                <div
                  key={order._id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 ${
                    order.status === "NEW"
                      ? "border-orange-500 bg-stone-800/90"
                      : "border-stone-700 bg-stone-800/50"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-lg bg-orange-600 px-2.5 py-1 text-sm font-bold">
                        Table #{order.tableNo}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-stone-400">
                        <Clock size={12} />
                        {new Date(order.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    <ul className="mt-3 space-y-1.5 border-y border-stone-700 py-3 text-sm">
                      {order.items.map((item, idx) => (
                        <li key={idx} className="flex justify-between">
                          <span>
                            <strong className="text-orange-400">
                              {item.qty}×
                            </strong>{" "}
                            {item.name}
                          </span>
                          <span className="text-stone-400">
                            {RESTAURANT_CONFIG.currency}
                            {item.price * item.qty}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {order.customerNote && (
                      <p className="mt-2 rounded-lg bg-amber-950/60 px-2.5 py-1.5 text-xs text-amber-300">
                        Note: {order.customerNote}
                      </p>
                    )}
                  </div>

                  <div className="mt-4">
                    <div className="mb-3 flex justify-between text-sm font-bold">
                      <span>Total</span>
                      <span>
                        {RESTAURANT_CONFIG.currency}
                        {order.totalAmount}
                      </span>
                    </div>

                    {order.status === "NEW" && (
                      <button
                        onClick={() =>
                          updateOrderStatus(order._id, "PREPARING")
                        }
                        className="w-full rounded-xl bg-amber-500 py-2.5 text-xs font-bold text-stone-950 hover:bg-amber-400"
                      >
                        Start Preparing
                      </button>
                    )}

                    {order.status === "PREPARING" && (
                      <button
                        onClick={() => updateOrderStatus(order._id, "SERVED")}
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-green-600 py-2.5 text-xs font-bold text-white hover:bg-green-500"
                      >
                        <CheckCircle size={15} />
                        Mark as Served
                      </button>
                    )}

                    {order.status === "SERVED" && (
                      <p className="text-center text-xs font-semibold text-green-400">
                        ✓ Served
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {visibleOrders.length === 0 && (
              <p className="py-16 text-center text-sm text-stone-500">
                No {orderFilter.toLowerCase()} orders right now.
              </p>
            )}
          </>
        )}

        {/* TAB 2: MENU MANAGER */}
        {activeTab === "MENU" && (
          <div className="mt-5 grid gap-6 lg:grid-cols-3">
            {/* Add New Dish Form */}
            <form
              onSubmit={handleAddDish}
              className="h-fit rounded-2xl border border-stone-800 bg-stone-800/60 p-4"
            >
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-white">
                <Plus size={16} className="text-orange-500" />
                Add New Dish
              </h2>

              <div className="mt-3 space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Dish Name (e.g., Paneer Tikka)"
                  value={newDish.name}
                  onChange={(e) =>
                    setNewDish({ ...newDish, name: e.target.value })
                  }
                  className="w-full rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                />

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newDish.category}
                    onChange={(e) =>
                      setNewDish({ ...newDish, category: e.target.value })
                    }
                    className="rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  >
                    {dishCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    required
                    min="1"
                    placeholder={`Price (${RESTAURANT_CONFIG.currency})`}
                    value={newDish.price}
                    onChange={(e) =>
                      setNewDish({ ...newDish, price: e.target.value })
                    }
                    className="rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <input
                  type="text"
                  placeholder="Short description (optional)"
                  value={newDish.description}
                  onChange={(e) =>
                    setNewDish({ ...newDish, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-sm text-white focus:border-orange-500 focus:outline-none"
                />

                <label className="flex cursor-pointer items-center gap-2 text-xs text-stone-300">
                  <input
                    type="checkbox"
                    checked={newDish.isVeg}
                    onChange={(e) =>
                      setNewDish({ ...newDish, isVeg: e.target.checked })
                    }
                    className="h-4 w-4 accent-green-600"
                  />
                  Vegetarian Dish
                </label>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-orange-600 py-2.5 text-xs font-bold text-white hover:bg-orange-500"
                >
                  Add to Live Menu
                </button>
              </div>
            </form>

            {/* Existing Menu List */}
            <div className="space-y-3 lg:col-span-2">
              {menuItems.length === 0 && (
                <div className="rounded-2xl border border-dashed border-stone-700 p-8 text-center text-sm text-stone-400">
                  Your cloud menu is empty. Add your first dish on the left to
                  start syncing with customer phones.
                </div>
              )}

              {menuItems.map((item) => (
                <div
                  key={item._id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 ${
                    item.inStock
                      ? "border-stone-800 bg-stone-800/60"
                      : "border-red-900/60 bg-stone-900 opacity-70"
                  }`}
                >
                  <div className="min-w-[180px] flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 rounded-xs ${
                          item.isVeg ? "bg-green-500" : "bg-red-500"
                        }`}
                      />
                      <h3 className="text-sm font-bold text-white">
                        {item.name}
                      </h3>
                      <span className="rounded-md bg-stone-700 px-2 py-0.5 text-[10px] text-stone-300">
                        {item.category}
                      </span>
                    </div>
                    {item.description && (
                      <p className="mt-1 text-xs text-stone-400">
                        {item.description}
                      </p>
                    )}
                  </div>

                  {/* Price Edit & Controls */}
                  <div className="flex items-center gap-2">
                    {editingPriceId === item._id ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          value={tempPrice}
                          onChange={(e) => setTempPrice(e.target.value)}
                          className="w-20 rounded-lg border border-orange-500 bg-stone-900 px-2 py-1 text-xs font-bold text-white"
                        />
                        <button
                          onClick={() => savePrice(item._id)}
                          className="rounded-lg bg-green-600 p-1.5 text-white"
                          title="Save Price"
                        >
                          <Save size={14} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingPriceId(item._id);
                          setTempPrice(String(item.price));
                        }}
                        className="rounded-lg bg-stone-900 px-2.5 py-1.5 text-xs font-bold text-orange-400 hover:bg-stone-700"
                        title="Click to edit price"
                      >
                        {RESTAURANT_CONFIG.currency}
                        {item.price} ✎
                      </button>
                    )}

                    <button
                      onClick={() => toggleStock(item)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                        item.inStock
                          ? "bg-green-900/60 text-green-300"
                          : "bg-red-900/60 text-red-300"
                      }`}
                    >
                      {item.inStock ? "In Stock" : "Out of Stock"}
                    </button>

                    <button
                      onClick={() => deleteDish(item._id)}
                      className="rounded-lg bg-stone-800 p-1.5 text-stone-400 hover:bg-red-900/60 hover:text-red-300"
                      title="Delete Dish"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
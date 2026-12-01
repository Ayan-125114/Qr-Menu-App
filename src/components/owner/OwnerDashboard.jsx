import { useState, useEffect, useRef, useCallback } from "react";
import {
  Bell,
  BellOff,
  ChefHat,
  RefreshCw,
  Utensils,
  QrCode,
  ExternalLink,
} from "lucide-react";
import { RESTAURANT_CONFIG } from "../../config/restaurant";
import {
  fetchOrders,
  updateOrderStatus,
  fetchMenu,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  seedSampleMenu,
} from "../../services/api";
import { playOrderChime } from "../../utils/sound";
import OrdersTab from "./OrdersTab";
import MenuManagerTab from "./MenuManagerTab";
import QrGeneratorTab from "./QrGeneratorTab";

export default function OwnerDashboard() {
  const [activeTab, setActiveTab] = useState("ORDERS"); // ORDERS | MENU | QR
  const [orders, setOrders] = useState([]);
  const [orderFilter, setOrderFilter] = useState("ACTIVE");
  const [soundEnabled, setSoundEnabled] = useState(false);

  const [menuItems, setMenuItems] = useState([]);
  const [connectionError, setConnectionError] = useState("");

  const knownOrderIds = useRef(new Set());
  const isFirstLoad = useRef(true);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const loadOrders = useCallback(async () => {
    try {
      const data = await fetchOrders();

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
      setConnectionError("");

      if (hasNewOrder && soundEnabledRef.current) {
        playOrderChime();
      }
    } catch (err) {
      setConnectionError(
        err.message || "Unable to connect to the backend server."
      );
    }
  }, []);

  const loadMenu = useCallback(async () => {
    try {
      const data = await fetchMenu();
      setMenuItems(data);
      setConnectionError("");
    } catch (err) {
      setConnectionError(
        err.message || "Unable to connect to the backend server."
      );
    }
  }, []);

  useEffect(() => {
    const initialTimer = setTimeout(() => {
      loadOrders();
      loadMenu();
    }, 0);

    const interval = setInterval(loadOrders, 5000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [loadOrders, loadMenu]);

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    const updated = await updateOrderStatus(orderId, newStatus);
    setOrders((prev) =>
      prev.map((order) => (order._id === orderId ? updated : order))
    );
  };

  const handleAddDish = async (payload) => {
    const created = await createMenuItem(payload);
    setMenuItems((prev) => [created, ...prev]);
  };

  const handleUpdateDish = async (id, payload) => {
    const updated = await updateMenuItem(id, payload);
    setMenuItems((prev) =>
      prev.map((item) => (item._id === id ? updated : item))
    );
  };

  const handleDeleteDish = async (id) => {
    await deleteMenuItem(id);
    setMenuItems((prev) => prev.filter((item) => item._id !== id));
  };

  const handleSeedMenu = async () => {
    const created = await seedSampleMenu();
    setMenuItems(created);
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) playOrderChime();
  };

  const activeOrderCount = orders.filter((o) => o.status !== "SERVED").length;

  return (
    <div className="min-h-screen bg-stone-900 p-4 text-stone-100">
      <div className="mx-auto max-w-5xl">
        {/* Top Bar */}
        <header className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-600 text-white">
              <ChefHat size={20} />
            </div>
            <div>
              <h1 className="text-lg font-bold">
                {RESTAURANT_CONFIG.name} — Owner Panel
              </h1>
              <p className="text-xs text-stone-400">
                Live orders, menu editor &amp; table QR generator
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-800 px-3 py-2 text-xs font-bold text-stone-200 hover:bg-stone-700"
            >
              <ExternalLink size={14} />
              Customer Menu
            </a>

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
                loadOrders();
                loadMenu();
              }}
              className="rounded-xl bg-stone-800 p-2 text-stone-300 hover:bg-stone-700"
              title="Refresh Now"
              aria-label="Refresh orders and menu"
            >
              <RefreshCw size={16} />
            </button>
          </div>
        </header>

        {connectionError && (
          <div className="no-print mt-4 rounded-xl border border-red-800 bg-red-950/60 px-4 py-2.5 text-xs text-red-300">
            Backend connection issue: {connectionError}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="no-print mt-4 flex flex-wrap gap-2 border-b border-stone-800 pb-3">
          <button
            onClick={() => setActiveTab("ORDERS")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeTab === "ORDERS"
                ? "bg-orange-600 text-white"
                : "bg-stone-800 text-stone-400 hover:text-white"
            }`}
          >
            <ChefHat size={16} />
            Live Orders ({activeOrderCount})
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

          <button
            onClick={() => setActiveTab("QR")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeTab === "QR"
                ? "bg-orange-600 text-white"
                : "bg-stone-800 text-stone-400 hover:text-white"
            }`}
          >
            <QrCode size={16} />
            QR Generator
          </button>
        </div>

        {activeTab === "ORDERS" && (
          <OrdersTab
            orders={orders}
            orderFilter={orderFilter}
            onOrderFilterChange={setOrderFilter}
            onUpdateStatus={handleUpdateOrderStatus}
          />
        )}

        {activeTab === "MENU" && (
          <MenuManagerTab
            menuItems={menuItems}
            onAddDish={handleAddDish}
            onUpdateDish={handleUpdateDish}
            onDeleteDish={handleDeleteDish}
            onSeedMenu={handleSeedMenu}
          />
        )}

        {activeTab === "QR" && <QrGeneratorTab />}
      </div>
    </div>
  );
}

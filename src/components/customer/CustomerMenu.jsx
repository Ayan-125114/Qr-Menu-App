import { useState, useMemo, useEffect, useCallback } from "react";
import {
  Search,
  ShoppingBag,
  UtensilsCrossed,
  RefreshCw,
} from "lucide-react";
import { RESTAURANT_CONFIG, CATEGORIES } from "../../config/restaurant";
import { fetchMenu, createOrder } from "../../services/api";
import MenuItemCard from "./MenuItemCard";
import CartDrawer from "./CartDrawer";
import OrderSuccessModal from "./OrderSuccessModal";

export default function CustomerMenu({ initialTable = "" }) {
  const [tableNo, setTableNo] = useState(initialTable);
  const [menu, setMenu] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [vegOnly, setVegOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [customerNote, setCustomerNote] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [orderSuccess, setOrderSuccess] = useState(null);

  const loadMenu = useCallback(async ({ showSpinner = false } = {}) => {
    if (showSpinner) setIsLoading(true);
    try {
      const items = await fetchMenu();
      setMenu(items);
      setLoadError("");

      // Keep cart synced with latest stock and prices from the owner
      setCart((prevCart) =>
        prevCart
          .map((cartItem) => {
            const fresh = items.find((m) => m.id === cartItem.id);
            if (!fresh || fresh.inStock === false) return null;
            return { ...fresh, qty: cartItem.qty };
          })
          .filter(Boolean)
      );
    } catch (err) {
      setLoadError(err.message || "Unable to load menu from restaurant server.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialTimer = setTimeout(() => {
      loadMenu();
    }, 0);

    // Auto-refresh every 8s and when tab regains focus so owner updates show live
    const interval = setInterval(() => loadMenu(), 8000);
    const handleFocus = () => loadMenu();
    window.addEventListener("focus", handleFocus);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [loadMenu]);

  const categories = useMemo(() => {
    const extraCategories = menu
      .map((item) => item.category)
      .filter((cat) => cat && !CATEGORIES.includes(cat));
    return [...CATEGORIES, ...Array.from(new Set(extraCategories))];
  }, [menu]);

  const getItemQty = (id) => cart.find((item) => item.id === id)?.qty || 0;

  const updateCart = (item, delta) => {
    if (item.inStock === false && delta > 0) return;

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

  const filteredMenu = useMemo(() => {
    return menu
      .filter((item) => {
        if (selectedCategory !== "All" && item.category !== selectedCategory) {
          return false;
        }
        if (vegOnly && !item.isVeg) return false;
        if (
          searchQuery &&
          !item.name.toLowerCase().includes(searchQuery.toLowerCase())
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => Number(b.inStock !== false) - Number(a.inStock !== false));
  }, [menu, selectedCategory, vegOnly, searchQuery]);

  const handlePlaceOrder = async () => {
    if (cart.length === 0 || isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError("");

    try {
      const savedOrder = await createOrder({
        tableNo: tableNo || "Takeaway",
        items: cart.map(({ name, price, qty }) => ({ name, price, qty })),
        customerNote,
      });

      setOrderSuccess(savedOrder);
      setCart([]);
      setCustomerNote("");
      setIsCartOpen(false);
    } catch (err) {
      setSubmitError(
        err.message || "Could not send order to the owner dashboard. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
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

            {tableNo ? (
              <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-800">
                Table #{tableNo}
              </span>
            ) : (
              <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-600">
                Takeaway
              </span>
            )}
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
            {categories.map((cat) => (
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

      {/* Menu List */}
      <main className="mx-auto max-w-md space-y-3 px-4 pt-4">
        {loadError && (
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <span>{loadError}</span>
            <button
              onClick={() => loadMenu({ showSpinner: true })}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1 font-semibold text-white"
            >
              <RefreshCw size={12} />
              Retry
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-24 animate-pulse rounded-2xl border border-stone-100 bg-white p-4"
              />
            ))}
          </div>
        ) : (
          <>
            {filteredMenu.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                qty={getItemQty(item.id)}
                onUpdateCart={updateCart}
              />
            ))}

            {filteredMenu.length === 0 && !loadError && (
              <p className="py-12 text-center text-sm text-stone-400">
                {menu.length === 0
                  ? "No dishes have been added to the menu yet."
                  : "No dishes match your filter."}
              </p>
            )}
          </>
        )}

        <div className="pt-4 text-center">
          <a
            href="?view=owner"
            className="text-xs font-medium text-stone-400 underline-offset-2 hover:text-stone-600 hover:underline"
          >
            Restaurant Owner Dashboard
          </a>
        </div>
      </main>

      {/* Sticky Bottom Cart Bar */}
      {totalItems > 0 && (
        <div className="fixed bottom-4 left-0 right-0 z-30 mx-auto max-w-md px-4">
          <button
            onClick={() => {
              setSubmitError("");
              setIsCartOpen(true);
            }}
            className="flex w-full items-center justify-between rounded-2xl bg-orange-600 px-4 py-3.5 text-white shadow-lg transition active:scale-[0.99]"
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

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        tableNo={tableNo}
        onTableNoChange={setTableNo}
        customerNote={customerNote}
        onCustomerNoteChange={setCustomerNote}
        totalPrice={totalPrice}
        onUpdateCart={updateCart}
        onPlaceOrder={handlePlaceOrder}
        isSubmitting={isSubmitting}
        submitError={submitError}
      />

      <OrderSuccessModal
        order={orderSuccess}
        onClose={() => setOrderSuccess(null)}
      />
    </div>
  );
}

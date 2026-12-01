import { Plus, Minus } from "lucide-react";
import { RESTAURANT_CONFIG } from "../../config/restaurant";

export default function MenuItemCard({ item, qty, onUpdateCart }) {
  const isAvailable = item.inStock !== false;

  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-2xl border bg-white p-3.5 shadow-xs transition ${
        !isAvailable ? "border-red-100 bg-stone-50/80 opacity-65" : "border-stone-100"
      }`}
    >
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded-xs border ${
              item.isVeg ? "border-green-600" : "border-red-600"
            }`}
            title={item.isVeg ? "Vegetarian" : "Non-Vegetarian"}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                item.isVeg ? "bg-green-600" : "bg-red-600"
              }`}
            />
          </span>

          <h2 className="text-sm font-bold text-stone-900">{item.name}</h2>

          {!isAvailable && (
            <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
              Out of Stock
            </span>
          )}
        </div>

        {item.description && (
          <p className="mt-1 text-xs text-stone-500">{item.description}</p>
        )}

        <p className="mt-1.5 text-sm font-bold text-stone-900">
          {RESTAURANT_CONFIG.currency}
          {item.price}
        </p>
      </div>

      {!isAvailable ? (
        <span className="rounded-xl border border-stone-200 bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-400">
          Unavailable
        </span>
      ) : qty === 0 ? (
        <button
          onClick={() => onUpdateCart(item, 1)}
          className="rounded-xl border border-orange-600 bg-orange-50 px-4 py-1.5 text-xs font-bold text-orange-700 transition hover:bg-orange-100 active:scale-95"
        >
          ADD
        </button>
      ) : (
        <div className="flex items-center gap-2 rounded-xl bg-orange-600 px-2 py-1 text-white">
          <button
            onClick={() => onUpdateCart(item, -1)}
            className="p-0.5"
            aria-label={`Decrease quantity of ${item.name}`}
          >
            <Minus size={14} />
          </button>
          <span className="min-w-4 text-center text-xs font-bold">{qty}</span>
          <button
            onClick={() => onUpdateCart(item, 1)}
            className="p-0.5"
            aria-label={`Increase quantity of ${item.name}`}
          >
            <Plus size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

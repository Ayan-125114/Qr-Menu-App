import { X, Plus, Minus } from "lucide-react";
import { RESTAURANT_CONFIG } from "../../config/restaurant";

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  tableNo,
  onTableNoChange,
  customerNote,
  onCustomerNoteChange,
  totalPrice,
  onUpdateCart,
  onPlaceOrder,
  isSubmitting,
  submitError,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50">
      <div className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h3 className="text-base font-bold text-stone-900">Your Order</h3>
          <button
            onClick={onClose}
            className="rounded-full bg-stone-100 p-1.5 text-stone-600 hover:bg-stone-200"
            aria-label="Close cart"
          >
            <X size={18} />
          </button>
        </div>

        {/* Table Number */}
        <div className="mt-3">
          <label className="text-xs font-semibold text-stone-600">
            Table Number (leave blank for Takeaway)
          </label>
          <input
            type="text"
            value={tableNo}
            onChange={(e) => onTableNoChange(e.target.value)}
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
                <p className="font-semibold text-stone-900">{item.name}</p>
                <p className="text-xs text-stone-500">
                  {RESTAURANT_CONFIG.currency}
                  {item.price} × {item.qty}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-stone-900">
                  {RESTAURANT_CONFIG.currency}
                  {item.price * item.qty}
                </span>
                <button
                  onClick={() => onUpdateCart(item, -1)}
                  className="rounded-lg bg-stone-100 p-1 text-stone-700 hover:bg-stone-200"
                  aria-label={`Remove one ${item.name}`}
                >
                  <Minus size={12} />
                </button>
                <button
                  onClick={() => onUpdateCart(item, 1)}
                  className="rounded-lg bg-stone-100 p-1 text-stone-700 hover:bg-stone-200"
                  aria-label={`Add one ${item.name}`}
                >
                  <Plus size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Cooking Instructions */}
        <div className="mt-3">
          <input
            type="text"
            value={customerNote}
            onChange={(e) => onCustomerNoteChange(e.target.value)}
            placeholder="Cooking instructions (e.g., Less spicy, no onion)"
            className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
          />
        </div>

        {submitError && (
          <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {submitError}
          </p>
        )}

        {/* Total & Submit */}
        <div className="mt-4 border-t border-stone-100 pt-3">
          <div className="mb-3 flex items-center justify-between text-base font-bold text-stone-900">
            <span>Grand Total</span>
            <span>
              {RESTAURANT_CONFIG.currency}
              {totalPrice}
            </span>
          </div>

          <button
            onClick={onPlaceOrder}
            disabled={isSubmitting || cart.length === 0}
            className="flex w-full items-center justify-center rounded-2xl bg-orange-600 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-orange-700 disabled:opacity-50"
          >
            {isSubmitting ? "Sending Order..." : "Place Order"}
          </button>
        </div>
      </div>
    </div>
  );
}

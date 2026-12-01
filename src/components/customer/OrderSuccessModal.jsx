import { CheckCircle } from "lucide-react";
import { RESTAURANT_CONFIG } from "../../config/restaurant";

export default function OrderSuccessModal({ order, onClose }) {
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600">
          <CheckCircle size={28} />
        </div>

        <h3 className="mt-3 text-lg font-bold text-stone-900">
          Order Sent to Kitchen!
        </h3>

        <p className="mt-1 text-xs font-medium text-stone-500">
          {order.tableNo === "Takeaway" ? "Takeaway" : `Table #${order.tableNo}`} • Total:{" "}
          {RESTAURANT_CONFIG.currency}
          {order.totalAmount}
        </p>

        {Array.isArray(order.items) && order.items.length > 0 && (
          <div className="mt-3 rounded-xl bg-stone-50 p-3 text-left text-xs text-stone-600">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between py-0.5">
                <span>
                  {item.qty}× {item.name}
                </span>
                <span className="font-semibold">
                  {RESTAURANT_CONFIG.currency}
                  {item.price * item.qty}
                </span>
              </div>
            ))}
          </div>
        )}

        <p className="mt-3 text-xs text-stone-500">
          Your order is now visible on the restaurant owner dashboard. Sit back and relax!
        </p>

        <button
          onClick={onClose}
          className="mt-4 w-full rounded-xl bg-stone-900 py-2.5 text-sm font-bold text-white hover:bg-stone-800"
        >
          Back to Menu
        </button>
      </div>
    </div>
  );
}

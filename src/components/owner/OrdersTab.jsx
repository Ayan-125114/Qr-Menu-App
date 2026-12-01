import { CheckCircle, Clock } from "lucide-react";
import { RESTAURANT_CONFIG } from "../../config/restaurant";

export default function OrdersTab({
  orders,
  orderFilter,
  onOrderFilterChange,
  onUpdateStatus,
}) {
  const activeCount = orders.filter((o) => o.status !== "SERVED").length;
  const servedCount = orders.filter((o) => o.status === "SERVED").length;

  const visibleOrders = orders.filter((o) =>
    orderFilter === "ACTIVE" ? o.status !== "SERVED" : o.status === "SERVED"
  );

  return (
    <>
      <div className="mt-4 flex gap-2">
        <button
          onClick={() => onOrderFilterChange("ACTIVE")}
          className={`rounded-xl px-4 py-1.5 text-xs font-bold ${
            orderFilter === "ACTIVE"
              ? "bg-stone-700 text-white"
              : "bg-stone-800 text-stone-400 hover:text-stone-200"
          }`}
        >
          Active ({activeCount})
        </button>
        <button
          onClick={() => onOrderFilterChange("SERVED")}
          className={`rounded-xl px-4 py-1.5 text-xs font-bold ${
            orderFilter === "SERVED"
              ? "bg-stone-700 text-white"
              : "bg-stone-800 text-stone-400 hover:text-stone-200"
          }`}
        >
          Served ({servedCount})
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
                <span className="rounded-lg bg-orange-600 px-2.5 py-1 text-sm font-bold text-white">
                  {order.tableNo === "Takeaway"
                    ? "Takeaway"
                    : `Table #${order.tableNo}`}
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
                      <strong className="text-orange-400">{item.qty}×</strong>{" "}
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
                  onClick={() => onUpdateStatus(order._id, "PREPARING")}
                  className="w-full rounded-xl bg-amber-500 py-2.5 text-xs font-bold text-stone-950 hover:bg-amber-400"
                >
                  Start Preparing
                </button>
              )}

              {order.status === "PREPARING" && (
                <button
                  onClick={() => onUpdateStatus(order._id, "SERVED")}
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
  );
}

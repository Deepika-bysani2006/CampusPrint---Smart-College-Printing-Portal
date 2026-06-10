import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import { assetUrl } from "../../api/assets.js";
import { api } from "../../api/client.js";
import { MetricCard, Shell, StatusPill } from "../../components/Layout.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

export default function ShopDashboard() {
  const { shop } = useAuth();
  const [data, setData] = useState({ metrics: {}, workload: [], orders: [] });
  const [query, setQuery] = useState("");

  function load() {
    api.get("/shops/dashboard").then(({ data }) => setData(data));
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!shop?._id) return;
    const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:8080");
    socket.emit("join:shop", shop._id);
    socket.on("order:new", load);
    socket.on("order:update", load);
    return () => socket.disconnect();
  }, [shop?._id]);

  const orders = useMemo(
    () => data.orders.filter((order) => order.student?.rollNumber?.toLowerCase().includes(query.toLowerCase())),
    [data.orders, query]
  );

  async function completeOrder(id) {
    await api.patch(`/shops/orders/${id}/status`, { status: "completed" });
    toast.success("Order completed. PDF will be removed by cleanup.");
    load();
  }

  return (
    <Shell role="shop">
      <h1 className="text-3xl font-black">Shop Dashboard</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-5">
        <MetricCard label="Total Orders" value={data.metrics.totalOrders || 0} />
        <MetricCard label="Pending" value={data.metrics.pendingOrders || 0} />
        <MetricCard label="Active Queue" value={orders.filter((o) => ["pending", "printing", "printed", "ready"].includes(o.status)).length} />
        <MetricCard label="Revenue Today" value={`Rs ${data.metrics.revenueToday || 0}`} />
        <MetricCard label="Completed" value={data.metrics.completedOrders || 0} />
      </div>

      <section className="mt-6 rounded-lg bg-white p-4 shadow-sm dark:bg-white/5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black">Workload Monitoring</h2>
            <p className="text-sm text-black/60 dark:text-white/60">Slot-wise order count, queue pressure, and estimated completion load.</p>
          </div>
          <LoadBadge pressure={data.metrics.queuePressure} />
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-4">
          {(data.workload || []).map((slot) => (
            <div key={slot.label} className="rounded-lg border border-black/10 p-4 dark:border-white/10">
              <div className="flex items-center justify-between gap-2">
                <p className="font-black">{slot.label}</p>
                <LoadBadge pressure={slot.pressure} compact />
              </div>
              <p className="mt-3 text-2xl font-black">{slot.isFull ? "Full" : `${slot.orderCount} orders`}</p>
              <div className="mt-3 h-2 rounded-full bg-black/10 dark:bg-white/10">
                <div className={`${barColor(slot.pressure?.color)} h-2 rounded-full`} style={{ width: `${Math.min(100, (slot.workloadPoints / slot.maxPoints) * 100)}%` }} />
              </div>
              <div className="mt-3 grid gap-1 text-sm text-black/60 dark:text-white/60">
                <span>{slot.workloadPoints}/{slot.maxPoints} workload points</span>
                <span>Estimated load: {slot.estimatedCompletionLoad} mins</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <input className="input mt-6 max-w-sm" placeholder="Search by roll number" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="mt-4 overflow-x-auto rounded-lg bg-white p-4 shadow-sm dark:bg-white/5">
        <table className="w-full min-w-[1040px] text-left text-sm">
          <thead className="text-black/55 dark:text-white/55">
            <tr>
              <th>Token</th><th>Student</th><th>Roll</th><th>Pages</th><th>Print</th><th>Binding</th><th>Payment</th><th>Status</th><th>Pickup Slot</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id} className="border-t border-black/10 dark:border-white/10">
                <td className="py-3 font-black">{order.token}</td>
                <td>{order.student?.name}</td>
                <td>{order.student?.rollNumber}</td>
                <td>{order.totalPages}</td>
                <td>{order.files?.[0]?.settings?.color} / {order.files?.[0]?.settings?.side}</td>
                <td>{order.options?.spiralBinding ? "Spiral" : order.options?.fileBinding ? "File" : order.options?.stapling ? "Staple" : "None"}</td>
                <td><StatusPill value={order.paymentStatus} /></td>
                <td><StatusPill value={order.status} /></td>
                <td>{order.pickupSlot?.label || "Not set"}</td>
                <td className="flex gap-2 py-2">
                  {order.files?.[0]?.url ? (
                    <a className="btn-soft py-1" href={assetUrl(order.files[0].url)} target="_blank" rel="noreferrer">Open PDF</a>
                  ) : (
                    <span className="rounded-md bg-black/5 px-3 py-1 text-xs font-bold text-black/45 dark:bg-white/10 dark:text-white/45">Deleted</span>
                  )}
                  {order.status !== "completed" && <button className="btn-soft py-1" onClick={() => completeOrder(order._id)}>Completed</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}

function LoadBadge({ pressure, compact = false }) {
  const color = pressure?.color || "green";
  const classes = {
    green: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200",
    yellow: "bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-100",
    red: "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-100"
  };
  return <span className={`rounded-full px-3 py-1 text-xs font-black uppercase ${classes[color]}`}>{compact ? pressure?.label || "low" : `Queue ${pressure?.label || "low"} - ${pressure?.waitMinutes || 30} mins`}</span>;
}

function barColor(color) {
  if (color === "red") return "bg-red-500";
  if (color === "yellow") return "bg-yellow-500";
  return "bg-emerald-500";
}

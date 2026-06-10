import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client.js";
import { MetricCard, Shell, StatusPill } from "../../components/Layout.jsx";

export default function StudentDashboard() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get("/orders/mine").then(({ data }) => setOrders(data.orders));
  }, []);

  const pending = orders.filter((order) => !["completed", "cancelled"].includes(order.status)).length;
  const completed = orders.filter((order) => order.status === "completed").length;

  return (
    <Shell role="student">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black">Student Dashboard</h1>
          <p className="text-black/60 dark:text-white/60">Your print work, slots, payments, and tokens in one place.</p>
        </div>
        <Link to="/student/upload" className="btn-primary">Upload PDFs</Link>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-4">
        <MetricCard label="Total Orders" value={orders.length} />
        <MetricCard label="Pending Orders" value={pending} />
        <MetricCard label="Completed" value={completed} />
        <MetricCard label="Recent Uploads" value={orders.slice(0, 5).length} />
      </div>
      <div className="mt-6 rounded-lg bg-white p-4 shadow-sm dark:bg-white/5">
        <h2 className="text-xl font-black">Recent Orders</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-black/55 dark:text-white/55"><tr><th>Token</th><th>Shop</th><th>Pickup</th><th>Amount</th><th>Payment</th><th>Status</th></tr></thead>
            <tbody>
              {orders.slice(0, 8).map((order) => (
                <tr key={order._id} className="border-t border-black/10 dark:border-white/10">
                  <td className="py-3 font-black">{order.token}</td>
                  <td>{order.shop?.shopName}</td>
                  <td>{order.pickupSlot?.label}</td>
                  <td>₹{order.totalAmount}</td>
                  <td><StatusPill value={order.paymentStatus} /></td>
                  <td><StatusPill value={order.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Shell>
  );
}

import { useEffect, useState } from "react";
import { api } from "../../api/client.js";
import { Shell, StatusPill } from "../../components/Layout.jsx";

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  useEffect(() => { api.get("/orders/mine").then(({ data }) => setOrders(data.orders)); }, []);

  return (
    <Shell role="student">
      <h1 className="text-3xl font-black">Order History</h1>
      <div className="mt-6 grid gap-4">
        {orders.map((order) => (
          <div key={order._id} className="glass rounded-lg p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><p className="text-2xl font-black">{order.token}</p><p className="text-sm text-black/60 dark:text-white/60">{order.shop?.shopName} · {order.pickupSlot?.label}</p></div>
              <div className="flex gap-2"><StatusPill value={order.paymentStatus} /><StatusPill value={order.status} /></div>
            </div>
            <div className="mt-4 grid gap-2 text-sm md:grid-cols-4"><span>Pages: {order.totalPages}</span><span>Amount: ₹{order.totalAmount}</span><span>Mode: {order.paymentMode}</span><button className="text-left font-bold text-campus">Download receipt</button></div>
          </div>
        ))}
      </div>
    </Shell>
  );
}

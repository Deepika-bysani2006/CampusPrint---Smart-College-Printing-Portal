import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../../api/client.js";
import { MetricCard, Shell, StatusPill } from "../../components/Layout.jsx";

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState({ metrics: {}, recentOrders: [] });
  const [shops, setShops] = useState([]);
  const [approvedShops, setApprovedShops] = useState([]);

  function load() {
    api.get("/admin/dashboard").then(({ data }) => setDashboard(data));
    api.get("/admin/shops?status=pending").then(({ data }) => setShops(data.shops));
    api.get("/admin/shops?status=approved").then(({ data }) => setApprovedShops(data.shops));
  }

  useEffect(() => {
    load();
  }, []);

  async function decide(id, status) {
    await api.patch(`/admin/shops/${id}/approval`, { status });
    toast.success(`Shop ${status}`);
    load();
  }

  async function removeShop(id) {
    if (!window.confirm("Remove this shop and cancel its active orders?")) return;
    await api.delete(`/admin/shops/${id}`);
    toast.success("Shop removed");
    load();
  }

  return (
    <Shell role="admin">
      <h1 className="text-3xl font-black">Admin Dashboard</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-5">
        <MetricCard label="Students" value={dashboard.metrics.students || 0} />
        <MetricCard label="Approved Shops" value={dashboard.metrics.shops || 0} />
        <MetricCard label="Pending Shops" value={dashboard.metrics.pendingShops || 0} />
        <MetricCard label="Orders" value={dashboard.metrics.orders || 0} />
        <MetricCard label="Revenue" value={`Rs ${dashboard.metrics.revenue || 0}`} />
      </div>

      <section className="mt-6 rounded-lg bg-white p-4 shadow-sm dark:bg-white/5">
        <h2 className="text-xl font-black">Pending Shop Approvals</h2>
        <div className="mt-3 grid gap-3">
          {shops.map((shop) => (
            <div key={shop._id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-black/10 p-3 dark:border-white/10">
              <div>
                <p className="font-black">{shop.shopName}</p>
                <p className="text-sm text-black/60 dark:text-white/60">{shop.collegeName} - {shop.location}</p>
              </div>
              <div className="flex gap-2">
                <button className="btn-primary" onClick={() => decide(shop._id, "approved")}>Approve</button>
                <button className="btn-soft" onClick={() => decide(shop._id, "rejected")}>Reject</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6 rounded-lg bg-white p-4 shadow-sm dark:bg-white/5">
        <h2 className="text-xl font-black">Approved Shops</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="text-black/55 dark:text-white/55">
              <tr><th>Shop ID</th><th>Shop</th><th>Owner</th><th>College</th><th>Location</th><th>Phone</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {approvedShops.map((shop) => (
                <tr key={shop._id} className="border-t border-black/10 dark:border-white/10">
                  <td className="py-3 font-black">{shop.shopId}</td>
                  <td>{shop.shopName}</td>
                  <td>{shop.ownerName}</td>
                  <td>{shop.collegeName}</td>
                  <td>{shop.location}</td>
                  <td>{shop.phone}</td>
                  <td><StatusPill value={shop.status} /></td>
                  <td className="flex gap-2 py-2">
                    <button className="btn-soft py-1" onClick={() => decide(shop._id, "rejected")}>Disapprove</button>
                    <button className="btn-soft py-1" onClick={() => removeShop(shop._id)}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-6 rounded-lg bg-white p-4 shadow-sm dark:bg-white/5">
        <h2 className="text-xl font-black">File Privacy Automation</h2>
        <p className="mt-2 text-sm text-black/60 dark:text-white/60">
          Uploaded PDFs stay available until the shop marks the order Completed. The cleanup job then removes expired files from storage, with 24-hour expiry as a fallback.
        </p>
      </section>

      <section className="mt-6 rounded-lg bg-white p-4 shadow-sm dark:bg-white/5">
        <h2 className="text-xl font-black">Recent System Activity</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead><tr><th>Token</th><th>Student</th><th>Shop</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>
              {dashboard.recentOrders.map((order) => (
                <tr key={order._id} className="border-t border-black/10 dark:border-white/10">
                  <td className="py-3 font-black">{order.token}</td>
                  <td>{order.student?.name}</td>
                  <td>{order.shop?.shopName}</td>
                  <td>Rs {order.totalAmount}</td>
                  <td><StatusPill value={order.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </Shell>
  );
}

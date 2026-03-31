import { useEffect, useState } from "react";

import http from "../api/http.js";
import AdminPageHeader from "../components/AdminPageHeader.jsx";
import StatCard from "../components/StatCard.jsx";

const DashboardPage = () => {
  const [metrics, setMetrics] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await http.get("/admin/dashboard");
        setMetrics(data.metrics);
        setRecentOrders(data.recentOrders);
      } catch (requestError) {
        setMetrics(null);
        setRecentOrders([]);
        setError(requestError.response?.data?.message || "Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <section className="space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center text-base font-medium text-[#64748b] shadow-md">
          Loading dashboard...
        </div>
      </section>
    );
  }

  if (error || !metrics) {
    return (
      <section className="space-y-6">
        <div className="rounded-2xl border border-red-100 bg-red-50 px-6 py-10 text-center text-base font-medium text-red-600 shadow-md">
          {error || "Unable to load dashboard data."}
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <AdminPageHeader
        title="Operations dashboard"
        description="Track customers, menus, orders, and revenue across the QuickBite network."
        badge="Live view"
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Customers" value={metrics.users} />
        <StatCard label="Restaurants" value={metrics.restaurants} />
        <StatCard label="Menu items" value={metrics.menuItems} />
        <StatCard label="Orders" value={metrics.orders} />
        <StatCard label="Revenue" value={`Rs. ${metrics.totalRevenue.toFixed(2)}`} />
      </div>

      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-md">
        <div className="mb-5 space-y-2">
          <h2 className="text-2xl font-semibold text-[#1e293b]">Recent orders</h2>
          <p className="text-sm text-[#64748b]">A quick view of the latest order activity across the platform.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase tracking-[0.18em] text-[#64748b]">
              <tr>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Restaurant</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Total</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order._id} className="border-b border-slate-100 last:border-b-0">
                  <td className="px-4 py-4 font-medium text-[#1e293b]">{order.user?.name}</td>
                  <td className="px-4 py-4 text-[#64748b]">{order.restaurant?.name}</td>
                  <td className="px-4 py-4">
                    <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-[#1e293b]">
                      {order.status.replaceAll("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-4 font-semibold text-[#1e293b]">Rs. {order.totalAmount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};

export default DashboardPage;

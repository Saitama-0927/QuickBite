import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import http from "../api/http.js";
import AdminPageHeader from "../components/AdminPageHeader.jsx";

const ORDER_STATUSES = [
  "placed",
  "confirmed",
  "preparing",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

const selectClassName =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-[#1e293b] outline-none transition focus:border-red-300 focus:bg-white focus:ring-4 focus:ring-red-100";

const paymentBadgeClassNames = {
  pending: "bg-amber-50 text-amber-700",
  paid: "bg-emerald-50 text-emerald-700",
  failed: "bg-red-50 text-red-700",
};

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusUpdatingId, setStatusUpdatingId] = useState("");
  const [paymentUpdatingId, setPaymentUpdatingId] = useState("");

  const fetchOrders = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await http.get("/orders/admin/all");
      setOrders(data.orders);
    } catch (requestError) {
      setOrders([]);
      setError(requestError.response?.data?.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateOrderInState = (updatedOrder) => {
    setOrders((current) =>
      current.map((order) => (order._id === updatedOrder._id ? { ...order, ...updatedOrder } : order)),
    );
  };

  const updateStatus = async (id, status) => {
    setStatusUpdatingId(id);
    try {
      const { data } = await http.put(`/orders/admin/${id}/status`, { status });
      updateOrderInState(data.order);
      toast.success("Order status updated.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to update order status.");
    } finally {
      setStatusUpdatingId("");
    }
  };

  const updatePaymentStatus = async (id, paymentStatus) => {
    setPaymentUpdatingId(id);
    try {
      const { data } = await http.put(`/orders/${id}/payment`, { paymentStatus });
      updateOrderInState(data.order);
      toast.success("Payment status updated.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to update payment status.");
    } finally {
      setPaymentUpdatingId("");
    }
  };

  return (
    <section className="space-y-6">
      <AdminPageHeader
        title="Orders"
        description="Track all incoming orders and update delivery and payment progress from one responsive operations table."
        badge={`${orders.length} orders`}
      />

      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-md sm:p-8">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-10 text-center text-[#64748b]">
            Loading orders...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-100 bg-red-50 px-6 py-10 text-center text-red-600">
            {error}
          </div>
        ) : orders.length ? (
          <div className="overflow-hidden">
            <table className="w-full table-fixed text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase tracking-[0.18em] text-[#64748b]">
                <tr>
                  <th className="w-36 px-4 py-3 font-semibold">Customer</th>
                  <th className="w-28 px-4 py-3 font-semibold">Restaurant</th>
                  <th className="px-4 py-3 font-semibold">Items</th>
                  <th className="w-24 px-4 py-3 font-semibold">Payment</th>
                  <th className="w-40 px-4 py-3 font-semibold">Payment status</th>
                  <th className="w-40 px-4 py-3 font-semibold">Status</th>
                  <th className="w-24 px-4 py-3 font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const isStatusUpdating = statusUpdatingId === order._id;
                  const isPaymentUpdating = paymentUpdatingId === order._id;

                  return (
                    <tr key={order._id} className="border-b border-slate-100 last:border-b-0">
                      <td className="px-4 py-4">
                        <div className="min-w-0 space-y-1">
                          <div className="truncate font-semibold text-[#1e293b]">{order.user?.name}</div>
                          <div className="truncate text-xs text-[#64748b]">{order.user?.email}</div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-[#64748b]">
                        <div className="truncate">{order.restaurant?.name}</div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="space-y-1 text-xs text-[#64748b]">
                          {order.items.slice(0, 2).map((item) => (
                            <div key={`${order._id}-${item.menuItem}`}>
                              {item.quantity} x {item.name}
                            </div>
                          ))}
                          {order.items.length > 2 ? <div>+{order.items.length - 2} more items</div> : null}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="space-y-1">
                          <div className="font-semibold text-[#1e293b]">{order.paymentMethod.toUpperCase()}</div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-3">
                          <span
                            className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold uppercase ${
                              paymentBadgeClassNames[order.paymentStatus] || "bg-slate-100 text-[#64748b]"
                            }`}
                          >
                            {order.paymentStatus}
                          </span>
                          <button
                            className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                            disabled={order.paymentStatus === "paid" || isPaymentUpdating}
                            onClick={() => updatePaymentStatus(order._id, "paid")}
                          >
                            {isPaymentUpdating ? "Updating..." : "Mark as Paid"}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <select
                          className={selectClassName}
                          value={order.status}
                          disabled={isStatusUpdating}
                          onChange={(event) => updateStatus(order._id, event.target.value)}
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status.replaceAll("_", " ")}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-4 font-semibold text-[#1e293b]">Rs. {order.totalAmount}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center text-[#64748b]">
            No orders yet. Incoming orders will appear here.
          </div>
        )}
      </div>
    </section>
  );
};

export default OrdersPage;

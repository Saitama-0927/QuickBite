import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import http from "../api/http.js";
import { useAuth } from "../context/AuthContext.jsx";

const ActiveOrders = () => {
  const { user } = useAuth();
  const [activeOrders, setActiveOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  useEffect(() => {
    const fetchActiveOrders = async () => {
      try {
        setLoading(true);
        const { data } = await http.get("/delivery/my-deliveries");
        // Filter only active orders (waiting_for_delivery or out_for_delivery)
        const active = data.orders.filter((order) =>
          ["waiting_for_delivery", "out_for_delivery"].includes(order.status)
        );
        setActiveOrders(active);
      } catch (error) {
        const message = error.response?.data?.message || "Failed to load active orders";
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchActiveOrders();
    // Auto-refresh every 5 seconds
    const interval = setInterval(fetchActiveOrders, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      setUpdatingOrderId(orderId);
      await http.put(`/delivery/${orderId}/status`, { status: newStatus });

      const statusMessages = {
        out_for_delivery: "Order picked up! You're on the way.",
        delivered: "Order delivered successfully!",
        cancelled: "Order cancelled.",
      };

      toast.success(statusMessages[newStatus] || "Status updated");

      // Remove from active orders
      setActiveOrders(activeOrders.filter((order) => order._id !== orderId));
    } catch (error) {
      const message = error.response?.data?.message || "Failed to update status";
      toast.error(message);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const getNextActions = (status) => {
    const actions = {
      waiting_for_delivery: [
        { label: "Picked Up", status: "out_for_delivery" },
        { label: "Cancel", status: "cancelled" },
      ],
      out_for_delivery: [
        { label: "Mark as Delivered", status: "delivered" },
        { label: "Cancel", status: "cancelled" },
      ],
    };
    return actions[status] || [];
  };

  const getStatusBadgeColor = (status) => {
    const colors = {
      waiting_for_delivery: "bg-yellow-100 text-yellow-800",
      out_for_delivery: "bg-blue-100 text-blue-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        </div>
        <p className="mt-4 text-gray-600">Loading active orders...</p>
      </div>
    );
  }

  if (activeOrders.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-12 text-center">
        <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="text-gray-600 mb-2 font-semibold text-lg">No active orders</p>
        <p className="text-sm text-gray-500">Accept an order from available orders to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {activeOrders.map((order) => (
        (() => {
          const customerPhone = order.user?.phone || order.deliveryAddress?.phone || "";
          return (
        <div key={order._id} className="bg-white rounded-lg shadow hover:shadow-md transition p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Order #{order._id.slice(-8).toUpperCase()}
              </h3>
              <p className="text-sm text-gray-600">
                Restaurant: {order.restaurant?.name}
              </p>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadgeColor(order.status)}`}>
              {order.status.replace(/_/g, " ")}
            </span>
          </div>

          {/* Customer Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 p-4 bg-blue-50 rounded-lg">
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-1">Customer Name</p>
              <p className="text-lg font-bold text-gray-900">{order.user?.name}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-1">Customer Phone</p>
              <p className="text-lg font-bold text-gray-900">
                <a href={`tel:${customerPhone}`} className="text-blue-600 hover:text-blue-700">
                  📞 {customerPhone || "Not provided"}
                </a>
              </p>
            </div>
          </div>

          {/* Delivery Address */}
          <div className="mb-4 p-4 bg-red-50 rounded-lg">
            <p className="text-sm font-semibold text-gray-700 mb-2">Delivery Address</p>
            <p className="font-semibold text-gray-900">
              {order.deliveryAddress?.fullName}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              {order.deliveryAddress?.street}
            </p>
            <p className="text-sm text-gray-600">
              {order.deliveryAddress?.city}, {order.deliveryAddress?.state} {order.deliveryAddress?.postalCode}
            </p>
            {order.deliveryAddress?.landmark && (
              <p className="text-sm text-gray-600">
                Landmark: {order.deliveryAddress.landmark}
              </p>
            )}
          </div>

          {/* Items */}
          <div className="border-t pt-4 mb-4">
            <p className="text-sm font-semibold text-gray-700 mb-2">Items ({order.items?.length})</p>
            <div className="space-y-2">
              {order.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{item.quantity}x {item.name}</p>
                    <p className="text-xs text-gray-500">₹{item.unitPrice} each</p>
                  </div>
                  <p className="text-sm font-semibold text-gray-900">₹{item.unitPrice * item.quantity}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="bg-gray-50 p-4 rounded-lg mb-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal</span>
                <span>₹{order.subtotal}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Tax</span>
                <span>₹{order.taxAmount}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Delivery Fee</span>
                <span>₹{order.deliveryFee}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-gray-900 border-t pt-2">
                <span>Total</span>
                <span>₹{order.totalAmount}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            {getNextActions(order.status).map((action) => (
              <button
                key={action.status}
                onClick={() => handleStatusUpdate(order._id, action.status)}
                disabled={updatingOrderId === order._id}
                className={`flex-1 px-4 py-2 rounded-lg text-white font-medium transition disabled:bg-gray-400 disabled:cursor-not-allowed ${
                  action.status === "cancelled"
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {updatingOrderId === order._id ? "Updating..." : action.label}
              </button>
            ))}
          </div>

          {order.assignedAt && (
            <div className="mt-4 text-xs text-gray-500 text-center">
              Accepted: {new Date(order.assignedAt).toLocaleString()}
            </div>
          )}
        </div>
          );
        })()
      ))}
    </div>
  );
};

export default ActiveOrders;

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

import http from "../api/http.js";
import PageContainer from "../components/PageContainer.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const MyDeliveriesPage = () => {
  const { user } = useAuth();
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  useEffect(() => {
    const fetchMyDeliveries = async () => {
      try {
        setLoading(true);
        const { data } = await http.get("/delivery/my-deliveries");
        setDeliveries(data.orders);
      } catch (error) {
        const message = error.response?.data?.message || "Failed to load deliveries";
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchMyDeliveries();
  }, []);

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      setUpdatingOrderId(orderId);
      const { data } = await http.put(`/delivery/${orderId}/status`, { status: newStatus });
      
      const statusMessages = {
        out_for_delivery: "Order picked up! You're on the way.",
        delivered: "Order delivered successfully!",
        cancelled: "Order cancelled.",
      };
      
      toast.success(statusMessages[newStatus] || "Status updated");
      
      // If order is completed (delivered or cancelled), remove from list
      if (newStatus === "delivered" || newStatus === "cancelled") {
        setDeliveries(deliveries.filter((delivery) => delivery._id !== orderId));
        toast.success("You can now accept new orders!");
      } else {
        // Update the delivery in the list
        setDeliveries(
          deliveries.map((delivery) =>
            delivery._id === orderId ? { ...delivery, status: newStatus } : delivery
          )
        );
      }
    } catch (error) {
      const message = error.response?.data?.message || "Failed to update status";
      toast.error(message);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const getStatusBadgeColor = (status) => {
    const colors = {
      waiting_for_delivery: "bg-yellow-100 text-yellow-800",
      out_for_delivery: "bg-blue-100 text-blue-800",
      delivered: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getNextActions = (status) => {
    const actions = {
      waiting_for_delivery: [
        { label: "Picked Up", status: "out_for_delivery" },
        { label: "Cancel", status: "cancelled" },
      ],
      out_for_delivery: [
        { label: "Deliver", status: "delivered" },
        { label: "Cancel", status: "cancelled" },
      ],
      delivered: [],
      cancelled: [],
    };
    return actions[status] || [];
  };

  return (
    <PageContainer>
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">My Deliveries</h1>
            <p className="text-gray-600">
              You have {deliveries.length} assigned deliveries
            </p>
            <div className="mt-4">
              <Link
                to="/delivery"
                className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Find More Orders
              </Link>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
              </div>
              <p className="mt-4 text-gray-600">Loading deliveries...</p>
            </div>
          ) : deliveries.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <p className="text-gray-600 mb-4">You don't have any assigned deliveries</p>
              <Link to="/delivery" className="text-blue-600 hover:text-blue-700 font-semibold">
                Find and accept orders →
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {deliveries.map((delivery) => (
                <div key={delivery._id} className="bg-white rounded-lg shadow hover:shadow-md transition p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Order #{delivery._id.slice(-8).toUpperCase()}
                      </h3>
                      <p className="text-sm text-gray-600">
                        From: {delivery.restaurant?.name}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadgeColor(delivery.status)}`}>
                      {delivery.status.replace(/_/g, " ")}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Customer Details</p>
                      <p className="font-semibold text-gray-900">{delivery.user?.name}</p>
                      <p className="text-sm text-gray-600">📞 {delivery.user?.phone}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Delivery Address</p>
                      <p className="font-semibold text-gray-900">
                        {delivery.deliveryAddress?.street}
                      </p>
                      <p className="text-sm text-gray-600">
                        {delivery.deliveryAddress?.city}, {delivery.deliveryAddress?.state} {delivery.deliveryAddress?.postalCode}
                      </p>
                    </div>
                  </div>

                  <div className="border-t pt-4 mb-4">
                    <p className="text-sm text-gray-600 mb-2">Items ({delivery.items?.length})</p>
                    <div className="text-sm text-gray-700 space-y-1">
                      {delivery.items?.map((item, idx) => (
                        <p key={idx}>
                          <span className="font-medium">{item.quantity}x</span> {item.name} - ₹{item.unitPrice}
                        </p>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-gray-600">Total Amount</p>
                      <p className="text-xl font-bold text-gray-900">₹{delivery.totalAmount}</p>
                    </div>
                    <div className="flex gap-2">
                      {getNextActions(delivery.status).map((action) => (
                        <button
                          key={action.status}
                          onClick={() => handleStatusUpdate(delivery._id, action.status)}
                          disabled={updatingOrderId === delivery._id}
                          className={`px-4 py-2 rounded-lg text-white font-medium transition disabled:bg-gray-400 disabled:cursor-not-allowed ${
                            action.status === "cancelled"
                              ? "bg-red-600 hover:bg-red-700"
                              : "bg-green-600 hover:bg-green-700"
                          }`}
                        >
                          {updatingOrderId === delivery._id ? "Updating..." : action.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {delivery.assignedAt && (
                    <div className="mt-4 text-xs text-gray-500">
                      Assigned at: {new Date(delivery.assignedAt).toLocaleString()}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageContainer>
  );
};

export default MyDeliveriesPage;

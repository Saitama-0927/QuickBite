import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import http from "../api/http.js";
import ActiveOrders from "../components/ActiveOrders.jsx";
import PageContainer from "../components/PageContainer.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const DeliveryDashboardPage = () => {
  const { user } = useAuth();
  const [availableOrders, setAvailableOrders] = useState([]);
  const [activeOrdersCount, setActiveOrdersCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [acceptingOrderId, setAcceptingOrderId] = useState(null);
  const [currentTab, setCurrentTab] = useState("active"); // Start with active orders tab
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setMessage("");

        // Fetch available orders
        const availableResponse = await http.get("/delivery/available-orders");
        setAvailableOrders(availableResponse.data.orders);
        if (availableResponse.data.message) {
          setMessage(availableResponse.data.message);
        }

        // Fetch active orders count
        const myDeliveriesResponse = await http.get("/delivery/my-deliveries");
        const activeCount = myDeliveriesResponse.data.orders.filter((order) =>
          ["waiting_for_delivery", "out_for_delivery"].includes(order.status)
        ).length;
        setActiveOrdersCount(activeCount);
      } catch (error) {
        const message = error.response?.data?.message || "Failed to load orders";
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();

    // Auto-refresh every 5 seconds
    const interval = setInterval(fetchOrders, 5000);

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, []);

  const handleAcceptOrder = async (orderId) => {
    try {
      setAcceptingOrderId(orderId);
      await http.post(`/delivery/${orderId}/accept`);
      toast.success("Order accepted! Check the Active Orders tab.");

      // Refresh data and switch to active orders tab
      setAvailableOrders(availableOrders.filter((order) => order._id !== orderId));
      setActiveOrdersCount(activeOrdersCount + 1);
      setCurrentTab("active");
    } catch (error) {
      const message = error.response?.data?.message || "Failed to accept order";
      toast.error(message);
    } finally {
      setAcceptingOrderId(null);
    }
  };

  const handleTabSwitch = (tab) => {
    // If trying to switch to available orders and there are active orders, show message
    if (tab === "available" && activeOrdersCount > 0) {
      toast.error("Complete your accepted order first before accepting new orders");
      return;
    }
    setCurrentTab(tab);
  };

  const tabClassName = (tab) =>
    `px-6 py-3 font-medium transition ${
      currentTab === tab
        ? "border-b-2 border-blue-600 text-blue-600"
        : "text-gray-600 hover:text-gray-900"
    }`;

  return (
    <PageContainer>
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-5xl mx-auto px-4">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Delivery Dashboard</h1>
            <p className="text-gray-600 text-lg">
              Manage your deliveries and find new orders
            </p>
          </div>

          {/* Tabs */}
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="flex border-b border-gray-200">
              <button
                onClick={() => handleTabSwitch("active")}
                className={tabClassName("active")}
              >
                <span className="flex items-center gap-2">
                  Active Orders
                  {activeOrdersCount > 0 && (
                    <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-blue-600 text-white text-xs font-bold">
                      {activeOrdersCount}
                    </span>
                  )}
                </span>
              </button>
              <button
                onClick={() => handleTabSwitch("available")}
                className={tabClassName("available")}
              >
                <span className="flex items-center gap-2">
                  Available Orders
                  {availableOrders.length > 0 && (
                    <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-green-600 text-white text-xs font-bold">
                      {availableOrders.length}
                    </span>
                  )}
                </span>
              </button>
            </div>

            {/* Tab Content */}
            <div className="p-6">
              {currentTab === "active" && <ActiveOrders />}

              {currentTab === "available" && (
                <>
                  {loading ? (
                    <div className="text-center py-12">
                      <div className="inline-block">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
                      </div>
                      <p className="mt-4 text-gray-600">Loading orders...</p>
                    </div>
                  ) : availableOrders.length === 0 ? (
                    <div className="bg-gray-50 rounded-lg p-12 text-center">
                      {message ? (
                        <>
                          <svg className="w-12 h-12 text-green-600 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          <p className="text-gray-600 mb-2 font-semibold text-lg">{message}</p>
                          <p className="text-sm text-gray-500">Complete your active delivery to see new orders.</p>
                        </>
                      ) : (
                        <>
                          <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <p className="text-gray-600 mb-2 font-semibold text-lg">No orders available right now</p>
                          <p className="text-sm text-gray-500">Page refreshes automatically every 5 seconds.</p>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {availableOrders.map((order) => (
                        <div key={order._id} className="bg-gray-50 rounded-lg shadow hover:shadow-md transition p-6">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">
                                Order #{order._id.slice(-8).toUpperCase()}
                              </h3>
                              <p className="text-sm text-gray-600">
                                Restaurant: {order.restaurant?.name}
                              </p>
                            </div>
                            <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
                              {order.status.replace(/_/g, " ")}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-4 mb-4">
                            <div>
                              <p className="text-sm text-gray-600">Customer</p>
                              <p className="font-semibold text-gray-900">{order.user?.name}</p>
                              <p className="text-sm text-gray-600">📞 {order.user?.phone}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Delivery Address</p>
                              <p className="font-semibold text-gray-900">
                                {order.deliveryAddress?.street}
                              </p>
                              <p className="text-sm text-gray-600">
                                {order.deliveryAddress?.city}
                              </p>
                            </div>
                          </div>

                          <div className="border-t pt-4 mb-4">
                            <p className="text-sm text-gray-600 mb-2">Items ({order.items?.length})</p>
                            <div className="text-sm text-gray-700">
                              {order.items?.map((item, idx) => (
                                <p key={idx}>
                                  {item.quantity}x {item.name} - ₹{item.unitPrice}
                                </p>
                              ))}
                            </div>
                          </div>

                          <div className="flex justify-between items-center">
                            <div>
                              <p className="text-sm text-gray-600">Total Amount</p>
                              <p className="text-xl font-bold text-gray-900">₹{order.totalAmount}</p>
                            </div>
                            <button
                              onClick={() => handleAcceptOrder(order._id)}
                              disabled={acceptingOrderId === order._id}
                              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
                            >
                              {acceptingOrderId === order._id ? "Accepting..." : "Accept Order"}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  );
};

export default DeliveryDashboardPage;

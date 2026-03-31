import { useEffect, useState } from "react";

import Badge from "../components/Badge.jsx";
import Button from "../components/Button.jsx";
import Card from "../components/Card.jsx";
import EmptyState from "../components/EmptyState.jsx";
import PageContainer from "../components/PageContainer.jsx";
import SectionHeader from "../components/SectionHeader.jsx";
import http from "../api/http.js";
import downloadInvoice from "../utils/downloadInvoice.js";

const orderStatusToneMap = {
  pending: "yellow",
  placed: "yellow",
  confirmed: "blue",
  preparing: "blue",
  waiting_for_delivery: "yellow",
  out_for_delivery: "blue",
  delivered: "green",
  cancelled: "red",
};

const paymentToneMap = {
  pending: "yellow",
  paid: "green",
  failed: "red",
};

const formatStatus = (value = "") => value.replaceAll("_", " ");

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await http.get("/orders/my-orders");
        setOrders(data.orders);
      } catch (requestError) {
        setOrders([]);
        setError(requestError.response?.data?.message || "Unable to load your orders right now.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  return (
    <PageContainer className="space-y-6">
      <SectionHeader
        eyebrow="Order history"
        title="Your orders"
        subtitle="Track recent purchases, delivery progress, and payment status in one clean view."
      />

      {loading ? <Card className="p-6 text-sm text-gray-600">Loading orders...</Card> : null}

      {!loading && error ? (
        <Card className="border-red-100 bg-red-50 p-6 text-sm font-medium text-red-600">{error}</Card>
      ) : null}

      {!loading && !error && !orders.length ? (
        <EmptyState
          title="No orders yet"
          description="Your completed and upcoming orders will appear here once you place one."
        />
      ) : null}

      {!loading && !error && orders.length ? (
        <div className="grid gap-4">
          {orders.map((order) => (
            <Card key={order._id} className="space-y-4 p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-semibold text-gray-800">
                      {order.restaurant?.name || "QuickBite partner"}
                    </h3>
                    <Badge tone={orderStatusToneMap[order.status] || "gray"}>{formatStatus(order.status)}</Badge>
                    <Badge tone={paymentToneMap[order.paymentStatus] || "gray"}>
                      {order.paymentStatus?.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600">
                    {new Date(order.createdAt).toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="text-left lg:text-right">
                  <p className="text-xs font-medium uppercase tracking-[0.12em] text-gray-500">Order amount</p>
                  <p className="mt-1 text-2xl font-bold text-gray-800">Rs. {order.totalAmount}</p>
                </div>
              </div>

              {/* Delivery Partner Status */}
              {order.status === "waiting_for_delivery" && !order.deliveryPerson ? (
                <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-4">
                  <p className="flex items-center gap-2 text-sm font-medium text-yellow-800">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                    </svg>
                    Waiting for delivery partner to accept the order
                  </p>
                </div>
              ) : null}

              {/* Delivery Partner Details */}
              {order.deliveryPerson ? (
                <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
                  <p className="text-xs font-medium uppercase tracking-[0.12em] text-blue-600 mb-2">
                    Delivery Partner Details
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700">{order.deliveryPerson.name}</p>
                      <p className="text-sm text-gray-600">📞 {order.deliveryPerson.phone}</p>
                    </div>
                    <div className="text-right">
                      {order.assignedAt && (
                        <p className="text-xs text-gray-600">
                          Assigned: {new Date(order.assignedAt).toLocaleString("en-IN")}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="grid gap-4 rounded-xl bg-gray-50 p-4 md:grid-cols-[minmax(0,1fr)_220px]">
                <div className="space-y-3">
                  <p className="text-xs font-medium uppercase tracking-[0.12em] text-gray-500">Items</p>
                  <div className="grid gap-2">
                    {order.items.map((item) => (
                      <div
                        key={item.menuItem}
                        className="flex items-center justify-between gap-4 rounded-lg bg-white px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-gray-800">{item.name}</p>
                          <p className="text-xs text-gray-500">Qty {item.quantity}</p>
                        </div>
                        <p className="shrink-0 text-sm font-medium text-gray-600">
                          Rs. {item.unitPrice * item.quantity}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-medium uppercase tracking-[0.12em] text-gray-500">Summary</p>
                  <div className="space-y-2 rounded-lg bg-white p-4">
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span>Payment</span>
                      <span className="font-medium text-gray-800">{order.paymentMethod?.toUpperCase()}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span>Tax</span>
                      <span>Rs. {order.taxAmount}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span>Delivery</span>
                      <span>Rs. {order.deliveryFee}</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-gray-200 pt-2 text-sm font-semibold text-gray-800">
                      <span>Total</span>
                      <span>Rs. {order.totalAmount}</span>
                    </div>
                  </div>
                  <Button variant="secondary" onClick={() => downloadInvoice(order)} fullWidth>
                    Download invoice
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : null}
    </PageContainer>
  );
};

export default OrdersPage;

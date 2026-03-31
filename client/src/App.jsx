import { Navigate, Route, Routes } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute.jsx";
import RoleProtectedRoute from "./components/RoleProtectedRoute.jsx";
import DeliveryLayout from "./layouts/DeliveryLayout.jsx";
import MainLayout from "./layouts/MainLayout.jsx";
import CartPage from "./pages/CartPage.jsx";
import CheckoutPage from "./pages/CheckoutPage.jsx";
import DeliveryDashboardPage from "./pages/DeliveryDashboardPage.jsx";
import DeliveryPersonRegisterPage from "./pages/DeliveryPersonRegisterPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import OrdersPage from "./pages/OrdersPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import RestaurantPage from "./pages/RestaurantPage.jsx";

const App = () => (
  <Routes>
    <Route element={<MainLayout />}>
      <Route path="/" element={<HomePage />} />
      <Route path="/restaurants/:slug" element={<RestaurantPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/delivery-partner/register" element={<DeliveryPersonRegisterPage />} />
      <Route
        path="/cart"
        element={
          <ProtectedRoute allowedRoles={["customer", "admin"]}>
            <CartPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/checkout"
        element={
          <ProtectedRoute allowedRoles={["customer", "admin"]}>
            <CheckoutPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/orders"
        element={
          <ProtectedRoute allowedRoles={["customer", "admin"]}>
            <OrdersPage />
          </ProtectedRoute>
        }
      />
      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Route>

    {/* Delivery Person Layout - Only shows available orders screen */}
    <Route element={<DeliveryLayout />}>
      <Route
        path="/delivery"
        element={
          <RoleProtectedRoute requiredRole="delivery_person">
            <DeliveryDashboardPage />
          </RoleProtectedRoute>
        }
      />
    </Route>
  </Routes>
);

export default App;

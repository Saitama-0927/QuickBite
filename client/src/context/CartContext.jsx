import { createContext, useContext, useEffect, useState } from "react";

import http from "../api/http.js";
import { useAuth } from "./AuthContext.jsx";

const CartContext = createContext(null);
const DEFAULT_CART_STATE = {
  cartItems: [],
  summary: {
    subtotal: 0,
    deliveryFee: 0,
    taxAmount: 0,
    totalAmount: 0,
    restaurant: null,
  },
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [cart, setCart] = useState(DEFAULT_CART_STATE);
  const [loading, setLoading] = useState(false);

  const refreshCart = async ({ suppressErrors = false } = {}) => {
    if (!isAuthenticated) {
      setCart(DEFAULT_CART_STATE);
      return;
    }

    setLoading(true);
    try {
      const { data } = await http.get("/cart");
      setCart(data);
      return data;
    } catch (error) {
      if ([400, 401, 404].includes(error.response?.status)) {
        setCart(DEFAULT_CART_STATE);
      }

      if (!suppressErrors) {
        throw error;
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      refreshCart({ suppressErrors: true });
    }
  }, [isAuthenticated, authLoading]);

  const addToCart = async (menuItemId, quantity = 1) => {
    const { data } = await http.post("/cart", { menuItemId, quantity });
    setCart(data);
  };

  const updateQuantity = async (itemId, quantity) => {
    const { data } = await http.put(`/cart/${itemId}`, { quantity });
    setCart(data);
  };

  const removeItem = async (itemId) => {
    const { data } = await http.delete(`/cart/${itemId}`);
    setCart(data);
  };

  const clearCart = async () => {
    await http.delete("/cart");
    setCart(DEFAULT_CART_STATE);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems: cart.cartItems,
        summary: cart.summary,
        loading,
        refreshCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);

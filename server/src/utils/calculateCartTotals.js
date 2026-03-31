const getCartSummary = (cartItems) => {
  if (!cartItems.length) {
    throw new Error("Your cart is empty");
  }

  const hasInvalidItems = cartItems.some(
    (item) => !item?.menuItem?._id || !item?.menuItem?.restaurant?._id,
  );

  if (hasInvalidItems) {
    throw new Error("Your cart contains unavailable items");
  }

  const restaurantId = String(cartItems[0].menuItem.restaurant._id);
  const sameRestaurant = cartItems.every(
    (item) => String(item.menuItem.restaurant._id) === restaurantId,
  );

  if (!sameRestaurant) {
    throw new Error("All cart items must belong to the same restaurant");
  }

  const subtotal = cartItems.reduce(
    (sum, item) =>
      sum +
      (item.menuItem.discountPrice || item.menuItem.price) * Number(item.quantity),
    0,
  );

  const deliveryFee =
    cartItems[0].menuItem.restaurant.deliveryFee ||
    Number(process.env.DEFAULT_DELIVERY_FEE || 49);
  const taxRate = Number(process.env.TAX_RATE || 0.05);
  const taxAmount = Number((subtotal * taxRate).toFixed(2));
  const totalAmount = Number((subtotal + deliveryFee + taxAmount).toFixed(2));

  return {
    restaurant: cartItems[0].menuItem.restaurant,
    subtotal,
    deliveryFee,
    taxAmount,
    totalAmount,
  };
};

export default getCartSummary;

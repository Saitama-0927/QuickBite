const isValidCartItem = (item) => Boolean(item?.menuItem?._id && item?.menuItem?.restaurant?._id);

const toCartRecord = (item) => ({
  menuItem: item.menuItem._id,
  quantity: Number(item.quantity),
});

export const getValidCartItems = (cartItems) => cartItems.filter(isValidCartItem);

export const sanitizePopulatedCartItems = async (user) => {
  const validCartItems = getValidCartItems(user.cartItems);

  if (validCartItems.length === user.cartItems.length) {
    return validCartItems;
  }

  user.cartItems = validCartItems.map(toCartRecord);
  await user.save();
  await user.populate({
    path: "cartItems.menuItem",
    populate: { path: "restaurant", model: "Restaurant" },
  });

  return getValidCartItems(user.cartItems);
};

export default sanitizePopulatedCartItems;

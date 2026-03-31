import { useMemo } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

import Button from "../components/Button.jsx";
import Card from "../components/Card.jsx";
import PageContainer from "../components/PageContainer.jsx";
import SectionHeader from "../components/SectionHeader.jsx";
import { useCart } from "../context/CartContext.jsx";
import { quantitySchema, validateCartItems } from "../validation/orderSchema.js";

const CartPage = () => {
  const { cartItems, summary, updateQuantity, removeItem, clearCart } = useCart();
  const cartValidation = useMemo(() => validateCartItems(cartItems), [cartItems]);

  if (!cartItems.length) {
    return (
      <PageContainer>
        <Card className="p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-800">Your cart is empty</h1>
          <p className="mt-3 text-sm text-gray-600">Add something delicious from a restaurant to get started.</p>
          <Link
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-red-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-red-600"
            to="/"
          >
            Browse restaurants
          </Link>
        </Card>
      </PageContainer>
    );
  }

  const invalidCartMessage = cartValidation.duplicateItemIds.length
    ? "Your cart has duplicate items. Remove the extras before checkout."
    : cartValidation.invalidQuantityIds.length
      ? "One or more items have an invalid quantity. Update the quantities before checkout."
      : "";

  const handleQuantityChange = async (itemId, nextQuantity) => {
    const parsed = quantitySchema.safeParse(Number(nextQuantity));

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Quantity is invalid.");
      return;
    }

    try {
      await updateQuantity(itemId, parsed.data);
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to update cart quantity.");
    }
  };

  const handleRemove = async (itemId) => {
    try {
      await removeItem(itemId);
      toast.success("Item removed from your cart.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to remove item.");
    }
  };

  const handleClearCart = async () => {
    try {
      await clearCart();
      toast.success("Cart cleared.");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to clear cart.");
    }
  };

  const handleCheckoutAttempt = (event) => {
    if (cartValidation.hasIssues) {
      event.preventDefault();
      toast.error(invalidCartMessage || "Resolve cart issues before checkout.");
    }
  };

  return (
    <PageContainer className="space-y-6">
      <SectionHeader
        eyebrow="Cart"
        title="Your cart"
        subtitle={summary.restaurant?.name || "Review items before checkout."}
        action={
          <Button variant="secondary" onClick={handleClearCart}>
            Clear cart
          </Button>
        }
      />

      {cartValidation.hasIssues ? (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {invalidCartMessage}
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid gap-4">
          {cartItems.map((item) => {
            const isDuplicate = cartValidation.duplicateItemIds.includes(item._id);
            const hasInvalidQuantity = cartValidation.invalidQuantityIds.includes(item._id);

            return (
              <Card key={item._id} as="article" className="grid gap-5 p-5 sm:grid-cols-[120px_1fr]">
                <img
                  src={item.menuItem.image}
                  alt={item.menuItem.name}
                  className="h-28 w-full rounded-xl object-cover sm:h-full"
                />

                <div className="grid gap-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-2">
                      <h2 className="text-lg font-semibold text-gray-800">{item.menuItem.name}</h2>
                      <p className="text-sm text-gray-600">{item.menuItem.description}</p>
                    </div>
                    <strong className="text-lg font-bold text-gray-800">
                      Rs. {item.menuItem.discountPrice || item.menuItem.price}
                    </strong>
                  </div>

                  {(isDuplicate || hasInvalidQuantity) ? (
                    <p className="text-sm font-medium text-red-600">
                      {isDuplicate
                        ? "Duplicate cart entry detected. Remove the extra item before checkout."
                        : "Quantity must stay at 1 or more."}
                    </p>
                  ) : null}

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="inline-flex items-center gap-3 rounded-full bg-gray-100 p-1">
                      <button
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg font-semibold text-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                        onClick={() => handleQuantityChange(item._id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        -
                      </button>
                      <span className="min-w-8 text-center text-sm font-semibold text-gray-800">
                        {item.quantity}
                      </span>
                      <button
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg font-semibold text-gray-800"
                        onClick={() => handleQuantityChange(item._id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>

                    <button
                      className="text-sm font-semibold text-red-600 transition hover:text-red-700"
                      onClick={() => handleRemove(item._id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <Card as="aside" className="h-fit space-y-4 p-6">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-gray-500">Bill details</p>
            <h2 className="text-lg font-semibold text-gray-800">Order summary</h2>
          </div>

          <div className="mt-6 space-y-4 text-sm">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>Subtotal</span>
              <span>Rs. {summary.subtotal}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>Delivery fee</span>
              <span>Rs. {summary.deliveryFee}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>Tax</span>
              <span>Rs. {summary.taxAmount}</span>
            </div>
            <div className="flex items-center justify-between border-t border-gray-200 pt-4 text-base font-semibold text-gray-800">
              <span>Total</span>
              <span>Rs. {summary.totalAmount}</span>
            </div>
          </div>

          <Link
            className={`mt-2 inline-flex w-full items-center justify-center rounded-xl px-5 py-3 text-sm font-medium transition ${
              cartValidation.hasIssues
                ? "cursor-not-allowed bg-gray-200 text-gray-400"
                : "bg-red-500 text-white hover:bg-red-600"
            }`}
            to="/checkout"
            onClick={handleCheckoutAttempt}
            aria-disabled={cartValidation.hasIssues}
          >
            Continue to checkout
          </Link>
        </Card>
      </div>
    </PageContainer>
  );
};

export default CartPage;

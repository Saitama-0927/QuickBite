import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import http from "../api/http.js";
import Button from "../components/Button.jsx";
import Card from "../components/Card.jsx";
import loadRazorpay from "../api/loadRazorpay.js";
import FormWrapper from "../components/FormWrapper.jsx";
import InputField from "../components/InputField.jsx";
import PageContainer from "../components/PageContainer.jsx";
import SectionHeader from "../components/SectionHeader.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { checkoutSchema, validateCartItems } from "../validation/orderSchema.js";

const initialForm = {
  fullName: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  postalCode: "",
  landmark: "",
};

const fieldConfig = [
  { name: "fullName", label: "Full name", autoComplete: "name" },
  { name: "phone", label: "Phone number", type: "tel", inputMode: "numeric", autoComplete: "tel" },
  { name: "street", label: "Street address", autoComplete: "street-address" },
  { name: "city", label: "City", autoComplete: "address-level2" },
  { name: "state", label: "State", autoComplete: "address-level1" },
  { name: "postalCode", label: "Postal code", type: "text", inputMode: "numeric", autoComplete: "postal-code" },
  { name: "landmark", label: "Landmark (optional)" },
];

const paymentOptions = [
  {
    id: "cod",
    label: "Cash on delivery",
    description: "Pay when your order reaches you.",
  },
  {
    id: "online",
    label: "Pay online",
    description: "Complete payment securely with Razorpay.",
  },
];

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cartItems, summary, refreshCart } = useCart();
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const razorpayInstanceRef = useRef(null);
  const suppressDismissErrorRef = useRef(false);
  const isCompletingOrderRef = useRef(false);
  const cartValidation = useMemo(() => validateCartItems(cartItems), [cartItems]);

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    reset,
    formState: { errors, isValid, isSubmitting, touchedFields },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    mode: "onChange",
    defaultValues: {
      ...initialForm,
      fullName: user?.name || "",
      phone: user?.phone || "",
    },
  });

  useEffect(() => {
    reset({
      ...initialForm,
      fullName: user?.name || "",
      phone: user?.phone || "",
    });
  }, [user, reset]);

  useEffect(() => {
    if (!cartItems.length) {
      if (isCompletingOrderRef.current) {
        return;
      }

      navigate("/cart");
    }
  }, [cartItems.length, navigate]);

  useEffect(
    () => () => {
      if (typeof razorpayInstanceRef.current?.close === "function") {
        razorpayInstanceRef.current.close();
      }
    },
    [],
  );

  if (!cartItems.length) {
    return null;
  }

  const closeRazorpayCheckout = () => {
    if (typeof razorpayInstanceRef.current?.close === "function") {
      razorpayInstanceRef.current.close();
    }

    razorpayInstanceRef.current = null;
  };

  const handlePaymentMethodChange = (nextMethod) => {
    if (nextMethod === paymentMethod) {
      return;
    }

    clearErrors("root.serverError");

    if (paymentMethod === "online" && nextMethod === "cod") {
      suppressDismissErrorRef.current = true;
      closeRazorpayCheckout();
    }

    setPaymentMethod(nextMethod);
  };

  const placeCashOnDeliveryOrder = async (deliveryAddress) => {
    isCompletingOrderRef.current = true;
    await http.post("/orders/cod", { deliveryAddress });
    await refreshCart();
    toast.success("Order placed successfully.");
    navigate("/orders");
  };

  const placeOnlineOrder = async (deliveryAddress) => {
    isCompletingOrderRef.current = true;
    const scriptLoaded = await loadRazorpay();
    if (!scriptLoaded) {
      throw new Error("Razorpay checkout could not be loaded.");
    }

    const { data } = await http.post("/payments/create-order");

    await new Promise((resolve, reject) => {
      let settled = false;

      const finishResolve = () => {
        if (!settled) {
          settled = true;
          resolve();
        }
      };

      const finishReject = (message) => {
        if (!settled) {
          settled = true;
          reject(new Error(message));
        }
      };

      razorpayInstanceRef.current = new window.Razorpay({
        key: data.key,
        amount: data.order.amount,
        currency: data.order.currency,
        name: "QuickBite",
        description: "QuickBite order payment",
        order_id: data.order.id,
        handler: async (response) => {
          try {
            await http.post("/payments/verify", {
              ...response,
              deliveryAddress,
            });
            await refreshCart();
            toast.success("Payment successful. Your order is confirmed.");
            navigate("/orders");
            closeRazorpayCheckout();
            finishResolve();
          } catch (verificationError) {
            finishReject(
              verificationError.response?.data?.message || "Payment verification failed. Please try again.",
            );
          }
        },
        modal: {
          ondismiss: () => {
            if (suppressDismissErrorRef.current) {
              suppressDismissErrorRef.current = false;
              finishResolve();
              return;
            }

            finishReject("Payment was cancelled.");
          },
        },
        prefill: {
          name: deliveryAddress.fullName,
          email: user?.email,
          contact: deliveryAddress.phone,
        },
        theme: {
          color: "#ff4d4f",
        },
      });

      if (typeof razorpayInstanceRef.current?.on === "function") {
        razorpayInstanceRef.current.on("payment.failed", (event) => {
          finishReject(event.error?.description || "Payment failed. Please try again.");
        });
      }

      razorpayInstanceRef.current.open();
    });
  };

  const onSubmit = async (values) => {
    clearErrors("root.serverError");

    if (!cartItems.length) {
      const message = "Your cart is empty. Add food before checkout.";
      setError("root.serverError", { type: "manual", message });
      toast.error(message);
      navigate("/cart");
      return;
    }

    if (cartValidation.hasIssues) {
      const message =
        "Your cart has invalid items or quantities. Fix the cart before placing the order.";
      setError("root.serverError", { type: "manual", message });
      toast.error(message);
      navigate("/cart");
      return;
    }

    try {
      if (paymentMethod === "online") {
        await placeOnlineOrder(values);
      } else {
        await placeCashOnDeliveryOrder(values);
      }
    } catch (requestError) {
      isCompletingOrderRef.current = false;
      const message =
        requestError.response?.data?.message || requestError.message || "Checkout failed.";
      setError("root.serverError", { type: "server", message });
      toast.error(message);
    } finally {
      suppressDismissErrorRef.current = false;
      closeRazorpayCheckout();
    }
  };

  return (
    <PageContainer className="space-y-6">
      <SectionHeader
        eyebrow="Checkout"
        title="Delivery details"
        subtitle="Confirm your contact and address details before placing your restaurant order."
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card as="form" className="space-y-5 p-6" onSubmit={handleSubmit(onSubmit)}>
          <FormWrapper error={errors.root?.serverError?.message}>
            <div className="grid gap-5 sm:grid-cols-2">
              {fieldConfig.map((field) => (
                <InputField
                  key={field.name}
                  label={field.label}
                  type={field.type}
                  inputMode={field.inputMode}
                  autoComplete={field.autoComplete}
                  placeholder={field.label}
                  registration={register(field.name)}
                  error={errors[field.name]?.message}
                  success={touchedFields[field.name] && !errors[field.name]}
                  className={field.name === "street" || field.name === "landmark" ? "sm:col-span-2" : ""}
                />
              ))}
            </div>

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-gray-500">Payment</p>
                <h2 className="text-lg font-semibold text-gray-800">Choose your payment method</h2>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {paymentOptions.map((option) => {
                  const isSelected = paymentMethod === option.id;

                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={isSelected}
                      className={`rounded-xl border px-4 py-3 text-left text-sm transition ${
                        isSelected
                          ? "border-red-500 bg-red-50 text-red-500"
                          : "border-gray-200 bg-white text-gray-800 hover:bg-gray-50"
                      }`}
                      onClick={() => handlePaymentMethodChange(option.id)}
                    >
                      <span className="block font-semibold">{option.label}</span>
                      <span className={`mt-1 block text-xs ${isSelected ? "text-red-500" : "text-gray-500"}`}>
                        {option.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <Button
              type="submit"
              fullWidth
              disabled={!isValid || isSubmitting || cartValidation.hasIssues}
            >
              {isSubmitting
                ? paymentMethod === "online"
                  ? "Opening Razorpay..."
                  : "Placing COD order..."
                : paymentMethod === "online"
                  ? "Proceed to online payment"
                  : "Place COD order"}
            </Button>
          </FormWrapper>
        </Card>

        <Card as="aside" className="h-fit space-y-4 p-6">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-gray-500">Bill details</p>
            <h2 className="text-lg font-semibold text-gray-800">Amount payable</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>Items</span>
              <span>{cartItems.length}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>Subtotal</span>
              <span>Rs. {summary.subtotal}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>Delivery fee</span>
              <span>Rs. {summary.deliveryFee}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>Taxes</span>
              <span>Rs. {summary.taxAmount}</span>
            </div>
            <div className="flex items-center justify-between border-t border-gray-200 pt-4 text-base font-semibold text-gray-800">
              <span>Payable</span>
              <span>Rs. {summary.totalAmount}</span>
            </div>
          </div>
        </Card>
      </div>
    </PageContainer>
  );
};

export default CheckoutPage;

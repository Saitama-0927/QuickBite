import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";

import AuthShell from "../components/AuthShell.jsx";
import Button from "../components/Button.jsx";
import FormWrapper from "../components/FormWrapper.jsx";
import GoogleAuthButton from "../components/GoogleAuthButton.jsx";
import InputField from "../components/InputField.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { registerSchema } from "../validation/authSchema.js";
import http from "../api/http.js";

const DeliveryPersonRegisterPage = () => {
  const navigate = useNavigate();
  const { persistAuth } = useAuth();
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    watch,
    formState: { errors, isValid, isSubmitting, touchedFields },
  } = useForm({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const passwordValue = watch("password");

  const onSubmit = async (values) => {
    clearErrors("root.serverError");

    try {
      const { confirmPassword, ...payload } = values;
      void confirmPassword;
      
      // Register as delivery person with role specified
      const { data } = await http.post("/auth/register", {
        ...payload,
        role: "delivery_person",
      });
      
      // Use persistAuth from context to save the auth data
      if (persistAuth) {
        persistAuth(data.user);
      }
      
      toast.success("Delivery partner account created. Welcome aboard!");
      navigate("/delivery");
    } catch (requestError) {
      const message = requestError.response?.data?.message || "Unable to register as delivery partner.";
      setError("root.serverError", { type: "server", message });
      toast.error(message);
    }
  };

  const handleGoogleRegister = async (credential) => {
    clearErrors("root.serverError");

    try {
      const { data } = await http.post("/auth/google", {
        credential,
        role: "delivery_person",
      });
      
      // Use persistAuth from context to save the auth data
      if (persistAuth) {
        persistAuth(data.user);
      }
      
      toast.success("Delivery partner account created with Google. Welcome aboard!");
      navigate("/delivery");
    } catch (requestError) {
      const message =
        requestError.response?.data?.message || requestError.message || "Google sign-up failed.";
      setError("root.serverError", { type: "server", message });
      toast.error(message);
    }
  };

  return (
    <AuthShell
      eyebrow="Join our delivery team"
      title="Become a Delivery Partner"
      description="Register as a delivery partner to start accepting orders and earning from QuickBite. Experience flexible delivery opportunities."
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <p>
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      }
    >
      <FormWrapper error={errors.root?.serverError?.message}>
        <div className="grid gap-5 sm:grid-cols-2">
          <InputField
            label="Full Name"
            placeholder="Your full name"
            autoComplete="name"
            registration={register("name")}
            error={errors.name?.message}
            success={touchedFields.name && !errors.name}
          />

          <InputField
            label="Phone"
            type="tel"
            inputMode="numeric"
            placeholder="10-digit phone number"
            autoComplete="tel"
            registration={register("phone")}
            error={errors.phone?.message}
            success={touchedFields.phone && !errors.phone}
          />
        </div>

        <InputField
          label="Email"
          type="email"
          placeholder="Enter your email"
          autoComplete="email"
          registration={register("email")}
          error={errors.email?.message}
          success={touchedFields.email && !errors.email}
        />

        <InputField
          label="Password"
          type="password"
          placeholder="Create a password"
          autoComplete="new-password"
          helperText="Use at least 6 characters and include one number."
          registration={register("password")}
          error={errors.password?.message}
          success={touchedFields.password && !errors.password}
        />

        <InputField
          label="Confirm Password"
          type="password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          registration={register("confirmPassword")}
          error={errors.confirmPassword?.message}
          success={touchedFields.confirmPassword && !errors.confirmPassword && Boolean(passwordValue)}
        />

        <Button type="submit" fullWidth disabled={!isValid || isSubmitting}>
          {isSubmitting ? "Creating account..." : "Register as Delivery Partner"}
        </Button>

        <GoogleAuthButton
          onCredential={handleGoogleRegister}
          onError={(message) => setError("root.serverError", { type: "manual", message })}
        />

        <p className="text-xs text-gray-600 text-center mt-4">
          Or use your existing account to login as a delivery partner from the <Link to="/login" className="text-blue-600 hover:text-blue-700">login page</Link>
        </p>
      </FormWrapper>
    </AuthShell>
  );
};

export default DeliveryPersonRegisterPage;

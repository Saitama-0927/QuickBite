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

const RegisterPage = () => {
  const navigate = useNavigate();
  const { googleLogin, register: registerUser } = useAuth();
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
      await registerUser(payload);
      toast.success("Account created. Start exploring restaurants and dishes.");
      navigate("/");
    } catch (requestError) {
      const message = requestError.response?.data?.message || "Unable to register.";
      setError("root.serverError", { type: "server", message });
      toast.error(message);
    }
  };

  const handleGoogleRegister = async (credential) => {
    clearErrors("root.serverError");

    try {
      await googleLogin(credential);
      toast.success("Signed up with Google. Start ordering your favorite dishes.");
      navigate("/");
    } catch (requestError) {
      const message =
        requestError.response?.data?.message || requestError.message || "Google sign-in failed.";
      setError("root.serverError", { type: "server", message });
      toast.error(message);
    }
  };

  return (
    <AuthShell
      eyebrow="Create your account"
      title="Join QuickBite"
      description="Create your account to save delivery details, discover restaurants, and order your favorite meals faster."
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <div className="space-y-3">
          <p>
            Already have an account? <Link to="/login">Login</Link>
          </p>
          <p className="text-sm text-gray-600">
            Want to deliver? <Link to="/delivery-partner/register" className="text-blue-600 hover:text-blue-700 font-medium">Join as Delivery Partner</Link>
          </p>
        </div>
      }
    >
      <FormWrapper error={errors.root?.serverError?.message}>
        <div className="grid gap-5 sm:grid-cols-2">
          <InputField
            label="Name"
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
          label="Confirm password"
          type="password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          registration={register("confirmPassword")}
          error={errors.confirmPassword?.message}
          success={touchedFields.confirmPassword && !errors.confirmPassword && Boolean(passwordValue)}
        />

        <Button type="submit" fullWidth disabled={!isValid || isSubmitting}>
          {isSubmitting ? "Creating account..." : "Register"}
        </Button>

        <GoogleAuthButton
          onCredential={handleGoogleRegister}
          onError={(message) => setError("root.serverError", { type: "manual", message })}
        />
      </FormWrapper>
    </AuthShell>
  );
};

export default RegisterPage;

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, useLocation, useNavigate } from "react-router-dom";

import AuthShell from "../components/AuthShell.jsx";
import Button from "../components/Button.jsx";
import FormWrapper from "../components/FormWrapper.jsx";
import GoogleAuthButton from "../components/GoogleAuthButton.jsx";
import InputField from "../components/InputField.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { loginSchema } from "../validation/authSchema.js";

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { googleLogin, login } = useAuth();
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isValid, isSubmitting, touchedFields },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values) => {
    clearErrors("root.serverError");

    try {
      await login(values);

      toast.success("Welcome back. Your next meal is ready to order.");
      navigate(location.state?.redirectTo || "/");
    } catch (requestError) {
      const message = requestError.response?.data?.message || "Unable to login.";
      setError("root.serverError", { type: "server", message });
      toast.error(message);
    }
  };

  const handleGoogleLogin = async (credential) => {
    clearErrors("root.serverError");

    try {
      await googleLogin(credential);

      toast.success("Signed in with Google. Your meals are ready to browse.");
      navigate(location.state?.redirectTo || "/");
    } catch (requestError) {
      const message =
        requestError.response?.data?.message || requestError.message || "Google sign-in failed.";
      setError("root.serverError", { type: "server", message });
      toast.error(message);
    }
  };

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Login to your account"
      description="Sign in to reorder favorite dishes, check active deliveries, and browse nearby restaurants."
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <div className="space-y-3">
          <p>
            New here? <Link to="/register">Create an account</Link>
          </p>
          <p className="text-sm text-gray-600">
            Want to deliver? <Link to="/delivery-partner/register" className="text-blue-600 hover:text-blue-700 font-medium">Join as Delivery Partner</Link>
          </p>
        </div>
      }
    >
      <FormWrapper error={errors.root?.serverError?.message}>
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
          placeholder="Enter your password"
          autoComplete="current-password"
          registration={register("password")}
          error={errors.password?.message}
          success={touchedFields.password && !errors.password}
        />

        <Button type="submit" fullWidth disabled={!isValid || isSubmitting}>
          {isSubmitting ? "Logging in..." : "Login"}
        </Button>

        <GoogleAuthButton
          onCredential={handleGoogleLogin}
          onError={(message) => setError("root.serverError", { type: "manual", message })}
        />
      </FormWrapper>
    </AuthShell>
  );
};

export default LoginPage;

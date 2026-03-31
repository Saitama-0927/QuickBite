import { useState } from "react";
import { useNavigate } from "react-router-dom";

import GoogleAuthButton from "../components/GoogleAuthButton.jsx";
import { useAdminAuth } from "../context/AdminAuthContext.jsx";

const LoginPage = () => {
  const navigate = useNavigate();
  const { googleLogin, login } = useAdminAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(form);
      navigate("/dashboard");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to login to admin panel.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async (credential) => {
    setError("");
    setSubmitting(true);

    try {
      await googleLogin(credential);
      navigate("/dashboard");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Google sign-in failed.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto grid min-h-screen w-full max-w-7xl items-center gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_420px] lg:px-8">
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-md sm:p-8">
        <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#ff4d4f]">
          QuickBite Studio
        </span>
        <div className="mt-5 space-y-3">
          <h1 className="text-4xl font-bold text-[#1e293b]">Admin login</h1>
          <p className="max-w-2xl text-base leading-7 text-[#64748b]">
            Sign in to manage restaurants, dishes, and every active order from one polished workspace.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-2xl font-bold text-[#1e293b]">Live</p>
            <p className="mt-1 text-sm text-[#64748b]">Order visibility</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-2xl font-bold text-[#1e293b]">Menus</p>
            <p className="mt-1 text-sm text-[#64748b]">Centralized updates</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-2xl font-bold text-[#1e293b]">Teams</p>
            <p className="mt-1 text-sm text-[#64748b]">Built for operations</p>
          </div>
        </div>
      </div>

      <form className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-md sm:p-8" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#64748b]">Access your workspace</p>
          <h2 className="text-2xl font-semibold text-[#1e293b]">Welcome back</h2>
        </div>

        <div className="mt-6 grid gap-5">
          <label className="grid gap-2">
            <span className="text-sm font-semibold text-[#1e293b]">Email</span>
          <input
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-[#1e293b] outline-none transition placeholder:text-[#94a3b8] focus:border-red-300 focus:bg-white focus:ring-4 focus:ring-red-100"
            type="email"
            placeholder="admin@quickbite.com"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
          />
          </label>
          <label className="grid gap-2">
            <span className="text-sm font-semibold text-[#1e293b]">Password</span>
          <input
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-[#1e293b] outline-none transition placeholder:text-[#94a3b8] focus:border-red-300 focus:bg-white focus:ring-4 focus:ring-red-100"
            type="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
          />
          </label>
          {error ? (
            <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
              {error}
            </p>
          ) : null}
          <button
            className="inline-flex items-center justify-center rounded-lg bg-[#ff4d4f] px-6 py-3 text-sm font-semibold text-white shadow transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={submitting}
          >
          {submitting ? "Logging in..." : "Login"}
          </button>

          <GoogleAuthButton
            onCredential={handleGoogleLogin}
            onError={(message) => setError(message)}
          />
        </div>
      </form>
    </section>
  );
};

export default LoginPage;

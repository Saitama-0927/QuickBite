import { NavLink, Outlet, useNavigate } from "react-router-dom";

import { useAdminAuth } from "../context/AdminAuthContext.jsx";

const navLinkClassName = ({ isActive }) =>
  [
    "inline-flex items-center rounded-xl px-4 py-3 text-sm font-medium transition",
    isActive
      ? "bg-white text-[#1e293b] shadow-sm"
      : "text-slate-300 hover:bg-white/10 hover:text-white",
  ].join(" ");

const AdminLayout = () => {
  const navigate = useNavigate();
  const { logout, user } = useAdminAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] lg:grid lg:grid-cols-[280px_1fr]">
      <aside className="border-b border-slate-800 bg-[#0f172a] text-white lg:sticky lg:top-0 lg:min-h-screen lg:border-b-0 lg:border-r lg:border-slate-800">
        <div className="flex h-full flex-col gap-8 px-4 py-6 sm:px-6 lg:px-7">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ff4d4f] text-sm font-bold tracking-[0.2em] text-white shadow-sm">
                QB
              </span>
              <div>
                <p className="text-lg font-bold text-white">QuickBite Studio</p>
                <p className="text-sm text-slate-400">Admin operations</p>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm font-medium text-slate-300">Operate menus, storefronts, and live orders from one place.</p>
              <p className="mt-3 text-sm text-slate-400">{user?.email}</p>
            </div>
          </div>

          <nav className="grid gap-2" aria-label="Admin navigation">
            <NavLink to="/dashboard" className={navLinkClassName}>
              Dashboard
            </NavLink>
            <NavLink to="/restaurants" className={navLinkClassName}>
              Restaurants
            </NavLink>
            <NavLink to="/menu" className={navLinkClassName}>
              Menu
            </NavLink>
            <NavLink to="/orders" className={navLinkClassName}>
              Orders
            </NavLink>
          </nav>

          <div className="mt-auto">
            <button
              className="inline-flex w-full items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </div>
      </aside>

      <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;

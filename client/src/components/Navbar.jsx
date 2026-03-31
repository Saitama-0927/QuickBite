import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

const navLinkClassName = ({ isActive }) =>
  [
    "inline-flex items-center rounded-lg px-4 py-2 text-sm font-medium transition",
    isActive ? "bg-red-50 text-[#ff4d4f]" : "text-[#64748b] hover:bg-slate-100 hover:text-[#1e293b]",
  ].join(" ");

const getUserInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "QB";

const Navbar = () => {
  const navigate = useNavigate();
  const { isAuthenticated, logout, user } = useAuth();
  const { cartItems } = useCart();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);
  const menuRef = useRef(null);
  const userInitials = useMemo(() => getUserInitials(user?.name), [user?.name]);
  const displayAvatar = Boolean(user?.avatar && !avatarLoadFailed);

  useEffect(() => {
    setAvatarLoadFailed(false);
  }, [user?.avatar]);

  const handleLogout = () => {
    setIsMenuOpen(false);
    logout();
    navigate("/");
  };

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    const handlePointerDown = (event) => {
      if (!menuRef.current?.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isMenuOpen]);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
      <Link to="/" className="flex items-center gap-3" aria-label="QuickBite home">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ff4d4f] text-sm font-bold tracking-[0.2em] text-white shadow-sm">
          QB
        </span>
        <div className="space-y-0.5">
          <span className="block text-lg font-bold text-[#1e293b]">QuickBite</span>
          <small className="block text-sm text-[#64748b]">Food delivery with a polished edge</small>
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-3 sm:items-center sm:justify-end lg:flex-row">
        <nav className="flex flex-wrap items-center gap-2" aria-label="Primary navigation">
          <NavLink to="/" className={navLinkClassName}>
            Home
          </NavLink>
          {isAuthenticated && user?.role !== "delivery_person" ? (
            <NavLink to="/orders" className={navLinkClassName}>
              Orders
            </NavLink>
          ) : null}
        </nav>

        <div className="flex flex-wrap items-center gap-2">
          {isAuthenticated && user?.role !== "delivery_person" ? (
            <NavLink to="/cart" className={navLinkClassName}>
              Cart
              <span className="inline-flex min-h-6 min-w-6 items-center justify-center rounded-full bg-red-100 px-1.5 text-xs font-bold text-[#ff4d4f]">
                {cartItems.length}
              </span>
            </NavLink>
          ) : !isAuthenticated ? (
            <NavLink to="/login" className={navLinkClassName}>
              Login
            </NavLink>
          ) : null}

          {isAuthenticated ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                className="flex items-center gap-3 rounded-full border border-slate-200 bg-white py-1.5 pl-1.5 pr-4 text-sm font-semibold text-[#1e293b] shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
                aria-expanded={isMenuOpen}
                aria-haspopup="menu"
                aria-label="Open profile menu"
                onClick={() => setIsMenuOpen((current) => !current)}
              >
                <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-sm font-semibold text-[#1e293b]">
                  {displayAvatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name || "Profile"}
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarLoadFailed(true)}
                    />
                  ) : (
                    <span>{userInitials}</span>
                  )}
                </span>
                <span className="max-w-[140px] truncate text-left text-sm font-semibold text-[#1e293b]">
                  {user?.name || "Profile"}
                </span>
              </button>

              {isMenuOpen ? (
                <div className="absolute right-0 top-[calc(100%+0.75rem)] z-20 min-w-[220px] rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="border-b border-slate-100 px-3 py-3">
                    <p className="text-sm font-semibold text-[#1e293b]">{user?.name}</p>
                    <p className="text-xs text-[#64748b]">{user?.email}</p>
                  </div>
                  <button
                    type="button"
                    className="mt-2 flex w-full items-center rounded-xl px-3 py-2 text-left text-sm font-medium text-[#1e293b] transition hover:bg-slate-50"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <NavLink
              to="/register"
              className="inline-flex items-center justify-center rounded-lg bg-[#ff4d4f] px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-red-600"
            >
              Sign Up
            </NavLink>
          )}
        </div>
      </div>
    </div>
  );
};

export default Navbar;

import { Link } from "react-router-dom";

const footerLinks = [
  { label: "Home", to: "/" },
  { label: "Orders", to: "/orders" },
  { label: "Cart", to: "/cart" },
];

const Footer = () => (
  <footer className="border-t border-slate-200 bg-white">
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:px-8">
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ff4d4f] text-sm font-bold text-white shadow-sm">
            QB
          </span>
          <div>
            <p className="text-lg font-bold text-[#1e293b]">QuickBite</p>
            <p className="text-sm text-[#64748b]">Hot meals, popular restaurants, and easy online ordering.</p>
          </div>
        </div>
        <p className="max-w-xl text-sm leading-6 text-[#64748b]">
          Discover local restaurants, browse bestselling dishes, and order your favorite meals for
          lunch, dinner, or midnight cravings.
        </p>
      </div>

      <div className="grid gap-3 sm:justify-items-end">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#64748b]">Quick links</p>
        <div className="flex flex-wrap gap-3">
          {footerLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#64748b] transition hover:bg-slate-100 hover:text-[#1e293b]"
            >
              {item.label}
            </Link>
          ))}
        </div>
        <p className="text-sm text-[#94a3b8]">(c) 2026 QuickBite. Serving better food moments every day.</p>
      </div>
    </div>
  </footer>
);

export default Footer;

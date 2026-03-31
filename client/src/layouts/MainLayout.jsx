import { Outlet } from "react-router-dom";

import Footer from "../components/Footer.jsx";
import Navbar from "../components/Navbar.jsx";

const MainLayout = () => {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#1e293b]">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <Navbar />
      </header>

      <main className="pb-16">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
};

export default MainLayout;

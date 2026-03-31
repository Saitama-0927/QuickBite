import React from "react";
import ReactDOM from "react-dom/client";
import { Toaster } from "react-hot-toast";
import { BrowserRouter } from "react-router-dom";

import App from "./App.jsx";
import { AdminAuthProvider } from "./context/AdminAuthContext.jsx";
import "./styles/index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AdminAuthProvider>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              background: "#ffffff",
              color: "#1e293b",
              boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
            },
          }}
        />
      </AdminAuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);

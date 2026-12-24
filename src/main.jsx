import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import Admin from "./Admin.jsx";
import "./index.css";

const isAdmin = window.location.pathname === "/admin";
const isChristmas = window.location.pathname.replace(/\/$/, "") === "/natal";
const Christmas = React.lazy(() => import("./Christmas.jsx"));

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <React.Suspense fallback={null}>
      {isChristmas ? <Christmas /> : isAdmin ? <Admin /> : <App />}
    </React.Suspense>
  </React.StrictMode>
);

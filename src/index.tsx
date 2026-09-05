import React from "react";
import ReactDOM from "react-dom/client";
import ReactGA from "react-ga4";
import App from "./App";
import "./styles/index.css";

const TRACKING_ID = "G-Z3X95VK0NL";
ReactGA.initialize(TRACKING_ID);

const container = document.getElementById("root");
if (!container) throw new Error("Root container #root not found");

ReactDOM.createRoot(container).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

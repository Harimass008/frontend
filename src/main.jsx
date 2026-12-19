import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { LanguageProvider } from "./i18n/LanguageContext";
import LanguageSwitch from "./i18n/LanguageSwitch";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <App />
        <LanguageSwitch />
      </LanguageProvider>
    </BrowserRouter>
  </React.StrictMode>,
);

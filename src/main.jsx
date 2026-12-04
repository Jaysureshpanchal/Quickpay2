
import LandingPage from "./components/LandingPage";
import React from "react";
import ReactDOM from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import { supabase } from "./lib/supabaseClient";
import App from "./App.jsx";
import CheckoutPage from "./components/CheckoutPage.jsx";
import "./index.css";

function UnconfiguredHome() {
  const [setup, setSetup] = React.useState(false);
  return setup ? <main className="setup-note"><span className="wordmark">QuickPay.</span><h1>Connect your workspace</h1><p>Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY, then restart or rebuild QuickPay.</p><button className="plain-action" onClick={() => setSetup(false)}>Back to home</button></main> : <LandingPage onGetStarted={() => setSetup(true)}/>;
}

ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={supabase ? <App /> : <UnconfiguredHome />} />
        <Route
          path="/pay/:id"
          element={supabase ? <CheckoutPage /> : <main className="setup-note"><h1>Checkout unavailable</h1><p>This merchant workspace needs its Supabase connection configured.</p></main>}
        />
        <Route
          path="*"
          element={
            <div className="p-8 text-center">
              Page not found
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);

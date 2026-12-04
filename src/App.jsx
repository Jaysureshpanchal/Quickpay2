
import { useState, useEffect, useCallback } from "react";
import {
  Wallet,
  Link2,
  CheckCircle,
  Clock,
  Plus,
  Menu,
  ArrowUpRight,
} from "lucide-react";

import { supabase } from "./lib/supabaseClient";

import LandingPage from "./components/LandingPage";
import Auth from "./components/Auth";
import Sidebar from "./components/Sidebar";
import StatCard from "./components/StatCard";
import TransactionTable from "./components/TransactionTable";
import PaymentLinkForm from "./components/PaymentLinkForm";
import AnalyticsCharts from "./components/AnalyticsCharts";
import MerchantProfile from "./components/MerchantProfile";
import NotificationSettings from "./components/NotificationSettings";

function App() {
  // AUTHENTICATION
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [showLogin, setShowLogin] = useState(false);

  // DASHBOARD NAVIGATION
  const [activePage, setActivePage] = useState("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [businessName, setBusinessName] = useState("");

  // TRANSACTIONS
  const [transactions, setTransactions] = useState([]);
  const [transactionsLoading, setTransactionsLoading] =
    useState(false);
  const [transactionsError, setTransactionsError] =
    useState("");

  // CHECK USER SESSION
  useEffect(() => {
    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!mounted) return;

        if (error) {
          console.error("Session error:", error);
        }

        setSession(data.session);
        setAuthLoading(false);
      })
      .catch((error) => {
        console.error("Authentication error:", error);

        if (mounted) {
          setAuthLoading(false);
        }
      });

    const { data: listener } =
      supabase.auth.onAuthStateChange(
        (_event, newSession) => {
          if (mounted) {
            setSession(newSession);
            setAuthLoading(false);
          }
        }
      );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // LOAD MERCHANT BUSINESS NAME
  useEffect(() => {
    let active = true;

    async function loadBusinessName() {
      if (!session?.user?.id) {
        setBusinessName("");
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("business_name")
        .eq("id", session.user.id)
        .maybeSingle();

      if (!active) return;

      if (error) {
        console.error("Profile loading error:", error);
        return;
      }

      setBusinessName(data?.business_name || "");
    }

    loadBusinessName();

    return () => {
      active = false;
    };
  }, [session?.user?.id, activePage]);

  // LOAD TRANSACTIONS FROM SUPABASE
  const loadTransactions = useCallback(async () => {
    setTransactionsLoading(true);
    setTransactionsError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) {
        throw authError;
      }

      if (!user) {
        setTransactions([]);
        return;
      }

      const { data, error } = await supabase
        .from("payment_requests")
        .select(
          "id, customer_name, amount, status, created_at"
        )
        .eq("merchant_id", user.id)
        .order("created_at", {
          ascending: false,
        });

      if (error) {
        throw error;
      }

      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser();

      if (currentUser?.id !== user.id) {
        return;
      }

      const formattedTransactions = (data || []).map(
        (payment) => ({
          id: payment.id,
          customer: payment.customer_name,
          amount: Number(payment.amount),
          status:
            payment.status === "success"
              ? "Success"
              : payment.status === "failed"
                ? "Failed"
                : "Pending",
          date: new Date(
            payment.created_at
          ).toLocaleDateString("en-IN"),
          createdAt: payment.created_at,
        })
      );

      setTransactions(formattedTransactions);
    } catch (error) {
      console.error(
        "Error loading transactions:",
        error
      );

      setTransactionsError(
        error.message || "Failed to load transactions."
      );
    } finally {
      setTransactionsLoading(false);
    }
  }, []);

  // FETCH TRANSACTIONS AFTER LOGIN
  useEffect(() => {
    if (!session?.user?.id) {
      setTransactions([]);
      setTransactionsError("");
      return;
    }

    loadTransactions();
  }, [session?.user?.id, loadTransactions]);

  // DASHBOARD CALCULATIONS
  const successful = transactions.filter(
    (transaction) => transaction.status === "Success"
  );

  const pending = transactions.filter(
    (transaction) => transaction.status === "Pending"
  );

  const totalCollected = successful.reduce(
    (sum, transaction) => sum + transaction.amount,
    0
  );

  const stats = [
    {
      title: "Simulated Collections",
      value: `₹${totalCollected.toLocaleString("en-IN")}`,
      icon: Wallet,
    },
    {
      title: "Payment Requests",
      value: transactions.length,
      icon: Link2,
    },
    {
      title: "Successful Simulations",
      value: successful.length,
      icon: CheckCircle,
    },
    {
      title: "Pending Payments",
      value: pending.length,
      icon: Clock,
    },
  ];

  // LOGOUT
  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    setTransactions([]);
    setBusinessName("");
    setActivePage("Dashboard");
    setMobileOpen(false);
    setShowLogin(false);
  }

  // AUTHENTICATION LOADING SCREEN
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <div className="text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 animate-pulse items-center justify-center rounded-2xl bg-emerald-500">
            <Wallet
              size={32}
              className="text-white"
            />
          </div>

          <h1 className="text-2xl font-extrabold text-white">
            Quick
            <span className="text-emerald-400">
              Pay
            </span>
          </h1>

          <p className="mt-3 text-sm text-slate-400">
            Loading your experience...
          </p>
        </div>
      </div>
    );
  }

  // LANDING PAGE / LOGIN SCREEN
  if (!session) {
    if (showLogin) {
      return (
        <div className="relative min-h-screen">
          <button
            type="button"
            onClick={() => setShowLogin(false)}
            className="fixed left-5 top-5 z-50 rounded-xl border border-slate-200 bg-white px-5 py-3 font-semibold text-slate-800 shadow-lg transition-all hover:bg-slate-100"
          >
            ← Back to Home
          </button>

          <Auth />
        </div>
      );
    }

    return (
      <LandingPage
        onGetStarted={() => setShowLogin(true)}
      />
    );
  }

  // MAIN MERCHANT DASHBOARD
  return (
    <div className="workspace min-h-screen md:flex">

      {/* SIDEBAR */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* MAIN CONTENT */}
      <main className="min-w-0 flex-1 p-5 md:p-8 lg:p-10">

        {/* MOBILE TOP BAR */}
        <div className="mb-6 flex items-center justify-between md:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            className="rounded-xl border border-slate-200 bg-white p-3 text-slate-700 shadow-sm"
          >
            <Menu size={23} />
          </button>

          <div className="flex items-center gap-2">
            <span className="text-lg font-extrabold text-slate-900">
              Quick
              <span className="text-emerald-600">
                Pay
              </span>
            </span>
          </div>
        </div>

        {/* HEADER */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-5">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-emerald-600">
                Merchant Workspace
              </span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
              {activePage}
            </h1>

            <p className="mt-2 text-sm text-slate-500 md:text-base">
              {businessName || session.user.email}
            </p>
          </div>

          {/* HEADER BUTTONS */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                setActivePage("Payment Links")
              }
              className="group flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all hover:-translate-y-0.5 hover:shadow-xl"
            >
              <Plus
                size={19}
                className="transition-transform group-hover:rotate-90"
              />

              Create Payment Link
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl border border-red-100 bg-red-50 px-5 py-3 font-semibold text-red-600 transition-all hover:bg-red-100"
            >
              Logout
            </button>
          </div>
        </header>

        {/* LOADING MESSAGE */}
        {transactionsLoading && (
          <div className="mb-5 rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm font-medium text-blue-700">
            Loading your transactions...
          </div>
        )}

        {/* DATABASE ERROR MESSAGE */}
        {transactionsError && (
          <div
            role="alert"
            className="mb-5 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm font-medium text-red-600"
          >
            {transactionsError}
          </div>
        )}

        {/* DASHBOARD PAGE */}
        {activePage === "Dashboard" && (
          <div className="space-y-8">
            <div className="ledger-stats">
              {stats.map((stat) => (
                <StatCard
                  key={stat.title}
                  title={stat.title}
                  value={stat.value}
                  icon={stat.icon}
                />
              ))}
            </div>

            <AnalyticsCharts
              transactions={transactions}
            />

            {/* RECENT TRANSACTIONS */}
            <div>
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Recent Transactions
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Your latest payment requests
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setActivePage("Transactions")
                  }
                  className="flex items-center gap-2 text-sm font-semibold text-emerald-600 transition hover:text-emerald-700"
                >
                  View All
                  <ArrowUpRight size={17} />
                </button>
              </div>

              <TransactionTable
                transactions={transactions.slice(0, 5)}
              />
            </div>
          </div>
        )}

        {/* PAYMENT LINKS PAGE */}
        {activePage === "Payment Links" && (
          <div className="landing-fade-up">
            <PaymentLinkForm
              onCreatePayment={loadTransactions}
            />
          </div>
        )}

        {/* TRANSACTIONS PAGE */}
        {activePage === "Transactions" && (
          <div className="landing-fade-up">
            <TransactionTable
              transactions={transactions}
            />
          </div>
        )}

        {/* MERCHANT PROFILE + NOTIFICATIONS */}
        {activePage === "Merchant Profile" && (
          <div className="landing-fade-up space-y-6">
            <MerchantProfile
              user={session.user}
            />

            <NotificationSettings />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;

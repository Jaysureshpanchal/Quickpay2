
import {
  ArrowUpRight,
  RefreshCw,
  Sparkles,
  Wallet,
  Plus,
} from "lucide-react";

export default function DashboardHero({
  businessName,
  onCreatePayment,
  onRefresh,
  refreshing,
}) {
  return (
    <div className="relative overflow-hidden rounded-3xl
      bg-gradient-to-br from-slate-950 via-slate-900
      to-emerald-950 p-7 md:p-10 text-white shadow-xl">

      {/* Decorative gradient effects */}
      <div className="pointer-events-none absolute
        -right-16 -top-24 h-72 w-72 rounded-full
        bg-emerald-500/20 blur-3xl" />

      <div className="pointer-events-none absolute
        bottom-0 right-20 h-40 w-40 rounded-full
        bg-teal-400/10 blur-3xl" />

      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-5">
          <span className="inline-flex items-center gap-2
            rounded-full border border-emerald-400/30
            bg-emerald-400/10 px-4 py-2
            text-xs font-medium text-emerald-300">
            <Sparkles size={15} />
            Merchant Workspace
          </span>
        </div>

        <div className="flex flex-col md:flex-row
          md:items-center md:justify-between gap-6">

          <div className="max-w-xl">
            <h2 className="text-3xl md:text-4xl
              font-bold tracking-tight">
              Welcome back,
              <span className="block text-emerald-400 mt-2">
                {businessName || "Merchant"}! 👋
              </span>
            </h2>

            <p className="text-slate-300 mt-4
              text-sm md:text-base leading-relaxed">
              Manage your payment requests,
              monitor simulated transactions,
              and track business activity
              from one beautiful workspace.
            </p>
          </div>

          <div className="hidden lg:flex items-center
            justify-center w-32 h-32 rounded-3xl
            bg-white/10 border border-white/10
            backdrop-blur-sm rotate-6">
            <Wallet
              size={58}
              className="text-emerald-300"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mt-8">
          <button
            onClick={onCreatePayment}
            className="flex items-center gap-2
              rounded-xl bg-emerald-500
              hover:bg-emerald-400
              px-5 py-3 font-semibold
              text-slate-950 transition-all
              hover:-translate-y-0.5
              hover:shadow-lg hover:shadow-emerald-500/20"
          >
            <Plus size={19} />
            New Payment
            <ArrowUpRight size={17} />
          </button>

          <button
            onClick={onRefresh}
            disabled={refreshing}
            className="flex items-center gap-2
              rounded-xl border border-white/20
              bg-white/10 px-5 py-3 font-medium
              text-white backdrop-blur-sm
              hover:bg-white/20 transition-all
              disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={refreshing ? "animate-spin" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh Data"}
          </button>
        </div>
      </div>
    </div>
  );
}

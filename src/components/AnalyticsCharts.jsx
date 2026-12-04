
import { useMemo } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const COLORS = {
  Success: "#176664",
  Pending: "#f59e0b",
  Failed: "#ef4444",
};

function AnalyticsCharts({ transactions = [] }) {
  const { statusData, dailyData } = useMemo(() => {
    // Count transactions by status
    const counts = {
      Success: 0,
      Pending: 0,
      Failed: 0,
    };

    transactions.forEach((transaction) => {
      if (transaction.status in counts) {
        counts[transaction.status]++;
      }
    });

    const statusData = Object.entries(counts).map(
      ([name, value]) => ({
        name,
        value,
      })
    );

    // Group successful payments by date
    const dailyTotals = {};

    transactions.forEach((transaction) => {
      if (transaction.status !== "Success") return;

      const rawDate =
        transaction.createdAt || transaction.date;

      if (!rawDate) return;

      let dateKey;

      if (transaction.createdAt) {
        dateKey = transaction.createdAt.slice(0, 10);
      } else {
        const [day, month, year] =
          String(transaction.date).split("/");

        dateKey = `${year}-${month?.padStart(2, "0")}-${day?.padStart(2, "0")}`;
      }

      dailyTotals[dateKey] =
        (dailyTotals[dateKey] || 0) +
        Number(transaction.amount);
    });

    const dailyData = Object.entries(dailyTotals)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, amount]) => ({
        date,
        amount,
      }));

    return { statusData, dailyData };
  }, [transactions]);

  const hasTransactions = transactions.length > 0;
  const hasSuccessfulPayments = dailyData.length > 0;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-8">

      {/* BAR CHART */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm min-w-0">

        <h2 className="text-xl font-semibold">
          Daily Demo Collections
        </h2>

        <p className="text-sm text-slate-500 mt-1 mb-6">
          Simulated successful payment amounts
        </p>

        {hasSuccessfulPayments ? (
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11 }}
                />

                <YAxis tick={{ fontSize: 11 }} />

                <Tooltip
                  formatter={(value) =>
                    `₹${Number(value).toLocaleString("en-IN")}`
                  }
                />

                <Bar
                  dataKey="amount"
                  name="Demo Amount"
                  fill="#176664"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-72 flex items-center justify-center text-slate-400">
            No successful demo payments yet
          </div>
        )}
      </div>

      {/* PIE CHART */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm min-w-0">

        <h2 className="text-xl font-semibold">
          Payment Status Breakdown
        </h2>

        <p className="text-sm text-slate-500 mt-1 mb-6">
          Successful, pending and failed requests
        </p>

        {hasTransactions ? (
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData.filter(
                    (item) => item.value > 0
                  )}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  outerRadius={85}
                  label
                >
                  {statusData
                    .filter((item) => item.value > 0)
                    .map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[entry.name]}
                      />
                    ))}
                </Pie>

                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-72 flex items-center justify-center text-slate-400">
            No transactions available
          </div>
        )}
      </div>
    </div>
  );
}

export default AnalyticsCharts;

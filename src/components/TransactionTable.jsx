
import { useState } from "react";
import { Search, Download, Filter } from "lucide-react";

function TransactionTable({ transactions = [] }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");

  // Convert DD/MM/YYYY into a sortable timestamp.
  function getDateValue(date) {
    if (!date) return 0;

    const parts = String(date).split("/");

    if (parts.length === 3) {
      const [day, month, year] = parts.map(Number);
      return new Date(year, month - 1, day).getTime();
    }

    const parsed = Date.parse(date);
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  // Search, filter and sort
  const filteredTransactions = transactions
    .filter((transaction) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        String(transaction.customer || "")
          .toLowerCase()
          .includes(searchText) ||
        String(transaction.id || "")
          .toLowerCase()
          .includes(searchText);

      const matchesStatus =
        statusFilter === "All" ||
        transaction.status === statusFilter;

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      const firstDate = getDateValue(a.date);
      const secondDate = getDateValue(b.date);

      return sortOrder === "newest"
        ? secondDate - firstDate
        : firstDate - secondDate;
    });

  // Escape spreadsheet-sensitive values.
  function csvCell(value) {
    let text = String(value ?? "");

    if (/^[\s]*[=+\-@]/.test(text)) {
      text = "'" + text;
    }

    return `"${text.replace(/"/g, '""')}"`;
  }

  // Download currently filtered transactions
  function exportCSV() {
    const headers = [
      "Transaction ID",
      "Customer",
      "Amount",
      "Status",
      "Date",
    ];

    const rows = filteredTransactions.map((transaction) => [
      transaction.id,
      transaction.customer,
      transaction.amount,
      transaction.status,
      transaction.date,
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n");

    const blob = new Blob(
      ["\uFEFF" + csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "quickpay-transactions.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="bg-white rounded-2xl border
      border-slate-200 shadow-sm p-6 mt-8">

      {/* Header */}
      <div className="flex flex-wrap justify-between
        items-center gap-4 mb-6">

        <div>
          <h2 className="text-xl font-semibold">
            Transaction History
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            {filteredTransactions.length} of{" "}
            {transactions.length} transactions
          </p>
        </div>

        <button
          onClick={exportCSV}
          disabled={filteredTransactions.length === 0}
          className="flex items-center gap-2 bg-emerald-600
            text-white px-4 py-2 rounded-xl
            hover:bg-emerald-700
            disabled:opacity-50"
        >
          <Download size={18} />
          Export CSV
        </button>
      </div>

      {/* Search and Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

        {/* Search */}
        <div className="flex items-center gap-2 border
          border-slate-300 rounded-xl px-3">

          <Search size={18} className="text-slate-400" />

          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full p-3 outline-none"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2 border
          border-slate-300 rounded-xl px-3">

          <Filter size={18} className="text-slate-400" />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full p-3 outline-none bg-white"
          >
            <option value="All">All Statuses</option>
            <option value="Success">Successful</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
          </select>
        </div>

        {/* Date Sorting */}
        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className="border border-slate-300 rounded-xl
            px-4 py-3 bg-white outline-none"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {/* Transaction Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] text-left">
          <thead>
            <tr className="border-b text-sm text-slate-500">
              <th className="pb-4">Transaction ID</th>
              <th className="pb-4">Customer</th>
              <th className="pb-4">Amount</th>
              <th className="pb-4">Status</th>
              <th className="pb-4">Date</th>
            </tr>
          </thead>

          <tbody>
            {filteredTransactions.map((transaction) => (
              <tr
                key={transaction.id}
                className="border-b border-slate-100 text-sm
                  hover:bg-slate-50"
              >
                <td className="py-4 font-medium">
                  {transaction.id.slice(0, 12)}
                </td>

                <td className="py-4">
                  {transaction.customer}
                </td>

                <td className="py-4 font-semibold">
                  ₹{Number(transaction.amount)
                    .toLocaleString("en-IN")}
                </td>

                <td className="py-4">
                  <span className={`px-3 py-1 rounded-full
                    text-xs font-semibold ${
                      transaction.status === "Success"
                        ? "bg-green-100 text-green-700"
                        : transaction.status === "Pending"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {transaction.status}
                  </span>
                </td>

                <td className="py-4 text-slate-500">
                  {transaction.date}
                </td>
              </tr>
            ))}

            {filteredTransactions.length === 0 && (
              <tr>
                <td
                  colSpan="5"
                  className="text-center py-10 text-slate-500"
                >
                  No matching transactions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TransactionTable;

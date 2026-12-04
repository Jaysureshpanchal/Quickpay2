import { useState } from "react";

import { Printer, CheckCircle, Wallet } from "lucide-react";

export default function PaymentReceipt({ payment }) {
  const [generatedAt] = useState(() => new Date().toLocaleString("en-IN"));

  if (!payment || payment.status !== "success") {
    return null;
  }

  const amount = Number(payment.amount).toLocaleString(
    "en-IN",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  );

  function printReceipt() {
    window.print();
  }

  return (
    <div className="mt-6">
      {/* Download button */}
      <button
        onClick={printReceipt}
        className="no-print w-full flex items-center
          justify-center gap-2 bg-slate-900
          hover:bg-slate-800 text-white
          py-3 rounded-xl font-semibold"
      >
        <Printer size={18} />
        Print or save receipt as PDF
      </button>

      {/* Printable receipt */}
      <div
        id="payment-receipt"
        className="mt-6 bg-white border border-slate-200
          rounded-xl p-6"
      >
        <div className="flex items-center justify-center gap-2">
          <Wallet size={26} className="text-emerald-600" />
          <h2 className="text-2xl font-bold">
            QuickPay
          </h2>
        </div>

        <p className="text-center text-sm text-slate-500 mt-2">
          Demo Payment Receipt
        </p>

        <div className="text-center my-7">
          <CheckCircle
            size={44}
            className="text-emerald-600 mx-auto"
          />

          <h3 className="text-emerald-700 font-bold mt-3">
            Simulated Payment Successful
          </h3>

          <p className="text-3xl font-bold mt-3">
            ₹{amount}
          </p>
        </div>

        <div className="border-t border-slate-200 pt-5 space-y-4">
          <div>
            <p className="text-xs text-slate-500">
              Transaction Reference
            </p>
            <p className="text-sm font-medium break-all">
              {payment.id}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Description
            </p>
            <p className="text-sm font-medium break-words">
              {payment.description || "Payment request"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Receipt Generated
            </p>
            <p className="text-sm font-medium">
              {generatedAt}
            </p>
          </div>

          <div className="flex justify-between">
            <span className="text-sm text-slate-500">
              Status
            </span>
            <span className="font-semibold text-emerald-600">
              Demo Success
            </span>
          </div>
        </div>

        <div className="mt-7 border-t border-slate-200 pt-4">
          <p className="text-xs text-center font-semibold text-slate-500">
            SIMULATION ONLY — NO MONEY TRANSFERRED
          </p>
          <p className="text-xs text-center text-slate-400 mt-2">
            This document is not proof of an actual payment.
          </p>
        </div>
      </div>
    </div>
  );
}

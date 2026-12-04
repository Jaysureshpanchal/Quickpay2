
import { useState } from "react";
import {
  Link2,
  Copy,
  CheckCircle,
} from "lucide-react";

import { QRCodeSVG } from "qrcode.react";
import { supabase } from "../lib/supabaseClient";

export default function PaymentLinkForm({
  onCreatePayment,
}) {
  const [customer, setCustomer] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");

  const [createdPayment, setCreatedPayment] = useState(null);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    const numericAmount = Number(amount);

    if (
      !customer.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      numericAmount > 1000000
    ) {
      setSaveError(
        "Please enter a valid customer name and amount."
      );
      return;
    }

    setSaving(true);
    setSaveError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("Please sign in again.");
      }

      const { data, error } = await supabase
        .from("payment_requests")
        .insert({
          merchant_id: user.id,
          customer_name: customer.trim(),
          amount: numericAmount,
          description: description.trim(),
          status: "pending",
        })
        .select()
        .single();

      if (error) throw error;

      setCreatedPayment(data);
      setCopied(false);

      setCustomer("");
      setAmount("");
      setDescription("");

      await onCreatePayment();
    } catch (error) {
      setSaveError(
        error.message || "Failed to create payment request."
      );
    } finally {
      setSaving(false);
    }
  }

  const paymentLink = createdPayment
    ? `${window.location.origin}/pay/${createdPayment.id}`
    : "";

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(paymentLink);
      setCopied(true);
    } catch {
      setSaveError("Unable to copy the link.");
    }
  }

  return (
    <div className="max-w-2xl">

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8">

        <div className="flex items-center gap-3 mb-7">
          <div className="bg-emerald-100 p-3 rounded-xl">
            <Link2
              className="text-emerald-600"
              size={24}
            />
          </div>

          <div>
            <h2 className="text-xl font-bold">
              Create Payment Link
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Generate a payment request and share it with your customer.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div>
            <label
              htmlFor="customer"
              className="block text-sm font-medium mb-2"
            >
              Customer Name
            </label>

            <input
              id="customer"
              type="text"
              required
              maxLength={100}
              value={customer}
              onChange={(e) =>
                setCustomer(e.target.value)
              }
              placeholder="Enter customer name"
              className="w-full border border-slate-300 rounded-xl p-3 outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="amount"
              className="block text-sm font-medium mb-2"
            >
              Amount (₹)
            </label>

            <input
              id="amount"
              type="number"
              min="0.01"
              max="1000000"
              step="0.01"
              required
              value={amount}
              onChange={(e) =>
                setAmount(e.target.value)
              }
              placeholder="Enter amount"
              className="w-full border border-slate-300 rounded-xl p-3 outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium mb-2"
            >
              Payment Description
            </label>

            <textarea
              id="description"
              rows={3}
              maxLength={300}
              value={description}
              onChange={(e) =>
                setDescription(e.target.value)
              }
              placeholder="What is this payment for?"
              className="w-full border border-slate-300 rounded-xl p-3 outline-none focus:border-emerald-500"
            />
          </div>

          {saveError && (
            <p
              role="alert"
              className="text-sm text-red-600"
            >
              {saveError}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-semibold disabled:opacity-50"
          >
            {saving
              ? "Generating..."
              : "Generate Payment Link"}
          </button>
        </form>
      </div>

      {createdPayment && (
        <div className="mt-6 bg-white rounded-2xl border border-emerald-200 p-6 shadow-sm">

          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="text-emerald-600" />

            <h3 className="font-semibold text-lg">
              Payment Link Created!
            </h3>
          </div>

          <div className="qp-stand">
            <h3>Pay with QuickPay</h3>
            <div className="qp-paper">
              <QRCodeSVG value={paymentLink} size={192} level="H"
                marginSize={4} bgColor="#ffffff" fgColor="#102e2e"
                title="Scan to open this QuickPay demo checkout" />
            </div>
            <p>Scan to open checkout</p>
          </div>

          <div className="flex gap-2">
            <input
              readOnly
              aria-label="Payment URL"
              value={paymentLink}
              className="min-w-0 flex-1 bg-slate-100 rounded-lg p-3 text-sm"
            />

            <button
              onClick={copyLink}
              className="flex items-center gap-2 bg-slate-900 text-white px-4 rounded-lg"
            >
              <Copy size={17} />
              {copied ? "Copied" : "Copy"}
            </button>
          </div>

          <p className="text-xs text-slate-500 mt-4 text-center">
            Checkout supports simulated payments only.
          </p>
        </div>
      )}
    </div>
  );
}

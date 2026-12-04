import { useState } from "react";
import { ArrowRight, ArrowUpRight, Copy, RotateCcw } from "lucide-react";

export default function LandingPage({ onGetStarted }) {
  const [customer, setCustomer] = useState("Studio Nila");
  const [amount, setAmount] = useState("2450");
  const [preview, setPreview] = useState(null);
  const [message, setMessage] = useState("");

  async function copyPreview() {
    try {
      await navigator.clipboard.writeText(`Payment request for ${preview.name}: ${preview.total}`);
      setMessage("Preview copied");
    } catch {
      setMessage("Select the receipt text to copy it manually.");
    }
  }

  return (
    <div className="public-site">
      <header className="mast"><span className="wordmark">QuickPay<span>.</span></span>
        <button className="plain-action" onClick={onGetStarted}>Merchant sign in <ArrowUpRight size={17}/></button>
      </header>
      <main className="spread">
        <section className="intro">
          <h1>From counter<br/><em>to checkout.</em></h1>
          <p>Create a payment request, share its QR code, and see when your customer completes the demo checkout.</p>
          <button className="ink-action" onClick={onGetStarted}>Open workspace <ArrowRight size={18}/></button>
        </section>
        <section className="ticket-bed" aria-label="Interactive payment request preview">
          <div className="ticket">
            <div className="ticket-head"><span className="wordmark">QuickPay.</span><span>DEMO</span></div>
            <h2>{preview ? "Request preview" : "Try a payment request"}</h2>
            {preview ? <div aria-live="polite">
              <p className="ticket-label">Requested from</p><strong>{preview.name}</strong>
              <p className="ticket-total">{preview.total}</p>
              <div className="ticket-buttons"><button className="ink-action" onClick={copyPreview}><Copy size={16}/> Copy preview</button>
              <button className="plain-action" onClick={() => {setPreview(null); setMessage("");}}><RotateCcw size={16}/> Edit</button></div>
              <p role="status">{message}</p>
            </div> : <form onSubmit={event => {
              event.preventDefault();
              if (!customer.trim()) return;
              setPreview({name: customer.trim(), total: Number(amount).toLocaleString("en-IN", {style:"currency",currency:"INR"})});
            }}>
              <label>Customer<input required pattern=".*\S.*" value={customer} onChange={event => setCustomer(event.target.value)}/></label>
              <label>Amount (INR)<input required type="number" min="0.01" step="0.01" value={amount} onChange={event => setAmount(event.target.value)}/></label>
              <button className="ink-action">Preview request <ArrowRight size={16}/></button>
            </form>}
            <footer>Sample only · No money moves</footer>
          </div>
        </section>
      </main>
      <footer className="public-foot"><b>QuickPay.</b><span>Merchant payment simulator</span></footer>
    </div>
  );
}

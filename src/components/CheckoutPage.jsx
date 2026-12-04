
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";

import {
  Wallet,
  Check,
  ShieldCheck,
  Volume2,
  VolumeX,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";

import { supabase } from "../lib/supabaseClient";
import PaymentReceipt from "./PaymentReceipt";

// Original QuickPay confirmation chime.
// Generated with the Web Audio API.
function playSuccessSound(audioContext) {
  if (!audioContext || audioContext.state !== "running") {
    return;
  }

  const notes = [
    { frequency: 523.25, start: 0, duration: 0.18 },
    { frequency: 659.25, start: 0.13, duration: 0.18 },
    { frequency: 783.99, start: 0.27, duration: 0.32 },
  ];

  const now = audioContext.currentTime;

  notes.forEach(({ frequency, start, duration }) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.0001, now + start);

    gain.gain.exponentialRampToValueAtTime(
      2,
      now + start + 0.025
    );

    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + start + duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start(now + start);
    oscillator.stop(now + start + duration + 0.02);
  });
}

const confettiPieces = Array.from(
  { length: 18 },
  (_, index) => ({
    id: index,
    angle: (index / 18) * Math.PI * 2,
    distance: 75 + (index % 4) * 20,
    color: [
      "#10b981",
      "#34d399",
      "#fbbf24",
      "#60a5fa",
      "#a78bfa",
    ][index % 5],
  })
);

// Extract an informative message from a failed Edge Function
// response without losing the original error.
async function getFunctionError(error) {
  if (!error) return "Unknown checkout error.";

  const response = error.context;

  if (response instanceof Response) {
    try {
      const body = await response.clone().json();

      return (
        body?.error ||
        body?.message ||
        `Edge Function returned HTTP ${response.status}`
      );
    } catch {
      return `Edge Function returned HTTP ${response.status}`;
    }
  }

  return error.message || "Unable to contact checkout service.";
}

export default function CheckoutPage() {
  const { id } = useParams();

  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [celebrating, setCelebrating] = useState(false);

  const audioContextRef = useRef(null);
  const celebrationTimerRef = useRef(null);

  // ==========================================
  // LOAD PAYMENT DETAILS
  // ==========================================
  useEffect(() => {
    let active = true;

    async function loadPayment() {
      setLoading(true);
      setError("");
      setPayment(null);
      setCelebrating(false);

      try {
        if (!id) {
          throw new Error(
            "Payment ID is missing from the URL."
          );
        }

        console.log(
          "QuickPay: Fetching payment reference:",
          id
        );

        const { data, error: functionError } =
          await supabase.functions.invoke(
            "demo-checkout",
            {
              body: {
                id,
                action: "get",
              },
            }
          );

        if (functionError) {
          const message = await getFunctionError(
            functionError
          );
          throw new Error(message);
        }

        if (data?.error) {
          throw new Error(data.error);
        }

        if (!data?.payment?.id) {
          console.error(
            "Unexpected checkout response:",
            data
          );

          throw new Error(
            "Payment details are missing from the checkout response."
          );
        }

        console.log(
          "QuickPay: Payment loaded successfully:",
          data.payment
        );

        if (active) {
          setPayment(data.payment);
        }
      } catch (err) {
        console.error(
          "QuickPay checkout error:",
          err
        );

        if (active) {
          setError(
            err?.message ||
              "Unable to load payment request."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadPayment();

    return () => {
      active = false;
    };
  }, [id]);

  // ==========================================
  // CLEAN UP AUDIO AND ANIMATION TIMERS
  // ==========================================
  useEffect(() => {
    return () => {
      if (celebrationTimerRef.current) {
        clearTimeout(celebrationTimerRef.current);
      }

      if (audioContextRef.current) {
        audioContextRef.current
          .close()
          .catch(() => {});

        audioContextRef.current = null;
      }
    };
  }, []);

  // ==========================================
  // SIMULATE PAYMENT COMPLETION
  // ==========================================
  async function completePayment() {
    if (
      !payment ||
      payment.status !== "pending" ||
      processing
    ) {
      return;
    }

    setProcessing(true);
    setError("");

    // Initialize audio during the user's click.
    if (soundEnabled) {
      try {
        const AudioContextClass =
          window.AudioContext ||
          window.webkitAudioContext;

        if (AudioContextClass) {
          if (!audioContextRef.current) {
            audioContextRef.current =
              new AudioContextClass();
          }

          await audioContextRef.current.resume();
        }
      } catch (audioError) {
        console.warn(
          "QuickPay audio unavailable:",
          audioError
        );
      }
    }

    try {
      const { data, error: functionError } =
        await supabase.functions.invoke(
          "demo-checkout",
          {
            body: {
              id,
              action: "complete",
            },
          }
        );

      if (functionError) {
        const message = await getFunctionError(
          functionError
        );
        throw new Error(message);
      }

      if (data?.error) {
        throw new Error(data.error);
      }

      if (
        data?.success !== true ||
        data?.payment?.status !== "success"
      ) {
        throw new Error(
          "Server did not confirm the simulated payment."
        );
      }

      // Only show success after server confirmation.
      setPayment((previous) => ({
        ...previous,
        ...data.payment,
        status: "success",
      }));

      setCelebrating(true);

      if (soundEnabled) {
        playSuccessSound(audioContextRef.current);
      }

      if (celebrationTimerRef.current) {
        clearTimeout(celebrationTimerRef.current);
      }

      celebrationTimerRef.current = setTimeout(() => {
        setCelebrating(false);
      }, 2200);

      console.log(
        "QuickPay: Demo payment completed.",
        data.payment.id
      );
    } catch (err) {
      console.error(
        "QuickPay completion error:",
        err
      );

      setError(
        err?.message ||
          "The demo payment could not be completed. Refresh to check its status."
      );
    } finally {
      setProcessing(false);
    }
  }

  const amount = payment
    ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(Number(payment.amount))
    : "";

  const success = payment?.status === "success";

  return (
    <div className="checkout-page min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl shadow-slate-200/70 overflow-hidden border border-white">

        {/* QUICKPAY HEADER */}
        <div className="relative bg-slate-950 px-7 py-8 text-white overflow-hidden">
          <div hidden />

          <div className="relative flex justify-between items-center">

            <div className="flex items-center gap-3">
              <div className="bg-emerald-500 p-2 rounded-xl">
                <Wallet size={26} />
              </div>

              <div>
                <h1 className="text-2xl font-bold">
                  QuickPay
                </h1>

                <p className="text-xs text-slate-400">
                  Demo checkout
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                setSoundEnabled((previous) => !previous)
              }
              aria-label={
                soundEnabled
                  ? "Mute sound"
                  : "Enable sound"
              }
              aria-pressed={soundEnabled}
              className="rounded-xl p-3 bg-white/10 hover:bg-white/20 transition"
            >
              {soundEnabled ? (
                <Volume2 size={20} />
              ) : (
                <VolumeX size={20} />
              )}
            </button>
          </div>
        </div>

        {/* MAIN CHECKOUT */}
        <div className="p-7 sm:p-8">

          {/* LOADING */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-14">
              <LoaderCircle
                size={52}
                className="text-emerald-600 animate-spin motion-reduce:animate-none"
              />

              <h2 className="mt-6 font-semibold text-slate-800">
                Loading payment...
              </h2>

              <p className="text-sm text-slate-500 mt-2">
                Please wait a moment
              </p>
            </div>

          ) : !payment ? (

            /* PAYMENT LOAD ERROR */
            <div
              role="alert"
              className="py-12 text-center"
            >
              <h2 className="text-xl font-bold text-red-600">
                Unable to Load Payment
              </h2>

              <p className="text-slate-500 text-sm mt-3 break-words">
                {error || "Invalid payment reference."}
              </p>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-6 rounded-xl bg-slate-900 px-5 py-3 text-white text-sm font-semibold hover:bg-slate-800 transition"
              >
                Try Again
              </button>
            </div>

          ) : (
            <>

              {/* AMOUNT */}
              {!success && !processing && (
                <div className="text-center">
                  <p className="text-sm text-slate-500">
                    Amount Requested
                  </p>

                  <h2 className="text-4xl font-bold text-slate-900 mt-3">
                    {amount}
                  </h2>

                  <span className="inline-block mt-4 rounded-full bg-amber-50 text-amber-700 px-4 py-2 text-xs font-semibold">
                    {payment.status === "pending"
                      ? "Demo Payment Pending"
                      : "Payment Closed"}
                  </span>
                </div>
              )}

              {/* PROCESSING ANIMATION */}
              {processing && (
                <div
                  role="status"
                  aria-live="polite"
                  className="text-center py-12"
                >
                  <div className="relative mx-auto w-28 h-28 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border-4 border-emerald-100" />

                    <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-emerald-500 border-r-emerald-500 animate-spin motion-reduce:animate-none" />

                    <Wallet
                      size={42}
                      className="text-emerald-600"
                    />
                  </div>

                  <h2 className="text-xl font-bold text-slate-900 mt-8">
                    Processing Demo Payment
                  </h2>

                  <p className="text-sm text-slate-500 mt-3">
                    Waiting for server confirmation...
                  </p>

                  <div className="flex justify-center gap-2 mt-7">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="w-2.5 h-2.5 bg-emerald-500 rounded-full qp-loading-dot"
                        style={{
                          animationDelay: `${i * 150}ms`,
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* SUCCESS ANIMATION */}
              {success && !processing && (
                <div
                  role="status"
                  aria-live="polite"
                  className="qp-accepted"
                >
                  <div className="relative">
                    <span className="qp-accepted-mark">
                      <Check
                        size={34}
                        aria-hidden="true"
                      />
                    </span>

                    {celebrating &&
                      confettiPieces.map((piece) => (
                        <span
                          key={piece.id}
                          className="qp-confetti"
                          style={{
                            backgroundColor: piece.color,
                            "--dx": `${
                              Math.cos(piece.angle) *
                              piece.distance
                            }px`,
                            "--dy": `${
                              Math.sin(piece.angle) *
                              piece.distance
                            }px`,
                            "--delay": `${
                              piece.id * 20
                            }ms`,
                          }}
                        />
                      ))}
                  </div>

                  <h2>Demo payment accepted</h2>
                  <strong>{amount}</strong>

                  <p>
                    Simulation complete · No money transferred
                  </p>
                </div>
              )}

              {/* PAYMENT DETAILS */}
              {!processing && (
                <div className="mt-8 bg-slate-50 rounded-2xl p-5 space-y-4">

                  <div>
                    <p className="text-xs text-slate-500">
                      Payment Reference
                    </p>

                    <p className="text-xs font-medium break-all mt-1">
                      {payment.id}
                    </p>
                  </div>

                  <div className="border-t border-slate-200 pt-4">
                    <p className="text-xs text-slate-500">
                      Payment Description
                    </p>

                    <p className="font-medium text-slate-800 mt-1 break-words">
                      {payment.description ||
                        "Payment request"}
                    </p>
                  </div>

                  <div className="border-t border-slate-200 pt-4 flex justify-between">
                    <span className="text-sm text-slate-500">
                      Status
                    </span>

                    <span
                      className={
                        success
                          ? "text-sm font-semibold text-emerald-600"
                          : "text-sm font-semibold text-amber-600"
                      }
                    >
                      {success
                        ? "Demo Success"
                        : payment.status}
                    </span>
                  </div>
                </div>
              )}

              {/* PAYMENT BUTTON */}
              {payment.status === "pending" &&
                !processing && (
                  <button
                    type="button"
                    onClick={completePayment}
                    className="qp-pay w-full mt-7 flex items-center justify-center gap-3 bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-2xl font-semibold text-lg shadow-lg shadow-emerald-200 transition-all hover:-translate-y-0.5 motion-reduce:transform-none"
                  >
                    Complete Demo Payment
                    <ArrowRight size={21} />
                  </button>
                )}

              {/* CLOSED PAYMENT */}
              {!success &&
                !processing &&
                payment.status !== "pending" && (
                  <p className="text-center text-red-600 text-sm mt-6">
                    This payment request can no longer be completed.
                  </p>
                )}

              {/* COMPLETION ERROR */}
              {error && (
                <p
                  role="alert"
                  className="mt-5 bg-red-50 text-red-600 text-sm rounded-xl p-4 break-words"
                >
                  {error}
                </p>
              )}

              {/* RECEIPT */}
              {success && !processing && (
                <PaymentReceipt payment={payment} />
              )}

              {/* SIMULATION DISCLAIMER */}
              <div className="mt-7 flex items-center justify-center gap-2 text-slate-400 text-xs">
                <ShieldCheck size={16} />
                Demo Only — No Real Money Transferred
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}


import { useState } from "react";
import {  Mail, Lock } from "lucide-react";
import { supabase } from "../lib/supabaseClient";

export default function Auth() {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setErrorMessage("");

    try {
      if (isSignup) {
        const { data, error } =
          await supabase.auth.signUp({
            email,
            password,
          });

        if (error) throw error;

        if (data.session) {
          setMessage("Account created successfully!");
        } else {
          setMessage(
            "Check your email for a confirmation link before signing in."
          );
        }
      } else {
        const { error } =
          await supabase.auth.signInWithPassword({
            email,
            password,
          });

        if (error) throw error;
      }
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page min-h-screen flex items-center justify-center p-4">

      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">

        <span className="wordmark">QuickPay.</span>
        <h1 className="auth-title">{isSignup ? "Create an account" : "Merchant sign in"}</h1>
        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div>
            <label className="block text-sm font-medium mb-2">
              Email Address
            </label>

            <div className="flex items-center border border-slate-300 rounded-xl px-3">
              <Mail
                size={18}
                className="text-slate-400"
              />

              <input
                type="email"
                required
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                placeholder="merchant@example.com"
                className="w-full p-3 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Password
            </label>

            <div className="flex items-center border border-slate-300 rounded-xl px-3">
              <Lock
                size={18}
                className="text-slate-400"
              />

              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                placeholder="Enter password"
                className="w-full p-3 outline-none"
              />
            </div>
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="text-sm text-red-600"
            >
              {errorMessage}
            </p>
          )}

          {message && (
            <p className="text-sm text-emerald-600">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 text-white py-3 rounded-xl font-semibold hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : isSignup
              ? "Create Account"
              : "Sign In"}
          </button>
        </form>

        <p className="text-center text-sm mt-6">
          {isSignup
            ? "Already have an account?"
            : "Don't have an account?"}

          <button
            type="button"
            onClick={() => {
              setIsSignup(!isSignup);
              setErrorMessage("");
              setMessage("");
            }}
            className="text-emerald-600 font-semibold ml-2"
          >
            {isSignup ? "Sign In" : "Sign Up"}
          </button>
        </p>

        <p className="text-center text-xs text-slate-400 mt-8">
          QuickPay Merchant Platform
        </p>
      </div>
    </div>
  );
}

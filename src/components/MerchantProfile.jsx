
import { useEffect, useState } from "react";
import { Building2, Save, UserRound } from "lucide-react";
import { supabase } from "../lib/supabaseClient";

export default function MerchantProfile({ user }) {
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      setLoading(true);
      setErrorMessage("");

      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, business_name")
        .eq("id", user.id)
        .maybeSingle();

      if (!active) return;

      if (error) {
        setErrorMessage(error.message);
      } else {
        setFullName(data?.full_name || "");
        setBusinessName(data?.business_name || "");
      }

      setLoading(false);
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [user.id]);

  async function saveProfile(event) {
    event.preventDefault();

    if (!fullName.trim() || !businessName.trim()) {
      setErrorMessage("Please complete both fields.");
      return;
    }

    setSaving(true);
    setMessage("");
    setErrorMessage("");

    const { error } = await supabase
      .from("profiles")
      .upsert(
        {
          id: user.id,
          full_name: fullName.trim(),
          business_name: businessName.trim(),
        },
        { onConflict: "id" }
      );

    if (error) {
      setErrorMessage(error.message);
    } else {
      setMessage("Business profile saved successfully!");
    }

    setSaving(false);
  }

  return (
    <div className="max-w-2xl bg-white border
      border-slate-200 rounded-2xl shadow-sm p-6 md:p-8">

      <div className="flex items-center gap-3 mb-7">
        <div className="bg-emerald-100 p-3 rounded-xl">
          <Building2 className="text-emerald-600" size={25}/>
        </div>

        <div>
          <h2 className="text-xl font-bold">
            Merchant Profile
          </h2>
          <p className="text-sm text-slate-500">
            Manage your business information
          </p>
        </div>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading profile...</p>
      ) : (
        <form onSubmit={saveProfile} className="space-y-5">

          <div>
            <label className="block text-sm font-medium mb-2">
              Full Name
            </label>

            <div className="flex items-center border
              border-slate-300 rounded-xl px-3">
              <UserRound size={19} className="text-slate-400"/>

              <input
                required
                maxLength={100}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full p-3 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Business Name
            </label>

            <div className="flex items-center border
              border-slate-300 rounded-xl px-3">
              <Building2 size={19} className="text-slate-400"/>

              <input
                required
                maxLength={150}
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Enter your business name"
                className="w-full p-3 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Registered Email
            </label>

            <input
              type="email"
              value={user.email || ""}
              disabled
              className="w-full border border-slate-200
                bg-slate-100 rounded-xl p-3 text-slate-500"
            />
          </div>

          {errorMessage && (
            <p role="alert" className="text-red-600 text-sm">
              {errorMessage}
            </p>
          )}

          {message && (
            <p className="text-emerald-600 text-sm">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2
              w-full bg-emerald-600 hover:bg-emerald-700
              disabled:opacity-50 text-white py-3
              rounded-xl font-semibold"
          >
            <Save size={18}/>
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>
      )}
    </div>
  );
}

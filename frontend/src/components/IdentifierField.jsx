import { useState } from "react";

// A single field that accepts either an email or a mobile number.
// The segmented toggle only changes placeholder/keyboard hints — the
// backend auto-detects which one was entered.
export default function IdentifierField({ value, onChange }) {
  const [mode, setMode] = useState("email"); // "email" | "mobile"

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label htmlFor="identifier" className="block text-sm font-medium text-charcoal/80">
          Email or mobile number
        </label>
        <div className="inline-flex rounded-full bg-ink/5 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => setMode("email")}
            className={`focus-ring px-2.5 py-1 rounded-full transition ${
              mode === "email" ? "bg-white shadow-sm text-ink" : "text-charcoal/50"
            }`}
          >
            Email
          </button>
          <button
            type="button"
            onClick={() => setMode("mobile")}
            className={`focus-ring px-2.5 py-1 rounded-full transition ${
              mode === "mobile" ? "bg-white shadow-sm text-ink" : "text-charcoal/50"
            }`}
          >
            Mobile
          </button>
        </div>
      </div>
      <input
        id="identifier"
        type={mode === "email" ? "email" : "tel"}
        inputMode={mode === "email" ? "email" : "tel"}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={mode === "email" ? "you@example.com" : "+91 98765 43210"}
        className="focus-ring w-full rounded-xl border border-ink/10 bg-white px-4 py-3 text-sm shadow-sm placeholder:text-charcoal/30"
      />
    </div>
  );
}

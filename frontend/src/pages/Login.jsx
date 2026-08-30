import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import BrandPanel from "../components/BrandPanel.jsx";
import IdentifierField from "../components/IdentifierField.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(identifier.trim(), password);
      navigate("/");
    } catch (err) {
      setError(err?.response?.data?.message || "Couldn't sign in. Check your details.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2 bg-paper">
      <BrandPanel
        heading="Every word, held."
        sub="Samvaad delivers your message, shows when it lands, and when it's truly seen."
      />

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <h2 className="font-display text-3xl font-semibold text-ink mb-1">Welcome back</h2>
          <p className="text-charcoal/60 mb-8">Sign in to continue the conversation.</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <IdentifierField value={identifier} onChange={setIdentifier} />

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-charcoal/80 mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="focus-ring w-full rounded-xl border border-ink/10 bg-white px-4 py-3 text-sm shadow-sm placeholder:text-charcoal/30"
              />
            </div>

            {error && (
              <p className="text-sm text-rose-600 bg-rose-50 border border-rose-100 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="focus-ring w-full rounded-xl bg-ink text-paper font-medium py-3 text-sm tracking-wide transition hover:bg-ink-700 disabled:opacity-60"
            >
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="mt-8 text-sm text-charcoal/60">
            New to Samvaad?{" "}
            <Link to="/register" className="text-saffron-600 font-medium hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

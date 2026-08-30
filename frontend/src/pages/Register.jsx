import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import BrandPanel from "../components/BrandPanel.jsx";
import IdentifierField from "../components/IdentifierField.jsx";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(name.trim(), identifier.trim(), password);
      navigate("/");
    } catch (err) {
      setError(err?.response?.data?.message || "Couldn't create your account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2 bg-paper">
      <BrandPanel
        heading="Start the samvaad."
        sub="One account, every device. Real-time chat and video, without the noise."
      />

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <h2 className="font-display text-3xl font-semibold text-ink mb-1">Create your account</h2>
          <p className="text-charcoal/60 mb-8">Takes less than a minute.</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-charcoal/80 mb-1.5">
                Full name
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ananya Sharma"
                className="focus-ring w-full rounded-xl border border-ink/10 bg-white px-4 py-3 text-sm shadow-sm placeholder:text-charcoal/30"
              />
            </div>

            <IdentifierField value={identifier} onChange={setIdentifier} />

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-charcoal/80 mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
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
              className="focus-ring w-full rounded-xl bg-saffron text-white font-medium py-3 text-sm tracking-wide transition hover:bg-saffron-600 disabled:opacity-60"
            >
              {submitting ? "Creating account…" : "Create account"}
            </button>
          </form>

          <p className="mt-8 text-sm text-charcoal/60">
            Already on Samvaad?{" "}
            <Link to="/login" className="text-saffron-600 font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

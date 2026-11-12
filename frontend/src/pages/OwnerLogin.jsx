import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api, formatApiErrorDetail } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export default function OwnerLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { setUser } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      setUser(data);
      toast.success("Welcome back.");
      navigate("/owner");
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F1E6] text-[#2b241d] antialiased flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <a href="/" data-testid="login-brand-link" className="flex items-center gap-3 justify-center mb-10">
          <svg className="w-8 h-8 text-[#996d38]" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <circle cx="16" cy="16" r="14" stroke="#996d38" strokeWidth="1.5" />
            <path d="M11 10V22M11 16L15 11M11 16L15 21M17 10V22M17 16L21 11M17 16L21 21" stroke="#2b241d" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <div className="flex flex-col">
            <span className="font-serif-display text-2xl font-bold tracking-tight leading-none">KeedaKleen</span>
            <span className="text-[10px] tracking-[0.14em] uppercase text-[#996d38] font-semibold">Owner Access</span>
          </div>
        </a>

        <div className="bg-[#f6f1e8] border border-[#e5dcd0] p-8 rounded-xl shadow-md">
          <h1 className="font-serif-display text-2xl mb-6" data-testid="login-heading">Owner Sign In</h1>
          <form data-testid="login-form" className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="login-email" className="block text-xs uppercase tracking-[0.14em] text-[#615243] mb-2 font-medium">Email</label>
              <input id="login-email" data-testid="login-email-input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-[#fcfaf6] border border-[#d8ccbc] focus:border-[#996d38] text-sm px-4 py-3 rounded outline-none transition-colors" />
            </div>
            <div>
              <label htmlFor="login-password" className="block text-xs uppercase tracking-[0.14em] text-[#615243] mb-2 font-medium">Password</label>
              <input id="login-password" data-testid="login-password-input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-[#fcfaf6] border border-[#d8ccbc] focus:border-[#996d38] text-sm px-4 py-3 rounded outline-none transition-colors" />
            </div>
            <button type="submit" data-testid="login-submit-btn" disabled={submitting} className="w-full bg-[#2b241d] hover:bg-[#996d38] disabled:opacity-60 text-[#fcfaf6] text-xs uppercase tracking-[0.16em] py-4 rounded transition-colors shadow">
              {submitting ? "Signing in…" : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

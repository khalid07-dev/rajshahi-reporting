import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, Loader2, Lock, ShieldCheck, User } from "lucide-react";
import { useAuth } from "../lib/auth";
import { isConfigured } from "../lib/supabase";
import { THANAS } from "../lib/thanas";

export default function Login() {
  const { loginAdmin, loginThana } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"thana" | "admin">("thana");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submitThana(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await loginThana(code.trim(), password);
    setBusy(false);
    if (!res.ok) setError(res.error ?? "লগইন করা যায়নি।");
    else navigate("/");
  }

  async function submitAdmin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await loginAdmin(email, adminPassword);
    setBusy(false);
    if (!res.ok) setError(res.error ?? "লগইন করা যায়নি।");
    else navigate("/");
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-2xl border border-slate-200 bg-white shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-pine-950 to-pine-800 px-6 py-5 text-center text-white">
          <ShieldCheck size={40} className="mx-auto mb-2 text-gold-400" />
          <h1 className="text-[20px] font-bold">রাজশাহী মহানগরী রিপোর্টিং সিস্টেম</h1>
          <p className="text-[13.5px] text-emerald-200 mt-1">শুধুমাত্র অনুমোদিত থানা ও অ্যাডমিনদের জন্য</p>
        </div>
        {!isConfigured && (
          <p className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-[13px] text-amber-800">
            সিস্টেম সেটআপ চলছে — Supabase সংযোগ এখনো যুক্ত হয়নি।
          </p>
        )}
        <div className="flex border-b border-slate-200">
          <button onClick={() => { setTab("thana"); setError(""); }}
            className={`flex-1 py-3 text-[15px] font-semibold ${tab === "thana" ? "text-pine-800 border-b-2 border-pine-700 bg-pine-50" : "text-slate-500"}`}>
            থানা লগইন
          </button>
          <button onClick={() => { setTab("admin"); setError(""); }}
            className={`flex-1 py-3 text-[15px] font-semibold ${tab === "admin" ? "text-pine-800 border-b-2 border-pine-700 bg-pine-50" : "text-slate-500"}`}>
            অ্যাডমিন লগইন
          </button>
        </div>
        <div className="p-6">
          {tab === "thana" ? (
            <form onSubmit={submitThana} className="space-y-4">
              <div>
                <label className="mb-1 block text-[14px] font-semibold text-slate-700">থানা</label>
                <select value={code} onChange={(e) => setCode(e.target.value)} required
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-[15px] focus:outline-none focus:ring-2 focus:ring-pine-600 bg-white">
                  <option value="">থানা নির্বাচন করুন</option>
                  {THANAS.map((t) => (
                    <option key={t.code} value={t.code}>{t.code} — {t.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[14px] font-semibold text-slate-700">পাসওয়ার্ড</label>
                <div className="relative">
                  <KeyRound size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
                    placeholder="থানার পাসওয়ার্ড" autoComplete="current-password"
                    className="w-full rounded-lg border border-slate-300 pl-10 pr-3 py-2.5 text-[15px] focus:outline-none focus:ring-2 focus:ring-pine-600" />
                </div>
                <p className="mt-1 text-[12.5px] text-slate-500">থানা কোড ও পাসওয়ার্ড মহানগরী অফিস থেকে দেওয়া হয়। পাসওয়ার্ড ভুলে গেলে অফিসে যোগাযোগ করুন।</p>
              </div>
              {error && <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-[13.5px] text-red-700">{error}</p>}
              <button disabled={busy} className="w-full rounded-lg bg-pine-800 hover:bg-pine-900 text-white py-3 text-[15.5px] font-bold disabled:opacity-60 flex items-center justify-center gap-2">
                {busy && <Loader2 size={17} className="animate-spin" />} লগইন করুন
              </button>
            </form>
          ) : (
            <form onSubmit={submitAdmin} className="space-y-4">
              <div>
                <label className="mb-1 block text-[14px] font-semibold text-slate-700">ইমেইল</label>
                <div className="relative">
                  <User size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                    placeholder="admin@example.com" autoComplete="username"
                    className="w-full rounded-lg border border-slate-300 pl-10 pr-3 py-2.5 text-[15px] focus:outline-none focus:ring-2 focus:ring-pine-600" />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[14px] font-semibold text-slate-700">পাসওয়ার্ড</label>
                <div className="relative">
                  <Lock size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="password" value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} required
                    placeholder="অ্যাডমিন পাসওয়ার্ড" autoComplete="current-password"
                    className="w-full rounded-lg border border-slate-300 pl-10 pr-3 py-2.5 text-[15px] focus:outline-none focus:ring-2 focus:ring-pine-600" />
                </div>
              </div>
              {error && <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-[13.5px] text-red-700">{error}</p>}
              <button disabled={busy} className="w-full rounded-lg bg-pine-800 hover:bg-pine-900 text-white py-3 text-[15.5px] font-bold disabled:opacity-60 flex items-center justify-center gap-2">
                {busy && <Loader2 size={17} className="animate-spin" />} লগইন করুন
              </button>
            </form>
          )}
        </div>
      </div>
      <p className="mt-4 text-center text-[12.5px] text-slate-500">
        এই সিস্টেমে নিজে অ্যাকাউন্ট খোলা যায় না। লগইন তথ্য শুধুমাত্র মহানগরী অফিস থেকে দেওয়া হয়।
      </p>
    </div>
  );
}

import { useEffect, useState } from "react";
import { AlarmClock, KeyRound, Loader2, MailCheck, MapPin, Settings, Trash2, UserPlus } from "lucide-react";
import {
  addThana,
  createAdminAccount,
  fetchDeadlineDay,
  setDeadlineDay,
  listAdminRoles,
  removeAdminRole,
  resendAdminCode,
  verifyAdminCode,
} from "../lib/api";
import { toBn } from "../lib/bn";

export default function UserManage() {
  const [admins, setAdmins] = useState<{ user_id: string; email: string; role: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"super_admin" | "admin">("admin");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  // কোড যাচাই বাকি থাকলে ঐ ইমেইল এখানে থাকে
  const [pendingEmail, setPendingEmail] = useState("");
  const [pendingRole, setPendingRole] = useState<"super_admin" | "admin">("admin");
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [deadlineDay, setDeadlineDayState] = useState(10);
  const [deadlineMsg, setDeadlineMsg] = useState("");
  useEffect(() => { fetchDeadlineDay().then(setDeadlineDayState).catch(() => {}); }, []);
  // নতুন থানা
  const [thanaName, setThanaName] = useState("");
  const [amirName, setAmirName] = useState("");
  const [population, setPopulation] = useState("");
  const [targetAnnual, setTargetAnnual] = useState("");
  const [targetHalf, setTargetHalf] = useState("");
  const [thanaPassword, setThanaPassword] = useState("");
  const [addingThana, setAddingThana] = useState(false);
  const [newThana, setNewThana] = useState<{ code: string; name: string; password: string | null } | null>(null);

  async function load() {
    setLoading(true);
    try {
      setAdmins(await listAdminRoles());
    } catch {
      setErr("তালিকা লোড করা যায়নি।");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function addAdmin(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setErr("");
    if (password.length < 10) {
      setErr("পাসওয়ার্ড কমপক্ষে ১০ অক্ষরের হতে হবে।");
      return;
    }
    setBusy(true);
    const res = await createAdminAccount(email, password, role);
    setBusy(false);
    if (res.state === "error") {
      setErr(res.error);
      return;
    }
    setPassword("");
    if (res.state === "done") {
      setMsg(`${res.email}-কে ${role === "super_admin" ? "সুপার অ্যাডমিন" : "অ্যাডমিন"} হিসেবে যোগ করা হয়েছে। এখন তিনি এই ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করতে পারবেন।`);
      setEmail("");
      load();
      return;
    }
    setPendingEmail(res.email);
    setPendingRole(role);
    setCode("");
    setMsg(`${res.email} ইমেইলে যাচাই বার্তা পাঠানো হয়েছে। ইমেইলের লিংকে ক্লিক করলেই, অথবা কোড এলে নিচে কোড বসালেই, ${role === "super_admin" ? "সুপার অ্যাডমিন" : "অ্যাডমিন"} যোগ সম্পন্ন হবে।`);
    load();
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setErr("");
    setVerifying(true);
    const res = await verifyAdminCode(pendingEmail, code);
    setVerifying(false);
    if (!res.ok) {
      setErr(res.error ?? "কোড যাচাই হয়নি।");
      return;
    }
    setMsg(`সম্পন্ন — ${pendingEmail} এখন ${pendingRole === "super_admin" ? "সুপার অ্যাডমিন" : "অ্যাডমিন"}। তিনি ইমেইল ও দেওয়া পাসওয়ার্ড দিয়ে লগইন করতে পারবেন।`);
    setPendingEmail("");
    setCode("");
    setEmail("");
    load();
  }

  async function resendCode() {
    setMsg("");
    setErr("");
    const res = await resendAdminCode(pendingEmail);
    if (!res.ok) {
      setErr(res.error ?? "কোড পাঠানো যায়নি।");
      return;
    }
    setMsg(`${pendingEmail} ইমেইলে নতুন কোড পাঠানো হয়েছে।`);
  }

  async function submitThana(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setErr("");
    setNewThana(null);
    const numOrNull = (v: string) => {
      const n = Number(v.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))).replace(/[^0-9]/g, ""));
      return v.trim() === "" || !Number.isFinite(n) ? null : n;
    };
    if (thanaPassword && thanaPassword.length < 10) {
      setErr("থানার পাসওয়ার্ড দিলে কমপক্ষে ১০ অক্ষরের হতে হবে — নয়তো খালি রাখুন, অটো তৈরি হবে।");
      return;
    }
    setAddingThana(true);
    const res = await addThana({
      name: thanaName,
      amirName,
      population: numOrNull(population),
      targetAnnual: numOrNull(targetAnnual),
      targetHalfYearly: numOrNull(targetHalf),
      password: thanaPassword,
    });
    setAddingThana(false);
    if (!res.ok) {
      setErr(res.error ?? "থানা যোগ করা যায়নি।");
      return;
    }
    setNewThana({ code: res.code ?? "", name: thanaName.trim(), password: res.password ?? null });
    setMsg(`নতুন থানা যোগ হয়েছে — কোড ${res.code}। এখন থেকে লগইন তালিকা ও মহানগরী রিপোর্টে এই থানা দেখা যাবে।`);
    setThanaName("");
    setAmirName("");
    setPopulation("");
    setTargetAnnual("");
    setTargetHalf("");
    setThanaPassword("");
  }

  async function remove(emailToRemove: string) {
    if (!window.confirm(`${emailToRemove}-এর অ্যাডমিন রোল তুলে নেওয়া হবে?`)) return;
    try {
      await removeAdminRole(emailToRemove);
      setMsg("রোল তুলে নেওয়া হয়েছে।");
      load();
    } catch {
      setErr("রোল তোলা যায়নি।");
    }
  }

  const inputCls =
    "w-full rounded-lg border border-slate-300 px-3 py-2.5 text-[14.5px] focus:outline-none focus:ring-2 focus:ring-pine-600";

  return (
    <div className="space-y-5">
      <h1 className="text-[22px] font-bold text-pine-950 flex items-center gap-2">
        <Settings size={22} /> সেটিংস
      </h1>
      <p className="text-[14px] text-slate-600">
        এখান থেকে নতুন অ্যাডমিন ও সুপার অ্যাডমিন যোগ করা যায়। ইমেইল ও পাসওয়ার্ড (কমপক্ষে ১০ অক্ষর) দিয়ে
        যোগ করলে ঐ ইমেইলে যাচাই বার্তা যাবে — ইমেইলের লিংকে ক্লিক করলেই, অথবা কোড এলে কোডটি বসালেই, যোগ সম্পন্ন হবে।
      </p>
      {msg && <p className="rounded-lg bg-emerald-50 border border-emerald-300 px-3 py-2 text-[14px] text-emerald-800">{msg}</p>}
      {err && <p className="rounded-lg bg-red-50 border border-red-300 px-3 py-2 text-[14px] text-red-800">{err}</p>}

      <form onSubmit={addAdmin} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
        <h2 className="text-[16px] font-bold text-pine-900 flex items-center gap-2">
          <UserPlus size={18} /> অ্যাডমিন / সুপার অ্যাডমিন যোগ করুন
        </h2>
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-[220px]">
            <label className="mb-1 block text-[13.5px] font-semibold text-slate-700">ইমেইল</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              placeholder="admin@example.com" className={inputCls} />
          </div>
          <div className="flex-1 min-w-[220px]">
            <label className="mb-1 block text-[13.5px] font-semibold text-slate-700">পাসওয়ার্ড (কমপক্ষে ১০ অক্ষর)</label>
            <input type="text" value={password} onChange={(e) => setPassword(e.target.value)} required
              minLength={10} placeholder="নিজে লিখে দিন" autoComplete="off" className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-[13.5px] font-semibold text-slate-700">রোল</label>
            <select value={role} onChange={(e) => setRole(e.target.value as "super_admin" | "admin")}
              className="rounded-lg border border-slate-300 px-3 py-2.5 text-[14.5px] bg-white">
              <option value="admin">অ্যাডমিন</option>
              <option value="super_admin">সুপার অ্যাডমিন</option>
            </select>
          </div>
          <button disabled={busy}
            className="flex items-center gap-1.5 rounded-lg bg-pine-700 text-white px-5 py-2.5 text-[14.5px] font-bold disabled:opacity-60">
            <UserPlus size={16} /> {busy ? "যোগ করা হচ্ছে…" : "যোগ করুন"}
          </button>
        </div>
        <p className="text-[13px] text-slate-500">
          যোগ করার পর ঐ ইমেইলে যাচাই বার্তা যাবে। যাচাই সম্পন্ন না হওয়া পর্যন্ত তিনি লগইন করতে পারবেন না।
        </p>
      </form>

      {pendingEmail && (
        <form onSubmit={verifyCode} className="rounded-xl border border-amber-300 bg-amber-50 p-4 shadow-sm space-y-3">
          <h2 className="text-[16px] font-bold text-amber-900 flex items-center gap-2">
            <MailCheck size={18} /> ইমেইলের কোড বসান
          </h2>
          <p className="text-[14px] text-amber-900">
            {pendingEmail} ইমেইলে যাচাই বার্তা গেছে। ইমেইলের লিংকে ক্লিক করলেই সম্পন্ন হবে; কোড এলে কোডটি এখানে বসালেও হবে — তাহলেই{" "}
            {pendingRole === "super_admin" ? "সুপার অ্যাডমিন" : "অ্যাডমিন"} যোগ সম্পন্ন হবে।
          </p>
          <div className="flex flex-wrap gap-3 items-end">
            <div className="min-w-[200px]">
              <label className="mb-1 block text-[13.5px] font-semibold text-amber-900">যাচাই কোড</label>
              <input value={code} onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ""))}
                required inputMode="numeric" placeholder="৬ সংখ্যার কোড"
                className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2.5 text-[16px] tracking-[0.3em] focus:outline-none focus:ring-2 focus:ring-amber-500" />
            </div>
            <button disabled={verifying}
              className="flex items-center gap-1.5 rounded-lg bg-amber-600 text-white px-5 py-2.5 text-[14.5px] font-bold disabled:opacity-60">
              <KeyRound size={16} /> {verifying ? "যাচাই হচ্ছে…" : "কোড যাচাই করুন"}
            </button>
            <button type="button" onClick={resendCode}
              className="text-[13.5px] font-semibold text-amber-800 hover:underline">
              কোড আসেনি? আবার পাঠান
            </button>
          </div>
        </form>
      )}

      <form onSubmit={submitThana} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
        <h2 className="text-[16px] font-bold text-pine-900 flex items-center gap-2">
          <MapPin size={18} /> থানা যুক্ত করুন
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[13.5px] font-semibold text-slate-700">থানার নাম</label>
            <input value={thanaName} onChange={(e) => setThanaName(e.target.value)} required
              placeholder="যেমন: নতুন থানা" className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-[13.5px] font-semibold text-slate-700">আমীরের নাম (ঐচ্ছিক)</label>
            <input value={amirName} onChange={(e) => setAmirName(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-[13.5px] font-semibold text-slate-700">জনসংখ্যা (ঐচ্ছিক)</label>
            <input value={population} onChange={(e) => setPopulation(e.target.value)} inputMode="numeric" className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-[13.5px] font-semibold text-slate-700">বার্ষিক টার্গেট (ঐচ্ছিক)</label>
            <input value={targetAnnual} onChange={(e) => setTargetAnnual(e.target.value)} inputMode="numeric" className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-[13.5px] font-semibold text-slate-700">ষান্মাসিক টার্গেট (ঐচ্ছিক)</label>
            <input value={targetHalf} onChange={(e) => setTargetHalf(e.target.value)} inputMode="numeric" className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-[13.5px] font-semibold text-slate-700">লগইন পাসওয়ার্ড (ঐচ্ছিক)</label>
            <input type="text" value={thanaPassword} onChange={(e) => setThanaPassword(e.target.value)}
              placeholder="খালি রাখলে অটো তৈরি হবে" autoComplete="off" className={inputCls} />
          </div>
        </div>
        <button disabled={addingThana}
          className="flex items-center gap-1.5 rounded-lg bg-pine-700 text-white px-5 py-2.5 text-[14.5px] font-bold disabled:opacity-60">
          <MapPin size={16} /> {addingThana ? "যোগ করা হচ্ছে…" : "থানা যোগ করুন"}
        </button>
        <p className="text-[13px] text-slate-500">
          থানার কোড পরের সিরিয়াল নম্বর হবে। নিজে পাসওয়ার্ড দিলে কমপক্ষে ১০ অক্ষর; খালি রাখলে
          পাসওয়ার্ড অটো তৈরি হয়ে একবার দেখানো হবে — তখনই লিখে রাখুন।
        </p>
        {newThana && (
          <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-[14.5px] text-emerald-900">
            <b>{newThana.name}</b> — থানা কোড: <b>{newThana.code}</b>
            {newThana.password ? (
              <> • লগইন পাসওয়ার্ড: <b className="font-mono">{newThana.password}</b> (এখনই লিখে রাখুন, পরে আর দেখা যাবে না)</>
            ) : (
              <> • লগইন পাসওয়ার্ড আপনার দেওয়াটাই</>
            )}
          </div>
        )}
      </form>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-[16px] font-bold text-pine-900 mb-3 flex items-center gap-2"><AlarmClock size={18} /> রিপোর্ট জমার শেষ তারিখ</h2>
        <p className="text-[13.5px] text-slate-500 mb-3">
          প্রতি মাসের রিপোর্ট পরের মাসের এই তারিখের মধ্যে জমা দিতে হবে। ড্যাশবোর্ডে সবার কাছে
          বাকি দিনের হিসাব ও সতর্কতা দেখা যাবে।
        </p>
        <div className="flex items-center gap-2 mb-8">
          <select value={deadlineDay} onChange={(e) => setDeadlineDayState(Number(e.target.value))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] bg-white">
            {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>{toBn(d)} তারিখ</option>
            ))}
          </select>
          <button onClick={async () => {
              try { await setDeadlineDay(deadlineDay); setDeadlineMsg("শেষ তারিখ সংরক্ষিত হয়েছে।"); }
              catch { setDeadlineMsg("সংরক্ষণ করা যায়নি।"); }
            }}
            className="rounded-lg bg-pine-800 px-4 py-2 text-white font-semibold hover:bg-pine-700">
            সংরক্ষণ করুন
          </button>
          {deadlineMsg && <span className="text-[14px] font-medium text-pine-800">{deadlineMsg}</span>}
        </div>
        <h2 className="text-[16px] font-bold text-pine-900 mb-3">বর্তমান অ্যাডমিনরা</h2>
        {loading ? (
          <p className="flex items-center gap-2 text-slate-500"><Loader2 className="animate-spin" size={18} /> লোড হচ্ছে…</p>
        ) : admins.length === 0 ? (
          <p className="text-slate-500 text-[14px]">কোনো অ্যাডমিন রোল পাওয়া যায়নি।</p>
        ) : (
          <ul className="space-y-2">
            {admins.map((a) => (
              <li key={a.user_id} className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 px-3 py-2.5">
                <span className="font-semibold text-[14.5px]">{a.email}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-[12.5px] font-bold ${a.role === "super_admin" ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"}`}>
                  {a.role === "super_admin" ? "সুপার অ্যাডমিন" : "অ্যাডমিন"}
                </span>
                <span className="flex-1" />
                <button onClick={() => remove(a.email)} className="flex items-center gap-1 text-[13px] font-semibold text-red-700 hover:underline">
                  <Trash2 size={14} /> রোল তুলে নিন
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

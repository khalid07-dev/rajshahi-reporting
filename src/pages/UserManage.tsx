import { useEffect, useState } from "react";
import { Loader2, ShieldCheck, Trash2, UserPlus } from "lucide-react";
import { listAdminRoles, removeAdminRole, setAdminRole } from "../lib/api";

export default function UserManage() {
  const [admins, setAdmins] = useState<{ user_id: string; email: string; role: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"super_admin" | "admin">("admin");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    try {
      setAdmins(await listAdminRoles());
    } catch {
      setMsg("তালিকা লোড করা যায়নি।");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function addAdmin(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setBusy(true);
    const res = await setAdminRole(email, role);
    setBusy(false);
    if (!res.ok) {
      setMsg(res.error ?? "রোল দেওয়া যায়নি। প্রথমে Supabase Auth-এ ঐ ইমেইলে অ্যাকাউন্ট (ইমেইল+পাসওয়ার্ড) তৈরি করতে হবে।");
      return;
    }
    setMsg(`${email}-কে ${role === "super_admin" ? "সুপার অ্যাডমিন" : "অ্যাডমিন"} রোল দেওয়া হয়েছে।`);
    setEmail("");
    load();
  }

  async function remove(emailToRemove: string) {
    if (!window.confirm(`${emailToRemove}-এর অ্যাডমিন রোল তুলে নেওয়া হবে?`)) return;
    try {
      await removeAdminRole(emailToRemove);
      setMsg("রোল তুলে নেওয়া হয়েছে।");
      load();
    } catch {
      setMsg("রোল তোলা যায়নি।");
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-[22px] font-bold text-pine-950 flex items-center gap-2"><ShieldCheck size={22} /> ব্যবহারকারী ব্যবস্থাপনা (সুপার অ্যাডমিন)</h1>
      <p className="text-[14px] text-slate-600">
        অ্যাডমিন হতে হলে প্রথমে Supabase Dashboard → Authentication-এ ঐ ইমেইলে একটি অ্যাকাউন্ট (ইমেইল+পাসওয়ার্ড) তৈরি করতে হবে,
        তারপর এখানে ইমেইল দিয়ে রোল দিতে হবে। রোল ছাড়া কেউ অ্যাডমিন লগইন করতে পারবে না।
      </p>
      {msg && <p className="rounded-lg bg-emerald-50 border border-emerald-300 px-3 py-2 text-[14px] text-emerald-800">{msg}</p>}

      <form onSubmit={addAdmin} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[220px]">
          <label className="mb-1 block text-[13.5px] font-semibold text-slate-700">অ্যাডমিনের ইমেইল</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="admin@example.com"
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-[14.5px] focus:outline-none focus:ring-2 focus:ring-pine-600" />
        </div>
        <div>
          <label className="mb-1 block text-[13.5px] font-semibold text-slate-700">রোল</label>
          <select value={role} onChange={(e) => setRole(e.target.value as "super_admin" | "admin")}
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-[14.5px] bg-white">
            <option value="admin">অ্যাডমিন</option>
            <option value="super_admin">সুপার অ্যাডমিন</option>
          </select>
        </div>
        <button disabled={busy} className="flex items-center gap-1.5 rounded-lg bg-pine-700 text-white px-5 py-2.5 text-[14.5px] font-bold disabled:opacity-60">
          <UserPlus size={16} /> {busy ? "দেওয়া হচ্ছে…" : "রোল দিন"}
        </button>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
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

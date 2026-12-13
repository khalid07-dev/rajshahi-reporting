import { useEffect, useState } from "react";
import { Check, Copy, KeyRound, Loader2, Lock, LockOpen, Pencil, RefreshCw, X } from "lucide-react";
import { isSuperAdmin, useAuth, generateTempPassword } from "../lib/auth";
import { fetchPasswordAudit, fetchThanaAccounts, fetchThanas, generateThanaPassword, unlockThana, updateThana, type PasswordAuditRow, type ThanaAccountRow, type ThanaRow } from "../lib/api";
import { formatDateBn, toBn } from "../lib/bn";
import { THANAS } from "../lib/thanas";
const numOrNull = (v: string) => { const t = v.trim().replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))); return t === "" ? null : Number(t); };


export default function ThanaManage() {
  const { user } = useAuth();
  const superAdmin = isSuperAdmin(user);
  const [thanas, setThanas] = useState<ThanaRow[]>([]);
  const [accounts, setAccounts] = useState<Record<string, ThanaAccountRow>>({});
  const [unlockBusy, setUnlockBusy] = useState<string | null>(null);
  const [audit, setAudit] = useState<PasswordAuditRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<ThanaRow | null>(null);
  const [editForm, setEditForm] = useState({ amir_name: "", population: "", target_annual: "", target_half_yearly: "" });
  const [saving, setSaving] = useState(false);
  const [newPasswords, setNewPasswords] = useState<Record<string, string>>({});
  const [genBusy, setGenBusy] = useState<string | null>(null);
  const [copied, setCopied] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchThanas(), fetchPasswordAudit().catch(() => [] as PasswordAuditRow[]), fetchThanaAccounts().catch(() => [] as ThanaAccountRow[])])
      .then(([t, a, acc]) => { setThanas(t); setAudit(a); setAccounts(Object.fromEntries(acc.map((x) => [x.thana_code, x]))); })
      .catch(() => setNotice("থানার তালিকা লোড করা যায়নি।"))
      .finally(() => setLoading(false));
  }, []);

  async function doUnlock(code: string) {
    setUnlockBusy(code);
    try {
      await unlockThana(code);
      setAccounts((m) => ({ ...m, [code]: { ...m[code], locked: false, failed_attempts: 0 } }));
      setNotice(`থানা ${toBn(code)}-এর লক খোলা হয়েছে — এখন লগইন করা যাবে।`);
    } catch {
      setNotice("লক খোলা যায়নি — আবার চেষ্টা করুন।");
    } finally {
      setUnlockBusy(null);
    }
  }

  function startEdit(t: ThanaRow) {
    setEditing(t);
    setEditForm({
      amir_name: t.amir_name ?? "",
      population: t.population !== null && t.population !== undefined ? String(t.population) : "",
      target_annual: t.target_annual !== null && t.target_annual !== undefined ? String(t.target_annual) : "",
      target_half_yearly: t.target_half_yearly !== null && t.target_half_yearly !== undefined ? String(t.target_half_yearly) : "",
    });
  }

  async function saveEdit() {
    if (!editing) return;
    setSaving(true);
    try {
      await updateThana(editing.code, {
        amir_name: editForm.amir_name.trim() || null,
        population: numOrNull(editForm.population),
        target_annual: numOrNull(editForm.target_annual),
        target_half_yearly: numOrNull(editForm.target_half_yearly),
      });
      setThanas((ts) => ts.map((t) => (t.code === editing.code ? {
        ...t,
        amir_name: editForm.amir_name.trim() || null,
        population: numOrNull(editForm.population),
        target_annual: numOrNull(editForm.target_annual),
        target_half_yearly: numOrNull(editForm.target_half_yearly),
      } : t)));
      setEditing(null);
      setNotice("থানার তথ্য সংরক্ষণ হয়েছে।");
    } catch {
      setNotice("সংরক্ষণ করা যায়নি।");
    } finally {
      setSaving(false);
    }
  }

  async function genOne(code: string) {
    if (!superAdmin) return;
    if (!window.confirm("এই থানার পাসওয়ার্ড বদলে নতুন পাসওয়ার্ড তৈরি হবে। পুরনো পাসওয়ার্ড আর কাজ করবে না। নিশ্চিত?")) return;
    const plain = generateTempPassword();
    setGenBusy(code);
    try {
      await generateThanaPassword(code, plain);
      setNewPasswords((p) => ({ ...p, [code]: plain }));
      const a = await fetchPasswordAudit().catch(() => [] as PasswordAuditRow[]);
      setAudit(a);
      setNotice("নতুন পাসওয়ার্ড তৈরি হয়েছে — নিচে একবারই দেখানো হচ্ছে, থানাকে জানিয়ে দিন।");
    } catch {
      setNotice("পাসওয়ার্ড তৈরি করা যায়নি।");
    } finally {
      setGenBusy(null);
    }
  }

  async function genAll() {
    if (!superAdmin) return;
    if (!window.confirm("সব ১৭ থানার পাসওয়ার্ড একসাথে বদলে যাবে। পুরনো পাসওয়ার্ডগুলো আর কাজ করবে না। নিশ্চিত?")) return;
    setGenBusy("all");
    try {
      const map: Record<string, string> = {};
      for (const t of THANAS) {
        const plain = generateTempPassword();
        await generateThanaPassword(t.code, plain);
        map[t.code] = plain;
      }
      setNewPasswords(map);
      const a = await fetchPasswordAudit().catch(() => [] as PasswordAuditRow[]);
      setAudit(a);
      setNotice("সব থানার নতুন পাসওয়ার্ড তৈরি হয়েছে — নিচে একবারই দেখানো হচ্ছে।");
    } catch {
      setNotice("সব থানার পাসওয়ার্ড তৈরি করা যায়নি — কিছু থানার হয়ে থাকতে পারে, অডিট লগ দেখুন।");
    } finally {
      setGenBusy(null);
    }
  }

  function copyPw(code: string, pw: string) {
    navigator.clipboard?.writeText(pw).then(() => {
      setCopied(code);
      setTimeout(() => setCopied(""), 2000);
    }).catch(() => undefined);
  }

  if (loading) return <p className="flex items-center gap-2 text-slate-500"><Loader2 className="animate-spin" size={18} /> লোড হচ্ছে…</p>;

  const thanaMap = new Map(thanas.map((t) => [t.code, t]));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[22px] font-bold text-pine-950">থানা ব্যবস্থাপনা</h1>
        {superAdmin && (
          <button onClick={genAll} disabled={genBusy === "all"}
            className="flex items-center gap-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 text-[14px] font-bold disabled:opacity-60">
            <RefreshCw size={15} className={genBusy === "all" ? "animate-spin" : ""} /> সব থানার নতুন পাসওয়ার্ড
          </button>
        )}
      </div>
      {notice && <p className="rounded-lg bg-emerald-50 border border-emerald-300 px-3 py-2 text-[14px] text-emerald-800">{notice}</p>}
      {!superAdmin && (
        <p className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-[13.5px] text-slate-600">
          পাসওয়ার্ড জেনারেট শুধু সুপার অ্যাডমিন করতে পারেন। আপনি থানার তথ্য (আমীরের নাম, জনসংখ্যা, টার্গেট) সম্পাদনা করতে পারেন।
        </p>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
        <table className="w-full border-collapse text-[14px] min-w-[720px]">
          <thead>
            <tr className="bg-slate-50 text-slate-600 text-left">
              <th className="border-b px-3 py-2.5">কোড</th>
              <th className="border-b px-3 py-2.5">থানা</th>
              <th className="border-b px-3 py-2.5">আমীরের নাম</th>
              <th className="border-b px-3 py-2.5 text-center">জনসংখ্যা</th>
              <th className="border-b px-3 py-2.5 text-center">বার্ষিক টার্গেট</th>
              <th className="border-b px-3 py-2.5 text-center">ষান্মাসিক টার্গেট</th>
              <th className="border-b px-3 py-2.5">পাসওয়ার্ড</th>
              <th className="border-b px-3 py-2.5"></th>
            </tr>
          </thead>
          <tbody>
            {THANAS.map((t) => {
              const row = thanaMap.get(t.code);
              const pw = newPasswords[t.code];
              return (
                <tr key={t.code} className="border-b last:border-b-0 hover:bg-pine-50/40">
                  <td className="px-3 py-2.5 font-bold">{toBn(t.code)}</td>
                  <td className="px-3 py-2.5 font-medium">{t.name}</td>
                  <td className="px-3 py-2.5">{row?.amir_name ?? "—"}</td>
                  <td className="px-3 py-2.5 text-center">{row?.population ? toBn(row.population) : "—"}</td>
                  <td className="px-3 py-2.5 text-center">{row?.target_annual ? toBn(row.target_annual) : "—"}</td>
                  <td className="px-3 py-2.5 text-center">{row?.target_half_yearly ? toBn(row.target_half_yearly) : "—"}</td>
                  <td className="px-3 py-2.5">
                    {accounts[t.code]?.locked && (
                      <span className="mb-1.5 flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-md bg-red-50 border border-red-300 px-2 py-1 text-[12.5px] font-bold text-red-800">
                          <Lock size={13} /> লক আছে
                        </span>
                        <button onClick={() => doUnlock(t.code)} disabled={unlockBusy === t.code}
                          className="inline-flex items-center gap-1 rounded-md bg-pine-700 text-white px-2.5 py-1 text-[12.5px] font-semibold disabled:opacity-60">
                          <LockOpen size={13} /> {unlockBusy === t.code ? "খোলা হচ্ছে…" : "লক খুলুন"}
                        </button>
                      </span>
                    )}
                    {pw ? (
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 border border-amber-300 px-2 py-1 font-mono text-[13px] font-bold text-amber-900">
                        {pw}
                        <button onClick={() => copyPw(t.code, pw)} title="কপি করুন" className="text-amber-700 hover:text-amber-900">
                          {copied === t.code ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                      </span>
                    ) : superAdmin ? (
                      <button onClick={() => genOne(t.code)} disabled={genBusy === t.code}
                        className="flex items-center gap-1 rounded-md border border-pine-600 text-pine-800 px-2.5 py-1.5 text-[12.5px] font-semibold disabled:opacity-60">
                        <KeyRound size={13} /> {genBusy === t.code ? "তৈরি হচ্ছে…" : "নতুন পাসওয়ার্ড"}
                      </button>
                    ) : (
                      <span className="text-slate-400 text-[12.5px]">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    {row && (
                      <button onClick={() => startEdit(row)} className="flex items-center gap-1 text-[13px] font-semibold text-pine-700 hover:underline">
                        <Pencil size={13} /> সম্পাদনা
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="rounded-xl border border-pine-300 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-pine-900">{editing.name} — তথ্য সম্পাদনা</h2>
            <button onClick={() => setEditing(null)} className="text-slate-500 hover:text-slate-700"><X size={18} /></button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-[13.5px] font-semibold text-slate-700">আমীরের নাম</label>
              <input value={editForm.amir_name} onChange={(e) => setEditForm((f) => ({ ...f, amir_name: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] focus:outline-none focus:ring-2 focus:ring-pine-600" />
            </div>
            <div>
              <label className="mb-1 block text-[13.5px] font-semibold text-slate-700">মোট জনসংখ্যা</label>
              <input type="number" min={0} value={editForm.population} onChange={(e) => setEditForm((f) => ({ ...f, population: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] focus:outline-none focus:ring-2 focus:ring-pine-600" />
            </div>
            <div>
              <label className="mb-1 block text-[13.5px] font-semibold text-slate-700">বার্ষিক টার্গেট</label>
              <input type="number" min={0} value={editForm.target_annual} onChange={(e) => setEditForm((f) => ({ ...f, target_annual: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] focus:outline-none focus:ring-2 focus:ring-pine-600" />
            </div>
            <div>
              <label className="mb-1 block text-[13.5px] font-semibold text-slate-700">ষান্মাসিক টার্গেট</label>
              <input type="number" min={0} value={editForm.target_half_yearly} onChange={(e) => setEditForm((f) => ({ ...f, target_half_yearly: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] focus:outline-none focus:ring-2 focus:ring-pine-600" />
            </div>
          </div>
          <button onClick={saveEdit} disabled={saving} className="rounded-lg bg-pine-700 text-white px-5 py-2 text-[14px] font-bold disabled:opacity-60">
            {saving ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ করুন"}
          </button>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-[16px] font-bold text-pine-900 mb-2">পাসওয়ার্ড জেনারেটের অডিট লগ</h2>
        <p className="text-[12.5px] text-slate-500 mb-3">কে, কখন, কোন থানার পাসওয়ার্ড জেনারেট করেছে — পাসওয়ার্ডের মান এখানে লেখা হয় না।</p>
        {audit.length === 0 ? (
          <p className="text-slate-500 text-[14px]">এখনো কোনো পাসওয়ার্ড জেনারেট করা হয়নি।</p>
        ) : (
          <ul className="space-y-1 text-[13.5px] text-slate-700 max-h-64 overflow-y-auto">
            {audit.map((a) => (
              <li key={a.id} className="flex flex-wrap gap-2 border-b border-slate-100 pb-1">
                <span className="font-semibold">{a.thana_code ? `থানা ${toBn(a.thana_code)}` : "সব থানা"}</span>
                <span>• {a.scope === "all" ? "সব থানা একসাথে" : "একক থানা"}</span>
                <span className="text-slate-500">• {formatDateBn(a.generated_at)} • {new Date(a.generated_at).toLocaleTimeString("bn-BD")}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

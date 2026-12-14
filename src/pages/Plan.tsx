import { useEffect, useMemo, useState } from "react";
import { ClipboardList, Loader2, Plus, Trash2 } from "lucide-react";
import { deletePlan, fetchPlans, savePlan, type PlanRow } from "../lib/api";
import { ALL_INDICATORS, KEY_INDICATORS } from "../lib/indicators";
import { MONTHS_BN, toBn } from "../lib/bn";

export type PeriodKind = PlanRow["period_kind"];

export function periodRange(kind: PeriodKind, month: number, half: number): { from: number; to: number } {
  if (kind === "monthly") return { from: month, to: month };
  if (kind === "half_yearly") return half === 1 ? { from: 1, to: 6 } : { from: 7, to: 12 };
  return { from: 1, to: 12 };
}

export function periodLabel(kind: PeriodKind, year: number, month: number, half: number): string {
  if (kind === "monthly") return `${MONTHS_BN[month - 1]} ${toBn(year)}`;
  if (kind === "half_yearly") return half === 1 ? `জানুয়ারি–জুন ${toBn(year)}` : `জুলাই–ডিসেম্বর ${toBn(year)}`;
  return `জানুয়ারি–ডিসেম্বর ${toBn(year)}`;
}

export function PeriodPicker({
  kind, setKind, year, setYear, month, setMonth, half, setHalf,
}: {
  kind: PeriodKind; setKind: (k: PeriodKind) => void;
  year: number; setYear: (y: number) => void;
  month: number; setMonth: (m: number) => void;
  half: number; setHalf: (h: number) => void;
}) {
  const now = new Date();
  const years = Array.from({ length: 9 }, (_, i) => now.getFullYear() + 2 - i);
  const tab = (k: PeriodKind, label: string) => (
    <button
      onClick={() => setKind(k)}
      className={`rounded-lg px-4 py-2 text-[14.5px] font-semibold transition-colors ${
        kind === k ? "bg-pine-800 text-white shadow-sm" : "bg-white text-slate-600 border border-slate-300 hover:bg-slate-50"
      }`}
    >
      {label}
    </button>
  );
  return (
    <div className="flex flex-wrap items-center gap-2">
      {tab("monthly", "মাসিক")}
      {tab("half_yearly", "ষান্মাসিক")}
      {tab("annual", "বার্ষিক")}
      <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] bg-white">
        {years.map((y) => <option key={y} value={y}>{toBn(y)}</option>)}
      </select>
      {kind === "monthly" && (
        <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] bg-white">
          {MONTHS_BN.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
        </select>
      )}
      {kind === "half_yearly" && (
        <select value={half} onChange={(e) => setHalf(Number(e.target.value))} className="rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] bg-white">
          <option value={1}>জানুয়ারি–জুন</option>
          <option value={2}>জুলাই–ডিসেম্বর</option>
        </select>
      )}
    </div>
  );
}

export default function Plan() {
  const now = new Date();
  const [kind, setKind] = useState<PeriodKind>("monthly");
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [half, setHalf] = useState(now.getMonth() < 6 ? 1 : 2);
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [indicatorKey, setIndicatorKey] = useState(KEY_INDICATORS[0].key);
  const [search, setSearch] = useState("");
  const [target, setTarget] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const range = periodRange(kind, month, half);

  async function load() {
    setLoading(true);
    try {
      setPlans(await fetchPlans(kind, year, range.from));
    } catch {
      setPlans([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [kind, year, month, half]); // eslint-disable-line

  const filteredIndicators = useMemo(() => {
    if (!search.trim()) return ALL_INDICATORS.slice(0, 60);
    return ALL_INDICATORS.filter((i) => i.label.includes(search.trim())).slice(0, 60);
  }, [search]);

  async function add() {
    const t = Number(target.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))));
    if (!indicatorKey || !Number.isFinite(t) || t < 0) {
      setMsg("সূচক বেছে লক্ষ্যমাত্রা (সংখ্যা) দিন।");
      return;
    }
    const ind = ALL_INDICATORS.find((i) => i.key === indicatorKey);
    setBusy(true);
    setMsg(null);
    try {
      await savePlan({
        period_kind: kind, year, month_from: range.from, month_to: range.to,
        indicator_key: indicatorKey,
        indicator_label: ind?.label.replace(/\s*\([^)]*\)\s*$/, "") ?? indicatorKey,
        target_value: t, note: note.trim() || null,
      });
      setTarget(""); setNote("");
      await load();
      setMsg("পরিকল্পনা সংরক্ষিত হয়েছে।");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "সংরক্ষণ করা যায়নি।");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-bold text-pine-950 flex items-center gap-2">
          <ClipboardList className="text-pine-700" /> পরিকল্পনা
        </h1>
        <p className="text-[14px] text-slate-500 mt-1">
          মাসিক, ষান্মাসিক বা বার্ষিক লক্ষ্যমাত্রা ঠিক করুন। রিপোর্ট অনুমোদিত হলে পরিসংখ্যান পেজে
          পরিকল্পনার বিপরীতে বাস্তবায়ন চার্টে দেখা যাবে।
        </p>
      </div>

      <PeriodPicker kind={kind} setKind={setKind} year={year} setYear={setYear}
        month={month} setMonth={setMonth} half={half} setHalf={setHalf} />

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <h2 className="font-bold text-pine-950">{periodLabel(kind, year, month, half)} — নতুন লক্ষ্যমাত্রা</h2>
        <div className="grid gap-3 md:grid-cols-[1fr_220px_1fr_auto]">
          <div>
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="সূচক খুঁজুন (যেমন: দাওয়াত, রুকন, কর্মী)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] mb-2" />
            <select value={indicatorKey} onChange={(e) => setIndicatorKey(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] bg-white">
              {filteredIndicators.map((i) => <option key={i.key} value={i.key}>{i.label}</option>)}
            </select>
          </div>
          <input value={target} onChange={(e) => setTarget(e.target.value)} inputMode="numeric"
            placeholder="লক্ষ্যমাত্রা (সংখ্যা)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-[15px] h-fit" />
          <input value={note} onChange={(e) => setNote(e.target.value)}
            placeholder="মন্তব্য (ঐচ্ছিক)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] h-fit" />
          <button onClick={add} disabled={busy}
            className="flex items-center gap-1.5 rounded-lg bg-pine-800 px-4 py-2.5 text-white font-semibold hover:bg-pine-700 disabled:opacity-50 h-fit">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />} যোগ করুন
          </button>
        </div>
        {msg && <p className="text-[14px] font-medium text-pine-800">{msg}</p>}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
        <div className="px-5 py-3 border-b border-slate-100 font-bold text-pine-950">
          {periodLabel(kind, year, month, half)} পরিকল্পনা ({toBn(plans.length)}টি সূচক)
        </div>
        {loading ? (
          <p className="p-5 text-slate-500 flex items-center gap-2"><Loader2 className="animate-spin" size={16} /> লোড হচ্ছে…</p>
        ) : plans.length === 0 ? (
          <p className="p-5 text-slate-500">এই সময়ের জন্য এখনো কোনো পরিকল্পনা করা হয়নি। উপরে থেকে লক্ষ্যমাত্রা যোগ করুন।</p>
        ) : (
          <table className="w-full text-[14.5px]">
            <thead>
              <tr className="bg-slate-50 text-left text-slate-500">
                <th className="px-5 py-2.5 font-semibold">সূচক</th>
                <th className="px-5 py-2.5 font-semibold">লক্ষ্যমাত্রা</th>
                <th className="px-5 py-2.5 font-semibold">মন্তব্য</th>
                <th className="px-5 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {plans.map((p) => (
                <tr key={p.id} className="border-t border-slate-100">
                  <td className="px-5 py-3 font-medium">{p.indicator_label}</td>
                  <td className="px-5 py-3 font-bold text-pine-900">{toBn(p.target_value)}</td>
                  <td className="px-5 py-3 text-slate-500">{p.note ?? "—"}</td>
                  <td className="px-5 py-3 text-right">
                    <button onClick={async () => { await deletePlan(p.id); load(); }}
                      className="text-red-500 hover:text-red-700" title="মুছুন">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

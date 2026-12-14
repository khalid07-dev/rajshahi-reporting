import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Download, Loader2, Pencil, Printer, Save, X } from "lucide-react";
import { isAdmin, useAuth } from "../lib/auth";
import { deleteCityAdjustment, fetchCityAdjustments, fetchCityAggregate, fetchThanaCityInclusion, fetchThanas, saveCityAdjustment, type CityAdjustment, type CityAggregate, type ThanaRow } from "../lib/api";
import { applyCityAdjustments, applyPrevPeriod, finalizeAggregatedValues, isEmptyValue, valuesFromRows } from "../lib/values";
import type { FieldValue, ReportValues } from "../lib/values";
import { INPUT_CELLS } from "../lib/fields";
import { MONTHS_BN, periodLabelBn, toBn } from "../lib/bn";
import { THANAS, thanaName } from "../lib/thanas";
import ReportDocument from "../components/ReportDocument";
import ReportSidebar from "../components/ReportSidebar";

export type CityKind = "monthly" | "half_yearly" | "annual";

function rangeFor(kind: CityKind, month: number, half: number): [number, number] {
  if (kind === "monthly") return [month, month];
  if (kind === "half_yearly") return half === 1 ? [1, 6] : [7, 12];
  return [1, 12];
}

function prevRangeFor(kind: CityKind, year: number, month: number, half: number): { year: number; from: number; to: number } {
  if (kind === "monthly") {
    return month === 1 ? { year: year - 1, from: 12, to: 12 } : { year, from: month - 1, to: month - 1 };
  }
  if (kind === "half_yearly") {
    return half === 1 ? { year: year - 1, from: 7, to: 12 } : { year, from: 1, to: 6 };
  }
  return { year: year - 1, from: 1, to: 12 };
}

export default function CityReport({ kind }: { kind: CityKind }) {
  const { user } = useAuth();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [half, setHalf] = useState(now.getMonth() + 1 <= 6 ? 1 : 2);
  const [agg, setAgg] = useState<CityAggregate | null>(null);
  const [prevAgg, setPrevAgg] = useState<CityAggregate | null>(null);
  const [thanas, setThanas] = useState<ThanaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cityComment, setCityComment] = useState(() => localStorage.getItem("rr_city_comment") ?? "");
  const [citySigner, setCitySigner] = useState(() => localStorage.getItem("rr_city_signer") ?? "");
  const [cityDate, setCityDate] = useState(() => localStorage.getItem("rr_city_date") ?? "");
  const [adjustments, setAdjustments] = useState<CityAdjustment[]>([]);
  const [ownMonths, setOwnMonths] = useState<number[]>([]);
  const [editing, setEditing] = useState(false);
  const [drafts, setDrafts] = useState<ReportValues>({});
  const [editReason, setEditReason] = useState("");
  const [editMsg, setEditMsg] = useState("");
  const [editBusy, setEditBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const admin = isAdmin(user);
  const thanaUser = user?.kind === "thana" ? user : null;

  const [from, to] = rangeFor(kind, month, half);
  const prev = prevRangeFor(kind, year, month, half);

  useEffect(() => {
    setLoading(true);
    setError("");
    Promise.all([
      admin ? fetchCityAggregate(year, from, to) : Promise.resolve(null),
      admin ? fetchCityAggregate(prev.year, prev.from, prev.to).catch(() => null) : Promise.resolve(null),
      admin ? fetchThanas().catch(() => [] as ThanaRow[]) : Promise.resolve([] as ThanaRow[]),
      (admin ? fetchCityAdjustments(periodType, year, from, to) : Promise.resolve([] as CityAdjustment[])).catch(() => [] as CityAdjustment[]),
      (thanaUser ? fetchThanaCityInclusion(thanaUser.token, year, from, to) : Promise.resolve([] as number[])).catch(() => [] as number[]),
    ])
      .then(([a, p, t, adj, own]) => { setAgg(a); setPrevAgg(p); setThanas(t); setAdjustments(adj); setOwnMonths(own); })
      .catch(() => setError("সমষ্টিগত রিপোর্ট লোড করা যায়নি।"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, year, month, half, admin, thanaUser?.code]);

  // সংরক্ষিত সমন্বয় → মান; তার উপর এডিট মোডের খসড়া বদল
  const savedAdjValues = useMemo(() => valuesFromRows(adjustments.map((a) => ({
    field_key: a.field_key, value_text: a.value_text, value_num: a.value_num,
    value_pair_m: a.value_pair_m, value_pair_f: a.value_pair_f,
  }))), [adjustments]);

  const effectiveAdj = useMemo(() => ({ ...savedAdjValues, ...drafts }), [savedAdjValues, drafts]);

  // শুধু থানার যোগফল (সমন্বয় ছাড়া) — পুরনো মান দেখাতে লাগে
  const baseValues = useMemo(() => {
    if (!agg) return null;
    return finalizeAggregatedValues(applyPrevPeriod(agg.values, prevAgg?.values ?? null));
  }, [agg, prevAgg]);

  const values = useMemo(() => {
    if (!agg) return null;
    return finalizeAggregatedValues(applyCityAdjustments(applyPrevPeriod(agg.values, prevAgg?.values ?? null), effectiveAdj));
  }, [agg, prevAgg, effectiveAdj]);

  function sameFieldValue(a: FieldValue | undefined, b: FieldValue | undefined): boolean {
    if (isEmptyValue(a) && isEmptyValue(b)) return true;
    if (!a || !b) return false;
    return (a.num ?? null) === (b.num ?? null) && (a.m ?? null) === (b.m ?? null) && (a.f ?? null) === (b.f ?? null) && (a.text ?? null) === (b.text ?? null);
  }

  // যোগফল থেকে বদলে যাওয়া ঘরগুলো
  const changedKeys = useMemo(() => {
    if (!baseValues) return [] as string[];
    return Object.keys(effectiveAdj).filter((k) => !sameFieldValue(effectiveAdj[k], baseValues[k]));
  }, [effectiveAdj, baseValues]);
  const adjustedKeys = useMemo(() => new Set(changedKeys), [changedKeys]);

  const fieldLabel = (key: string) => {
    const c = INPUT_CELLS.find((x) => x.key === key);
    return c ? `${c.section} — ${c.table ?? ""}` : key;
  };

  const showValue = (v: FieldValue | undefined): string => {
    if (!v || isEmptyValue(v)) return "—";
    if (v.num !== null && v.num !== undefined) return toBn(v.num);
    if (v.m !== null || v.f !== null) {
      const m = v.m === null || v.m === undefined ? "" : toBn(v.m);
      const f = v.f === null || v.f === undefined ? "" : toBn(v.f);
      return `${m}/${f}`;
    }
    return v.text ?? "—";
  };

  function startEditing() {
    setDrafts({});
    setEditReason("");
    setEditMsg("");
    setConfirmReset(false);
    setEditing(true);
  }
  function cancelEditing() {
    setDrafts({});
    setEditReason("");
    setEditMsg("");
    setEditing(false);
  }
  async function saveEdits() {
    if (changedKeys.length === 0) { setEditMsg("কোনো বদল নেই — সংরক্ষণের কিছু নেই।"); return; }
    if (editReason.trim() === "") { setEditMsg("সমন্বয়ের কারণ লিখুন (পরে অডিটে দেখা যাবে)।"); return; }
    setEditBusy(true);
    setEditMsg("");
    try {
      for (const key of changedKeys) {
        const nv = effectiveAdj[key];
        if (sameFieldValue(nv, baseValues?.[key])) await deleteCityAdjustment(periodType, year, from, to, key);
        else await saveCityAdjustment(periodType, year, from, to, key, nv, editReason.trim());
      }
      setAdjustments(await fetchCityAdjustments(periodType, year, from, to));
      setDrafts({}); setEditReason(""); setEditing(false);
      setEditMsg(`${toBn(changedKeys.length)}টি ঘরে সমন্বয় সংরক্ষণ হয়েছে। থানার আসল ডেটা বদলায়নি।`);
    } catch {
      setEditMsg("সংরক্ষণ করা যায়নি — আবার চেষ্টা করুন।");
    } finally { setEditBusy(false); }
  }
  async function revertCell(key: string) {
    setEditBusy(true);
    try {
      await deleteCityAdjustment(periodType, year, from, to, key);
      setAdjustments((prev) => prev.filter((a) => a.field_key !== key));
      setDrafts((prev) => { const d = { ...prev }; delete d[key]; return d; });
      setEditMsg("একটি ঘরের সমন্বয় বাতিল হয়েছে — আবার থানার যোগফল দেখাচ্ছে।");
    } catch { setEditMsg("বাতিল করা যায়নি — আবার চেষ্টা করুন।"); }
    finally { setEditBusy(false); }
  }
  async function resetAllAdjustments() {
    if (!confirmReset) { setConfirmReset(true); return; }
    setConfirmReset(false);
    setEditBusy(true);
    try {
      for (const a of adjustments) await deleteCityAdjustment(periodType, year, from, to, a.field_key);
      setAdjustments([]); setDrafts({});
      setEditMsg("সব সমন্বয় বাতিল করা হয়েছে — এখন শুধু থানার যোগফল দেখাচ্ছে।");
    } catch { setEditMsg("বাতিল করা যায়নি — আবার চেষ্টা করুন।"); }
    finally { setEditBusy(false); }
  }

  // মাসওয়ারি ভাঙন ও থানাভিত্তিক অন্তর্ভুক্তি
  const monthBreakdown = useMemo(() => {
    const map = new Map<number, Set<string>>();
    for (const inc of agg?.included ?? []) {
      if (!map.has(inc.month)) map.set(inc.month, new Set());
      map.get(inc.month)!.add(inc.thana_code);
    }
    return map;
  }, [agg]);

  const thanaMonths = useMemo(() => {
    const map = new Map<string, Set<number>>();
    for (const inc of agg?.included ?? []) {
      if (!map.has(inc.thana_code)) map.set(inc.thana_code, new Set());
      map.get(inc.thana_code)!.add(inc.month);
    }
    return map;
  }, [agg]);

  const totalMonths = to - from + 1;
  const fullyIncluded = THANAS.filter((t) => (thanaMonths.get(t.code)?.size ?? 0) === totalMonths).length;
  const partiallyIncluded = THANAS.filter((t) => {
    const n = thanaMonths.get(t.code)?.size ?? 0;
    return n > 0 && n < totalMonths;
  }).length;
  const missing = THANAS.length - fullyIncluded - partiallyIncluded;

  const totals = useMemo(() => {
    const pop = thanas.reduce((s, t) => s + (t.population ?? 0), 0);
    const ta = thanas.reduce((s, t) => s + (t.target_annual ?? 0), 0);
    const th = thanas.reduce((s, t) => s + (t.target_half_yearly ?? 0), 0);
    return { pop, ta, th };
  }, [thanas]);

  const periodText = kind === "monthly"
    ? `${MONTHS_BN[month - 1]}`
    : kind === "half_yearly"
      ? half === 1 ? "জানুয়ারি–জুন" : "জুলাই–ডিসেম্বর"
      : "জানুয়ারি–ডিসেম্বর";
  const periodType = kind === "monthly" ? "monthly" : kind === "half_yearly" ? "half_yearly" : "annual";
  const title = kind === "monthly" ? "মহানগরী মাসিক রিপোর্ট" : kind === "half_yearly" ? "ষান্মাসিক রিপোর্ট" : "বার্ষিক রিপোর্ট";
  const years = Array.from({ length: 9 }, (_, i) => now.getFullYear() + 1 - i);

  function saveCityMeta(key: string, value: string) {
    localStorage.setItem(key, value);
    if (key === "rr_city_comment") setCityComment(value);
    if (key === "rr_city_signer") setCitySigner(value);
    if (key === "rr_city_date") setCityDate(value);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[22px] font-bold text-pine-950">{title}</h1>
        <div className="flex flex-wrap gap-2">
          {kind === "monthly" && (
            <select value={month} disabled={editing} onChange={(e) => setMonth(Number(e.target.value))} className="rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] bg-white">
              {MONTHS_BN.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
            </select>
          )}
          {kind === "half_yearly" && (
            <select value={half} disabled={editing} onChange={(e) => setHalf(Number(e.target.value))} className="rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] bg-white">
              <option value={1}>জানুয়ারি–জুন</option>
              <option value={2}>জুলাই–ডিসেম্বর</option>
            </select>
          )}
          <select value={year} disabled={editing} onChange={(e) => setYear(Number(e.target.value))} className="rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] bg-white">
            {years.map((y) => <option key={y} value={y}>{toBn(y)}</option>)}
          </select>
          {admin && !editing && (
            <button onClick={startEditing} className="flex items-center gap-1.5 rounded-lg border border-pine-600 text-pine-800 bg-white px-4 py-2 text-[14px] font-semibold">
              <Pencil size={15} /> এডিট করুন
            </button>
          )}
          {admin && (
            <>
              <Link to={`/print/city/${year}/${from}/${to}?kind=${kind}`} className="flex items-center gap-1.5 rounded-lg bg-pine-700 text-white px-4 py-2 text-[14px] font-semibold">
                <Printer size={15} /> প্রিন্ট
              </Link>
              <Link to={`/print/city/${year}/${from}/${to}?kind=${kind}&download=1`} className="flex items-center gap-1.5 rounded-lg bg-emerald-600 text-white px-4 py-2 text-[14px] font-semibold">
                <Download size={15} /> PDF ডাউনলোড
              </Link>
              <Link to={`/print/city/${year}/${from}/${to}?kind=${kind}&download=excel`} className="flex items-center gap-1.5 rounded-lg bg-teal-700 text-white px-4 py-2 text-[14px] font-semibold">
                <Download size={15} /> Excel
              </Link>
            </>
          )}
        </div>
      </div>

      {loading ? (
        <p className="flex items-center gap-2 text-slate-500"><Loader2 className="animate-spin" size={18} /> লোড হচ্ছে…</p>
      ) : error ? (
        <p className="text-red-700">{error}</p>
      ) : (
        <>
          {/* অন্তর্ভুক্তির হিসাব */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            {admin && (
              <>
                <p className="text-[15px]">
                  <b>{toBn(fullyIncluded)}টি থানার</b> রিপোর্ট সম্পূর্ণ অন্তর্ভুক্ত
                  {partiallyIncluded > 0 && <> • <b className="text-amber-700">{toBn(partiallyIncluded)}টি থানা</b> আংশিক (কিছু মাস বাকি)</>}
                  {missing > 0 && <> • <b className="text-red-700">{toBn(missing)}টি থানা</b> বাকি/অননুমোদিত</>}
                </p>
                <p className="mt-1 text-[13px] text-slate-500">
                  শুধু অনুমোদিত রিপোর্টই যোগফলে এসেছে। {periodLabelBn(periodType, year, month)}-এর রিপোর্ট।
                </p>
                {/* মাসওয়ারি ভাঙন */}
                <div className="mt-3 flex flex-wrap gap-2">
                  {Array.from({ length: totalMonths }, (_, i) => from + i).map((m) => (
                    <span key={m} className="rounded-full border border-slate-300 bg-slate-50 px-3 py-1 text-[13px]">
                      {MONTHS_BN[m - 1]}: <b>{toBn(monthBreakdown.get(m)?.size ?? 0)}</b> থানা
                    </span>
                  ))}
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {THANAS.map((t) => {
                    const n = thanaMonths.get(t.code)?.size ?? 0;
                    return (
                      <div key={t.code} className={`rounded-lg border px-3 py-2 text-[13.5px] ${n === totalMonths ? "border-emerald-200 bg-emerald-50/60" : n === 0 ? "border-red-200 bg-red-50/60" : "border-amber-200 bg-amber-50/60"}`}>
                        <span className="font-semibold">{t.name}</span>
                        <span className="float-right font-bold">{toBn(n)}/{toBn(totalMonths)} মাস</span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
            {thanaUser && (
              <div className="rounded-lg border border-pine-200 bg-pine-50 px-3 py-2 text-[14px]">
                আপনার থানা ({thanaName(thanaUser.code)}): <b>{toBn(ownMonths.length)}/{toBn(totalMonths)} মাস</b> মহানগরী রিপোর্টে অন্তর্ভুক্ত হয়েছে
                {ownMonths.length > 0 && <> ({ownMonths.map((m) => MONTHS_BN[m - 1]).join(", ")})</>}।
                শুধু অনুমোদিত রিপোর্টই অন্তর্ভুক্ত হয়। অন্য থানার সংখ্যা এখানে দেখানো হয় না।
              </div>
            )}
          </div>

          {/* সমন্বয় ব্যানার (শুধু অ্যাডমিন, এডিট না করলে) */}
          {admin && !editing && adjustments.length > 0 && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 shadow-sm">
              <p className="text-[14.5px] font-semibold text-amber-900">
                এই রিপোর্টে {toBn(adjustments.length)}টি ঘরে অ্যাডমিন সমন্বয় করেছেন — হলুদ চিহ্নিত ঘরগুলো থানার যোগফলের বদলে সমন্বয় করা মান দেখাচ্ছে।
              </p>
              <details className="mt-2">
                <summary className="cursor-pointer text-[13.5px] font-semibold text-amber-800">সমন্বয়ের তালিকা দেখুন</summary>
                <ul className="mt-2 space-y-1 text-[13.5px] text-amber-900">
                  {adjustments.map((a) => (
                    <li key={a.field_key} className="flex flex-wrap items-center gap-2">
                      <span>{fieldLabel(a.field_key)}: <b>{showValue(baseValues?.[a.field_key])}</b> → <b>{showValue(savedAdjValues[a.field_key])}</b></span>
                      <span className="text-amber-700">({a.reason || "কারণ লেখা হয়নি"}{a.created_at ? ` • ${new Date(a.created_at).toLocaleDateString("bn-BD")}` : ""})</span>
                      <button onClick={() => revertCell(a.field_key)} disabled={editBusy} className="rounded-md border border-amber-400 bg-white px-2 py-0.5 text-[12.5px] font-semibold disabled:opacity-60">বাতিল করুন</button>
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          )}

          {/* এডিট প্যানেল (শুধু অ্যাডমিন, এডিট মোডে) */}
          {admin && editing && (
            <div className="rounded-xl border border-pine-300 bg-pine-50 p-4 shadow-sm space-y-3">
              <h2 className="text-[15px] font-bold text-pine-900">মহানগরী রিপোর্ট এডিট (সমন্বয়)</h2>
              <p className="text-[13.5px] text-slate-700">
                মহানগরীর যোগফল থানার অনুমোদিত রিপোর্ট থেকে আসে। এখানে বদলানো ঘরগুলো সমন্বয় হিসেবে সংরক্ষণ হবে — থানার আসল ডেটা বদলাবে না, আর সমন্বয় করা ঘর হলুদ চিহ্ন দিয়ে দেখাবে। অটো মোট ও বৃদ্ধি/হার বদলানো সংখ্যা থেকে নিজে নিজে হিসাব হবে।
              </p>
              <textarea value={editReason} onChange={(e) => setEditReason(e.target.value)} rows={2}
                placeholder="সমন্বয়ের কারণ লিখুন — যেমন: রাজপাড়া থানার ২টি গ্রুপ বাদ পড়েছিল (সংরক্ষণ করতে কারণ লিখতেই হবে)…"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] bg-white focus:outline-none focus:ring-2 focus:ring-pine-600" />
              {changedKeys.length > 0 && (
                <ul className="space-y-1 text-[13.5px]">
                  {changedKeys.map((k) => (
                    <li key={k} className="flex flex-wrap items-center gap-2 rounded-lg bg-white border border-pine-200 px-3 py-1.5">
                      <span>{fieldLabel(k)}: <b>{showValue(baseValues?.[k])}</b> → <b className="text-amber-700">{showValue(effectiveAdj[k])}</b></span>
                      <button onClick={() => setDrafts((prev) => { const d = { ...prev }; delete d[k]; return d; })} className="ml-auto rounded-md border border-slate-300 px-2 py-0.5 text-[12.5px] font-semibold">এই বদল বাতিল</button>
                    </li>
                  ))}
                </ul>
              )}
              {changedKeys.length === 0 && <p className="text-[13.5px] text-slate-500">এখনো কোনো ঘর বদলানো হয়নি — নিচের রিপোর্টের যেকোনো ঘরে নতুন সংখ্যা লিখুন।</p>}
              <div className="flex flex-wrap gap-2">
                <button onClick={saveEdits} disabled={editBusy} className="flex items-center gap-1.5 rounded-lg bg-pine-700 text-white px-4 py-2 text-[14px] font-semibold disabled:opacity-60">
                  <Save size={15} /> {editBusy ? "সংরক্ষণ হচ্ছে…" : "সমন্বয় সংরক্ষণ করুন"}
                </button>
                <button onClick={cancelEditing} disabled={editBusy} className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-[14px] font-semibold">
                  <X size={15} /> বাতিল
                </button>
                {adjustments.length > 0 && (
                  <button onClick={resetAllAdjustments} disabled={editBusy} className="rounded-lg border border-red-300 text-red-700 bg-white px-4 py-2 text-[14px] font-semibold">
                    {confirmReset ? "নিশ্চিত? সব সমন্বয় বাতিল হবে — আবার চাপুন" : "সব সমন্বয় বাতিল করুন"}
                  </button>
                )}
              </div>
              {editMsg && <p className="text-[13.5px] font-semibold text-pine-800">{editMsg}</p>}
            </div>
          )}
          {admin && !editing && editMsg && <p className="text-[13.5px] font-semibold text-pine-800">{editMsg}</p>}

          {admin && values && (
            <div className="lg:flex lg:gap-6 lg:items-start">
              <aside className="hidden lg:block w-72 shrink-0">
                <div className="sticky top-4 rounded-xl border border-slate-200 bg-white shadow-sm">
                  <ReportSidebar />
                </div>
              </aside>
              <div className="flex-1 min-w-0">
                <details className="lg:hidden sticky top-2 z-20 mb-4 rounded-xl border border-slate-200 bg-white shadow-sm">
                  <summary className="cursor-pointer px-4 py-3 text-[14.5px] font-bold text-pine-900">সূচিপত্র — যেকোনো বিভাগে যান</summary>
                  <div className="border-t border-slate-200">
                    <ReportSidebar />
                  </div>
                </details>
            <ReportDocument
              periodType={periodType}
              periodText={periodText}
              year={year}
              orgName="রাজশাহী মহানগরী"
              amirName={null}
              population={totals.pop || null}
              targetAnnual={totals.ta || null}
              targetHalfYearly={totals.th || null}
              values={values}
              amirComment={cityComment || null}
              signatureName={citySigner || null}
              signatureDate={cityDate || null}
              onChange={editing ? (key, v) => setDrafts((prev) => ({ ...prev, [key]: { ...prev[key], ...v } })) : undefined}
              editableCell={(c) => c.type !== "auto" && c.type !== "autoText" && !c.derived}
              highlightKeys={adjustedKeys}
            />
              </div>
            </div>
          )}
          {/* মহানগরী আমীরের মন্তব্য (অ্যাডমিন লিখবে, PDF-এ যাবে) */}
          {admin && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
              <h2 className="text-[15px] font-bold text-pine-900">মহানগরী আমীরের মন্তব্য (PDF-এ ছাপা হবে)</h2>
              <textarea value={cityComment} onChange={(e) => saveCityMeta("rr_city_comment", e.target.value)} rows={3}
                placeholder="মহানগরী রিপোর্টের জন্য আমীরের মন্তব্য লিখুন…"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] focus:outline-none focus:ring-2 focus:ring-pine-600" />
              <div className="grid gap-3 sm:grid-cols-2">
                <input value={citySigner} onChange={(e) => saveCityMeta("rr_city_signer", e.target.value)} placeholder="স্বাক্ষর (নাম)"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] focus:outline-none focus:ring-2 focus:ring-pine-600" />
                <input type="date" value={cityDate} onChange={(e) => saveCityMeta("rr_city_date", e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] focus:outline-none focus:ring-2 focus:ring-pine-600" />
              </div>
            </div>
          )}

          {thanaUser && (
            <p className="rounded-xl border border-slate-200 bg-white p-4 text-[14.5px] text-slate-600 shadow-sm">
              মহানগরীর সমষ্টিগত সংখ্যা শুধু অ্যাডমিনরা দেখতে পারেন। থানা হিসেবে আপনি শুধু নিজের থানার অন্তর্ভুক্তির অবস্থা দেখতে পাবেন (উপরে)।
            </p>
          )}
        </>
      )}
    </div>
  );
}

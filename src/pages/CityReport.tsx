import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Printer } from "lucide-react";
import { isAdmin, useAuth } from "../lib/auth";
import { fetchCityAggregate, fetchThanas, type CityAggregate, type ThanaRow } from "../lib/api";
import { applyPrevPeriod, finalizeAggregatedValues } from "../lib/values";
import { MONTHS_BN, periodLabelBn, toBn } from "../lib/bn";
import { THANAS, thanaName } from "../lib/thanas";
import ReportDocument from "../components/ReportDocument";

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

  const admin = isAdmin(user);
  const thanaUser = user?.kind === "thana" ? user : null;

  const [from, to] = rangeFor(kind, month, half);
  const prev = prevRangeFor(kind, year, month, half);

  useEffect(() => {
    setLoading(true);
    setError("");
    Promise.all([
      fetchCityAggregate(year, from, to),
      fetchCityAggregate(prev.year, prev.from, prev.to).catch(() => null),
      fetchThanas().catch(() => [] as ThanaRow[]),
    ])
      .then(([a, p, t]) => { setAgg(a); setPrevAgg(p); setThanas(t); })
      .catch(() => setError("সমষ্টিগত রিপোর্ট লোড করা যায়নি।"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, year, month, half]);

  const values = useMemo(() => {
    if (!agg) return null;
    return finalizeAggregatedValues(applyPrevPeriod(agg.values, prevAgg?.values ?? null));
  }, [agg, prevAgg]);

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
  const years = [now.getFullYear(), now.getFullYear() - 1, now.getFullYear() - 2];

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
          <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] bg-white">
            {years.map((y) => <option key={y} value={y}>{toBn(y)}</option>)}
          </select>
          {admin && (
            <Link to={`/print/city/${year}/${from}/${to}?kind=${kind}`} className="flex items-center gap-1.5 rounded-lg bg-pine-700 text-white px-4 py-2 text-[14px] font-semibold">
              <Printer size={15} /> PDF / প্রিন্ট
            </Link>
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
            {admin && (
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
            )}
            {thanaUser && (
              <div className="mt-3 rounded-lg border border-pine-200 bg-pine-50 px-3 py-2 text-[14px]">
                আপনার থানা ({thanaName(thanaUser.code)}): <b>{toBn(thanaMonths.get(thanaUser.code)?.size ?? 0)}/{toBn(totalMonths)} মাস</b> অন্তর্ভুক্ত হয়েছে।
                অন্য থানার সংখ্যা এখানে দেখানো হয় না।
              </div>
            )}
          </div>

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

          {admin && values && (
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
            />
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

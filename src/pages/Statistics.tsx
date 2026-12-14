import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart3, Loader2 } from "lucide-react";
import { fetchCityAggregate, fetchPlans, type PlanRow } from "../lib/api";
import { indicatorValue, KEY_INDICATORS } from "../lib/indicators";
import type { ReportValues } from "../lib/values";
import { MONTHS_BN, toBn } from "../lib/bn";
import { PlanVsActualChart, ProgressRing, TrendChart } from "../components/Charts";
import { PeriodPicker, periodLabel, periodRange, type PeriodKind } from "./Plan";

export default function Statistics() {
  const now = new Date();
  const [kind, setKind] = useState<PeriodKind>("monthly");
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [half, setHalf] = useState(now.getMonth() < 6 ? 1 : 2);
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [values, setValues] = useState<ReportValues | null>(null);
  const [includedCount, setIncludedCount] = useState(0);
  const [trendKey, setTrendKey] = useState(KEY_INDICATORS[0].key);
  const [trend, setTrend] = useState<{ label: string; value: number | null }[]>([]);
  const [loading, setLoading] = useState(true);

  const range = periodRange(kind, month, half);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetchPlans(kind, year, range.from).catch(() => []),
      fetchCityAggregate(year, range.from, range.to).catch(() => null),
    ]).then(([p, agg]) => {
      setPlans(p);
      setValues(agg?.values ?? null);
      setIncludedCount(agg?.included.length ?? 0);
    }).finally(() => setLoading(false));
  }, [kind, year, month, half]); // eslint-disable-line

  // মাসভিত্তিক ধারা: চলতি বছরের ১২ মাস (অনুমোদিত রিপোর্ট থেকে)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const pts: { label: string; value: number | null }[] = [];
      for (let m = 1; m <= 12; m++) {
        try {
          const agg = await fetchCityAggregate(year, m, m);
          pts.push({
            label: MONTHS_BN[m - 1].slice(0, 4),
            value: agg.included.length > 0 ? indicatorValue(agg.values, trendKey) : null,
          });
        } catch {
          pts.push({ label: MONTHS_BN[m - 1].slice(0, 4), value: null });
        }
      }
      if (!cancelled) setTrend(pts);
    })();
    return () => { cancelled = true; };
  }, [year, trendKey]);

  const items = useMemo(
    () =>
      plans.map((p) => ({
        label: p.indicator_label,
        target: Number(p.target_value),
        actual: values ? indicatorValue(values, p.indicator_key) : null,
        note: p.note,
      })),
    [plans, values],
  );

  const overall = useMemo(() => {
    const withPct = items.filter((i) => i.target > 0 && i.actual !== null);
    if (withPct.length === 0) return null;
    return withPct.reduce((s, i) => s + ((i.actual as number) / i.target) * 100, 0) / withPct.length;
  }, [items]);

  const trendPlan = plans.find((p) => p.indicator_key === trendKey);
  const trendLabel = KEY_INDICATORS.find((i) => i.key === trendKey)?.label ?? trendKey;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-bold text-pine-950 flex items-center gap-2">
          <BarChart3 className="text-pine-700" /> পরিসংখ্যান — পরিকল্পনা বনাম বাস্তবায়ন
        </h1>
        <p className="text-[14px] text-slate-500 mt-1">
          {periodLabel(kind, year, month, half)} • অনুমোদিত রিপোর্ট অন্তর্ভুক্ত: {toBn(includedCount)}টি থানা/ইউনিট।
          মাসিক পর্যালোচনায় এই পেজ দেখলেই বোঝা যাবে পরিকল্পনার কতটা বাস্তবায়ন হয়েছে।
        </p>
      </div>

      <PeriodPicker kind={kind} setKind={setKind} year={year} setYear={setYear}
        month={month} setMonth={setMonth} half={half} setHalf={setHalf} />

      {loading ? (
        <p className="text-slate-500 flex items-center gap-2"><Loader2 className="animate-spin" size={16} /> লোড হচ্ছে…</p>
      ) : plans.length === 0 ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-[15px] text-amber-900">
          {periodLabel(kind, year, month, half)}-এর জন্য এখনো পরিকল্পনা করা হয়নি।{" "}
          <Link to="/plan" className="font-bold underline">পরিকল্পনা পেজে</Link> লক্ষ্যমাত্রা ঠিক করলেই
          এখানে বাস্তবায়নের চার্ট দেখা যাবে।
        </div>
      ) : (
        <>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-center gap-8">
              <ProgressRing pct={overall} label="সামগ্রিক বাস্তবায়ন" />
              <div className="flex flex-wrap justify-center gap-8">
                {items.slice(0, 6).map((i) => (
                  <ProgressRing
                    key={i.label}
                    pct={i.target > 0 && i.actual !== null ? (i.actual / i.target) * 100 : null}
                    label={i.label}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-bold text-pine-950 mb-4">পরিকল্পনা বনাম বাস্তবায়ন</h2>
            <div className="mx-auto max-w-2xl"><PlanVsActualChart items={items} /></div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
            <table className="w-full text-[14.5px]">
              <thead>
                <tr className="bg-slate-50 text-left text-slate-500">
                  <th className="px-5 py-2.5 font-semibold">সূচক</th>
                  <th className="px-5 py-2.5 font-semibold">পরিকল্পনা</th>
                  <th className="px-5 py-2.5 font-semibold">বাস্তবায়ন</th>
                  <th className="px-5 py-2.5 font-semibold">হার</th>
                  <th className="px-5 py-2.5 font-semibold">ঘাটতি / বাড়তি</th>
                </tr>
              </thead>
              <tbody>
                {items.map((i) => {
                  const pct = i.target > 0 && i.actual !== null ? (i.actual / i.target) * 100 : null;
                  const diff = i.actual === null ? null : i.actual - i.target;
                  return (
                    <tr key={i.label} className="border-t border-slate-100">
                      <td className="px-5 py-3 font-medium">{i.label}</td>
                      <td className="px-5 py-3">{toBn(i.target)}</td>
                      <td className="px-5 py-3 font-bold text-pine-900">{i.actual === null ? "—" : toBn(i.actual)}</td>
                      <td className="px-5 py-3">
                        {pct === null ? "—" : (
                          <span className={`font-bold ${pct >= 100 ? "text-emerald-700" : pct >= 70 ? "text-amber-600" : "text-red-600"}`}>
                            {toBn(Math.round(pct))}%
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        {diff === null ? "—" : diff >= 0
                          ? <span className="text-emerald-700 font-semibold">+{toBn(diff)}</span>
                          : <span className="text-red-600 font-semibold">{toBn(diff)}</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="font-bold text-pine-950">মাসভিত্তিক ধারা — {trendLabel} ({toBn(year)})</h2>
          <select value={trendKey} onChange={(e) => setTrendKey(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-[14px] bg-white">
            {KEY_INDICATORS.map((i) => <option key={i.key} value={i.key}>{i.label}</option>)}
            {plans.filter((p) => !KEY_INDICATORS.some((k) => k.key === p.indicator_key)).map((p) => (
              <option key={p.indicator_key} value={p.indicator_key}>{p.indicator_label}</option>
            ))}
          </select>
        </div>
        <div className="mx-auto max-w-3xl"><TrendChart points={trend} target={kind === "monthly" && trendPlan ? Number(trendPlan.target_value) : null} /></div>
        <p className="text-[13px] text-slate-400 mt-2">
          শুধু অনুমোদিত রিপোর্টের মাসগুলোতে বার দেখা যাবে; জমা/যাচাই চলমান মাস ফাঁকা থাকবে।
        </p>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import { Loader2, Trophy } from "lucide-react";
import { fetchReportsAdmin, fetchReportValuesAdmin } from "../lib/api";
import { indicatorValue } from "../lib/indicators";
import { THANAS, thanaName } from "../lib/thanas";
import { toBn } from "../lib/bn";
import { PeriodPicker, periodLabel, periodRange, type PeriodKind } from "./Plan";

// র‍্যাংকিংয়ের ভিত্তি — স্বচ্ছ ও যাচাইযোগ্য নিয়ম:
// চারটি প্রধান সূচকের প্রতিটিতে সর্বোচ্চ থানার তুলনায় শতাংশ বের করে
// ওজন অনুযায়ী যোগ করা হয়। শুধু অনুমোদিত রিপোর্টই হিসাবে আসে।
const CATEGORIES = [
  { key: "hdr_total_dawat", label: "সর্বমোট দাওয়াত প্রদান", weight: 40 },
  { key: "org1_rukn_curr", label: "সর্বমোট সদস্য (রুকন)", weight: 20 },
  { key: "org1_karmi_curr", label: "সর্বমোট কর্মী", weight: 20 },
  { key: "org2_total_curr", label: "সর্বমোট সহযোগী সদস্য", weight: 20 },
] as const;

interface RankRow {
  code: string;
  name: string;
  values: (number | null)[];
  score: number;
  months: number;
}

export default function Ranking() {
  const now = new Date();
  const [kind, setKind] = useState<PeriodKind>("monthly");
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() === 0 ? 12 : now.getMonth());
  const [half, setHalf] = useState(now.getMonth() < 6 ? 1 : 2);
  const [rows, setRows] = useState<RankRow[]>([]);
  const [loading, setLoading] = useState(true);

  const range = periodRange(kind, month, half);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const reports = (await fetchReportsAdmin({ year, status: "approved" }))
          .filter((r) => r.month >= range.from && r.month <= range.to);
        const byThana = new Map<string, typeof reports>();
        for (const r of reports) {
          const arr = byThana.get(r.thana_code) ?? [];
          arr.push(r);
          byThana.set(r.thana_code, arr);
        }
        const raw: { code: string; values: (number | null)[]; months: number }[] = [];
        for (const t of THANAS) {
          const list = (byThana.get(t.code) ?? []).sort((a, b) => a.month - b.month);
          if (list.length === 0) continue;
          const allValues = await Promise.all(list.map((r) => fetchReportValuesAdmin(r.id)));
          const values = CATEGORIES.map((cat, i) => {
            const perMonth = allValues.map((v) => indicatorValue(v, cat.key));
            if (i === 0) {
              // দাওয়াত: সময়কালের সব মাসের যোগফল
              const nums = perMonth.filter((n): n is number => n !== null);
              return nums.length ? nums.reduce((s, n) => s + n, 0) : null;
            }
            // জনশক্তি: সর্বশেষ অনুমোদিত মাসের সংখ্যা
            for (let j = perMonth.length - 1; j >= 0; j--) {
              if (perMonth[j] !== null) return perMonth[j];
            }
            return null;
          });
          raw.push({ code: t.code, values, months: list.length });
        }
        const maxes = CATEGORIES.map((_, i) =>
          Math.max(0, ...raw.map((r) => r.values[i] ?? 0)),
        );
        const scored: RankRow[] = raw.map((r) => ({
          code: r.code,
          name: thanaName(r.code),
          values: r.values,
          months: r.months,
          score:
            Math.round(
              CATEGORIES.reduce((s, cat, i) => {
                const v = r.values[i];
                if (v === null || maxes[i] === 0) return s;
                return s + (v / maxes[i]) * cat.weight;
              }, 0) * 10,
            ) / 10,
        }));
        scored.sort((a, b) => b.score - a.score || a.code.localeCompare(b.code));
        if (!cancelled) setRows(scored);
      } catch {
        if (!cancelled) setRows([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [kind, year, month, half]); // eslint-disable-line

  const medal = (i: number) =>
    i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : null;

  const missing = useMemo(
    () => THANAS.filter((t) => !rows.some((r) => r.code === t.code)),
    [rows],
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-bold text-pine-950 flex items-center gap-2">
          <Trophy className="text-amber-500" /> থানাভিত্তিক র‍্যাংকিং
        </h1>
        <p className="text-[14px] text-slate-500 mt-1">
          {periodLabel(kind, year, month, half)} • অনুমোদিত রিপোর্টের ভিত্তিতে স্বয়ংক্রিয়ভাবে তৈরি।
          রিপোর্ট অনুমোদিত হলেই র‍্যাংকিং হালনাগাদ হয়ে যায়।
        </p>
      </div>

      <PeriodPicker kind={kind} setKind={setKind} year={year} setYear={setYear}
        month={month} setMonth={setMonth} half={half} setHalf={setHalf} />

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
        {loading ? (
          <p className="p-5 text-slate-500 flex items-center gap-2">
            <Loader2 className="animate-spin" size={16} /> র‍্যাংকিং তৈরি হচ্ছে…
          </p>
        ) : rows.length === 0 ? (
          <p className="p-5 text-slate-500">
            {periodLabel(kind, year, month, half)}-এর কোনো অনুমোদিত রিপোর্ট নেই, তাই র‍্যাংকিং তৈরি হয়নি।
          </p>
        ) : (
          <table className="w-full text-[14.5px]">
            <thead>
              <tr className="bg-pine-900 text-left text-white">
                <th className="px-5 py-3 font-semibold">অবস্থান</th>
                <th className="px-5 py-3 font-semibold">থানা / ইউনিট</th>
                {CATEGORIES.map((c) => (
                  <th key={c.key} className="px-4 py-3 font-semibold text-center">{c.label}</th>
                ))}
                <th className="px-5 py-3 font-semibold text-center">মোট স্কোর (১০০)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.code} className={`border-t border-slate-100 ${i < 3 ? "bg-amber-50/70" : ""}`}>
                  <td className="px-5 py-3.5">
                    <span className="flex items-center gap-2 font-bold text-pine-950">
                      {medal(i) && <span className="text-[18px]">{medal(i)}</span>}
                      {toBn(i + 1)}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-pine-950">
                    {r.name}
                    <span className="ml-2 text-[12px] font-normal text-slate-400">কোড {toBn(r.code)}</span>
                  </td>
                  {r.values.map((v, j) => (
                    <td key={j} className="px-4 py-3.5 text-center">{v === null ? "—" : toBn(v)}</td>
                  ))}
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-center gap-2">
                      <div className="h-2.5 w-24 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full rounded-full ${i === 0 ? "bg-amber-500" : "bg-pine-600"}`}
                          style={{ width: `${Math.min(100, r.score)}%` }}
                        />
                      </div>
                      <span className="font-bold text-pine-900">{toBn(r.score.toFixed(1))}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {!loading && rows.length > 0 && missing.length > 0 && (
        <p className="text-[13.5px] text-slate-500">
          এই সময়ে অনুমোদিত রিপোর্ট না থাকায় র‍্যাংকিংয়ে নেই: {missing.map((t) => t.name).join(", ")}।
        </p>
      )}

      <div className="rounded-2xl border border-pine-200 bg-pine-50 p-5 text-[14px] leading-relaxed text-pine-950">
        <h2 className="font-bold mb-2">নোট: র‍্যাংকিং যেভাবে তৈরি হয়</h2>
        <p>
          এই র‍্যাংকিং চারটি প্রধান ক্যাটাগরির উপর ভিত্তি করে তৈরি:{" "}
          <b>সর্বমোট দাওয়াত প্রদান (ওজন ৪০)</b>, <b>সর্বমোট সদস্য/রুকন (ওজন ২০)</b>,{" "}
          <b>সর্বমোট কর্মী (ওজন ২০)</b> এবং <b>সর্বমোট সহযোগী সদস্য (ওজন ২০)</b> — মোট স্কোর ১০০।
          প্রতিটি ক্যাটাগরিতে যে থানার সংখ্যা সর্বোচ্চ, সে ঐ ক্যাটাগরির পূর্ণ ওজন পায়; বাকিরা
          সর্বোচ্চের তুলনায় আনুপাতিক স্কোর পায়। সব ক্যাটাগরির স্কোর যোগ করেই চূড়ান্ত অবস্থান নির্ধারিত হয়।
        </p>
        <p className="mt-2">
          শুধুমাত্র <b>অনুমোদিত</b> রিপোর্টের সংখ্যাই হিসাবে ধরা হয় — খসড়া, জমা বা যাচাই চলমান
          রিপোর্ট র‍্যাংকিংয়ে আসে না। মাসিক র‍্যাংকিংয়ে ঐ মাসের সংখ্যা; ষান্মাসিক ও বার্ষিক
          র‍্যাংকিংয়ে দাওয়াতের ক্ষেত্রে পুরো সময়ের যোগফল এবং জনশক্তির ক্ষেত্রে সর্বশেষ অনুমোদিত
          মাসের সংখ্যা ধরা হয়। কোনো থানার রিপোর্ট অনুমোদিত না হলে সে ঐ সময়ের র‍্যাংকিংয়ে থাকে না।
          সংখ্যাগুলো সরাসরি অনুমোদিত রিপোর্ট থেকে নেওয়া, তাই যেকোনো সময় রিপোর্ট খুলে যাচাই করা যায়।
        </p>
      </div>
    </div>
  );
}

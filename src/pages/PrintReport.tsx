import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Loader2, Printer } from "lucide-react";
import { isAdmin, useAuth } from "../lib/auth";
import { fetchCityAdjustments, fetchCityAggregate, fetchMyReport, fetchReportAdmin, fetchReportValuesAdmin, fetchThanas } from "../lib/api";
import { applyCityAdjustments, applyPrevPeriod, finalizeAggregatedValues, valuesFromRows } from "../lib/values";
import type { ReportValues } from "../lib/values";
import { MONTHS_BN, periodLabelBn, toBn } from "../lib/bn";
import ReportDocument from "../components/ReportDocument";
import { thanaName } from "../lib/thanas";

const PAGE_STEPS: number[][] = [[1], [2], [3], [4], [5], [6], [7], [8]];

function PrintFooter({ left, page }: { left: string; page: number }) {
  return (
    <div className="print-footer">
      <span>{left}</span>
      <span>পৃষ্ঠা {toBn(page)} / {toBn(8)}</span>
    </div>
  );
}

export default function PrintReport() {
  const { id, year, from, to } = useParams();
  const [search] = useSearchParams();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [values, setValues] = useState<ReportValues>({});
  const [adjustedKeys, setAdjustedKeys] = useState<Set<string>>(new Set());
  const [meta, setMeta] = useState({
    periodType: "monthly", periodText: "", yearNum: new Date().getFullYear(), monthNum: 1,
    orgName: "", amirName: null as string | null, population: null as number | null,
    targetAnnual: null as number | null, targetHalfYearly: null as number | null,
    amirComment: null as string | null, signatureName: null as string | null, signatureDate: null as string | null,
  });

  const isCity = Boolean(year && from && to);
  const kind = search.get("kind") ?? "monthly";
  const admin = isAdmin(user);
  const thana = user?.kind === "thana" ? user : null;

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    (async () => {
      try {
        if (isCity) {
          const y = Number(year);
          const f = Number(from);
          const t = Number(to);
          // আগের সময়কাল (বিগত কলামের জন্য): মাসিক→আগের মাস, ষান্মাসিক→আগের অর্ধেক, বার্ষিক→আগের বছর
          let py = y, pf = f, pt = t;
          if (kind === "monthly") { if (f === 1) { py = y - 1; pf = 12; pt = 12; } else { pf = f - 1; pt = f - 1; } }
          else if (kind === "half_yearly") { if (f === 1) { py = y - 1; pf = 7; pt = 12; } else { pf = 1; pt = 6; } }
          else { py = y - 1; pf = 1; pt = 12; }
          const [agg, prevAgg, thanas, adj] = await Promise.all([
            fetchCityAggregate(y, f, t),
            fetchCityAggregate(py, pf, pt).catch(() => null),
            fetchThanas().catch(() => []),
            fetchCityAdjustments(kind, y, f, t).catch(() => []),
          ]);
          const adjValues = valuesFromRows(adj.map((a) => ({
            field_key: a.field_key, value_text: a.value_text, value_num: a.value_num,
            value_pair_m: a.value_pair_m, value_pair_f: a.value_pair_f,
          })));
          const vals = finalizeAggregatedValues(applyCityAdjustments(applyPrevPeriod(agg.values, prevAgg?.values ?? null), adjValues));
          setValues(vals);
          setAdjustedKeys(new Set(Object.keys(adjValues)));
          const pop = thanas.reduce((s, x) => s + (x.population ?? 0), 0);
          const ta = thanas.reduce((s, x) => s + (x.target_annual ?? 0), 0);
          const th = thanas.reduce((s, x) => s + (x.target_half_yearly ?? 0), 0);
          setMeta({
            periodType: kind === "half_yearly" ? "half_yearly" : kind === "annual" ? "annual" : "monthly",
            periodText: kind === "monthly" ? MONTHS_BN[f - 1] : kind === "half_yearly" ? (f === 1 ? "জানুয়ারি–জুন" : "জুলাই–ডিসেম্বর") : "জানুয়ারি–ডিসেম্বর",
            yearNum: y, monthNum: f, orgName: "রাজশাহী মহানগরী", amirName: null,
            population: pop || null, targetAnnual: ta || null, targetHalfYearly: th || null,
            amirComment: localStorage.getItem("rr_city_comment") || null,
            signatureName: localStorage.getItem("rr_city_signer") || null,
            signatureDate: localStorage.getItem("rr_city_date") || null,
          });
        } else if (id) {
          if (admin) {
            const r = await fetchReportAdmin(id);
            if (!r) { setError("রিপোর্ট পাওয়া যায়নি।"); return; }
            setValues(await fetchReportValuesAdmin(id));
            setMeta({
              periodType: r.period_type,
              periodText: r.period_label || MONTHS_BN[r.month - 1],
              yearNum: r.year, monthNum: r.month, orgName: thanaName(r.thana_code), amirName: r.amir_name,
              population: r.population, targetAnnual: r.target_annual, targetHalfYearly: r.target_half_yearly,
              amirComment: r.amir_comment, signatureName: r.signature_name, signatureDate: r.signature_date,
            });
          } else if (thana) {
            const res = await fetchMyReport(thana.token, id);
            if (!res) { setError("রিপোর্ট পাওয়া যায়নি।"); return; }
            setValues(res.values);
            const r = res.report;
            setMeta({
              periodType: r.period_type,
              periodText: r.period_label || MONTHS_BN[r.month - 1],
              yearNum: r.year, monthNum: r.month, orgName: thanaName(r.thana_code), amirName: r.amir_name,
              population: r.population, targetAnnual: r.target_annual, targetHalfYearly: r.target_half_yearly,
              amirComment: r.amir_comment, signatureName: r.signature_name, signatureDate: r.signature_date,
            });
          }
        }
      } catch {
        setError("প্রিন্ট ভিউ লোড করা যায়নি।");
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isCity, user?.kind]);

  const footerLeft = useMemo(
    () => `${meta.periodText}, ${toBn(meta.yearNum)} • ${meta.orgName}`,
    [meta.periodText, meta.yearNum, meta.orgName],
  );

  if (loading) {
    return <p className="flex items-center gap-2 text-slate-500 no-print"><Loader2 className="animate-spin" size={18} /> লোড হচ্ছে…</p>;
  }
  if (error) return <p className="text-red-700 no-print">{error}</p>;

  return (
    <div>
      <div className="no-print mb-4 flex flex-wrap items-center gap-3">
        <Link to={isCity ? "/city" : "/"} className="flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-[14px] font-semibold">
          <ArrowLeft size={15} /> ফিরে যান
        </Link>
        <button onClick={() => window.print()} className="flex items-center gap-1.5 rounded-lg bg-pine-700 text-white px-5 py-2 text-[14.5px] font-bold">
          <Printer size={16} /> প্রিন্ট / PDF সংরক্ষণ করুন
        </button>
        <p className="text-[13.5px] text-slate-600">
          প্রিন্ট ডায়ালগে Paper size: <b>A4</b>, Margins: <b>Default</b>, "Background graphics" চালু রাখুন। PDF হবে ৮ পেজের — এপিঠ-ওপিঠ ছাপালে ৪টি A4 কাগজ লাগবে।
        </p>
      </div>

      {/* প্রিন্ট এলাকা — ৮টি A4 পেজ (মূল রিপোর্টের ৮ পেজ, প্রতি পেজে ১ ধাপ) */}
      <div className="print-area">
        {PAGE_STEPS.map((steps, i) => (
          <div key={i} className="print-page">
            {i === 0 ? (
              <ReportDocument
                periodType={meta.periodType}
                periodText={meta.periodText}
                year={meta.yearNum}
                orgName={meta.orgName}
                amirName={meta.amirName}
                population={meta.population}
                targetAnnual={meta.targetAnnual}
                targetHalfYearly={meta.targetHalfYearly}
                values={values}
                amirComment={meta.amirComment}
                signatureName={meta.signatureName}
                signatureDate={meta.signatureDate}
                steps={steps}
                compact
                highlightKeys={adjustedKeys}
              />
            ) : (
              <>
                <div className="print-h">
                  <p className="bismillah">বিসমিল্লাহির রাহমানির রাহিম</p>
                  <h2>{meta.orgName} — {periodLabelBn(meta.periodType, meta.yearNum, meta.monthNum)}</h2>
                </div>
                <ReportDocument
                  periodType={meta.periodType}
                  periodText={meta.periodText}
                  year={meta.yearNum}
                  orgName={meta.orgName}
                  amirName={meta.amirName}
                  population={meta.population}
                  targetAnnual={meta.targetAnnual}
                  targetHalfYearly={meta.targetHalfYearly}
                  values={values}
                  amirComment={meta.amirComment}
                  signatureName={meta.signatureName}
                  signatureDate={meta.signatureDate}
                  steps={steps}
                  compact
                  showHeader={false}
                  highlightKeys={adjustedKeys}
                />
              </>
            )}
            <PrintFooter left={footerLeft} page={i + 1} />
          </div>
        ))}
      </div>
    </div>
  );
}

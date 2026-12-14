import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Download, FileSpreadsheet, Loader2, Printer } from "lucide-react";
import { isAdmin, useAuth } from "../lib/auth";
import { fetchCityAdjustments, fetchCityAggregate, fetchMyReport, fetchReportAdmin, fetchReportValuesAdmin, fetchThanas } from "../lib/api";
import { applyCityAdjustments, applyPrevPeriod, finalizeAggregatedValues, valuesFromRows } from "../lib/values";
import type { ReportValues } from "../lib/values";
import { MONTHS_BN, periodLabelBn, toBn } from "../lib/bn";
import ReportDocument from "../components/ReportDocument";
import { thanaName } from "../lib/thanas";
import { downloadExcel } from "../lib/excel";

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
  const [downloading, setDownloading] = useState(false);
  const [pdfMsg, setPdfMsg] = useState("");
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

  // সরাসরি A4 PDF ডাউনলোড — ন্যারো মার্জিনে (৭ মিমি) পুরো পেজ জুড়ে কন্টেন্ট।
  async function downloadPdf() {
    const area = document.querySelector<HTMLElement>(".print-area");
    if (!area || downloading) return;
    setDownloading(true);
    setPdfMsg("");
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas-pro"),
        import("jspdf"),
      ]);
      area.classList.add("pdf-capture");
      // ফন্ট/লেআউট স্থির হওয়ার জন্য এক ফ্রেম অপেক্ষা
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const pages = Array.from(area.querySelectorAll<HTMLElement>(".print-page"));
      const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
      const margin = 7; // ন্যারো মার্জিন (মিমি)
      const pageW = 210 - margin * 2;
      const pageH = 297 - margin * 2;
      for (let i = 0; i < pages.length; i++) {
        // লম্বা পেজ হলে ফন্ট সামান্য কমিয়ে পুরো প্রস্থে (ন্যারো মার্জিনে) বসানো হয়,
        // যাতে কোনো পেজেই পাশের মার্জিন বড় হয়ে না যায়।
        const el = pages[i];
        const targetH = (el.offsetWidth * pageH) / pageW;
        let fit = 1;
        el.style.setProperty("--pdf-fit", "1");
        for (let k = 0; k < 6 && el.scrollHeight > targetH && fit > 0.6; k++) {
          fit *= (targetH / el.scrollHeight) * 0.99;
          el.style.setProperty("--pdf-fit", String(fit));
          await new Promise((r) => requestAnimationFrame(r));
        }
        const canvas = await html2canvas(pages[i], {
          scale: 2.5,
          backgroundColor: "#ffffff",
          useCORS: true,
          logging: false,
        });
        const img = canvas.toDataURL("image/jpeg", 0.95);
        let w = pageW;
        let h = (canvas.height / canvas.width) * w;
        if (h > pageH) {
          h = pageH;
          w = (canvas.width / canvas.height) * h;
        }
        if (i > 0) pdf.addPage("a4", "portrait");
        pdf.addImage(img, "JPEG", margin + (pageW - w) / 2, margin, w, h);
      }
      const fileName = `${meta.orgName}-${meta.periodText}-${meta.yearNum}.pdf`.replace(/\s+/g, "-");
      pdf.save(fileName);
      setPdfMsg("PDF ডাউনলোড হয়ে গেছে (A4, ন্যারো মার্জিন)।");
    } catch {
      setPdfMsg("PDF তৈরি করা যায়নি — প্রিন্ট বোতাম দিয়ে PDF সংরক্ষণ করুন।");
    } finally {
      area.querySelectorAll<HTMLElement>(".print-page").forEach((el) => el.style.removeProperty("--pdf-fit"));
      area.classList.remove("pdf-capture");
      setDownloading(false);
    }
  }

  async function handleExcel() {
    try {
      await downloadExcel(values, `${meta.orgName} — ${meta.periodText} ${meta.yearNum}`,
        `report-${meta.yearNum}-${meta.monthNum}.xlsx`);
      setPdfMsg("Excel ফাইল ডাউনলোড হয়ে গেছে।");
    } catch {
      setPdfMsg("Excel তৈরি করা যায়নি।");
    }
  }

  const autoDownloaded = useRef(false);
  useEffect(() => {
    if (!loading && !error && search.get("download") && !autoDownloaded.current) {
      autoDownloaded.current = true;
      const t = setTimeout(() => {
        if (search.get("download") === "excel") void handleExcel();
        else void downloadPdf();
      }, 600);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, error]);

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
          <Printer size={16} /> প্রিন্ট করুন
        </button>
        <button onClick={downloadPdf} disabled={downloading} className="flex items-center gap-1.5 rounded-lg bg-emerald-600 text-white px-5 py-2 text-[14.5px] font-bold disabled:opacity-60">
          {downloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
          {downloading ? "PDF তৈরি হচ্ছে…" : "PDF ডাউনলোড"}
        </button>
        <button onClick={handleExcel} className="flex items-center gap-1.5 rounded-lg bg-teal-700 text-white px-5 py-2 text-[14.5px] font-bold">
          <FileSpreadsheet size={16} /> Excel ডাউনলোড
        </button>
        <p className="text-[13.5px] text-slate-600">
          PDF হবে <b>A4</b> সাইজের, ন্যারো মার্জিনে পুরো পেজ জুড়ে — মোট ৮ পেজ, এপিঠ-ওপিঠ ছাপালে ৪টি A4 কাগজ লাগবে।
          প্রিন্ট করলে ডায়ালগে Paper size: <b>A4</b>, Margins: <b>Default</b> রাখুন।
        </p>
        {pdfMsg && <p className="w-full text-[13.5px] font-semibold text-emerald-800">{pdfMsg}</p>}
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

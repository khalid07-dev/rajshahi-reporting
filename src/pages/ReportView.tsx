import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertTriangle, CheckCircle2, Clock, Loader2, MessageSquarePlus, Download, Printer, RotateCcw } from "lucide-react";
import { isAdmin, useAuth } from "../lib/auth";
import {
  adminReview, fetchFieldComments, fetchMyReport, fetchReportAdmin, fetchReportsAdmin, fetchReportValuesAdmin, fetchReviews,
  type FieldCommentRow, type ReportRow, type ReviewRow,
} from "../lib/api";
import { cellTotal, type ReportValues } from "../lib/values";
import { CELL_MAP } from "../lib/fields";
import { MONTHS_BN, toBn } from "../lib/bn";
import { INPUT_CELLS } from "../lib/fields";
import ReportDocument from "../components/ReportDocument";
import ReportSidebar from "../components/ReportSidebar";
import { StatusBadge } from "../components/Layout";
import { thanaName } from "../lib/thanas";

export default function ReportView() {
  const { id } = useParams();
  const { user } = useAuth();
  const [report, setReport] = useState<ReportRow | null>(null);
  const [values, setValues] = useState<ReportValues>({});
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [fieldComments, setFieldComments] = useState<FieldCommentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [pendingFields, setPendingFields] = useState<{ field_key: string; comment: string }[]>([]);
  const [fieldKey, setFieldKey] = useState("");
  const [fieldNote, setFieldNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [doneMsg, setDoneMsg] = useState("");
  const [warnings, setWarnings] = useState<{ label: string; prev: number; curr: number }[]>([]);

  const admin = isAdmin(user);
  const thana = user?.kind === "thana" ? user : null;

  useEffect(() => {
    if (!id || !user) return;
    setLoading(true);
    setError("");
    (async () => {
      // সেশন তৈরি হতে একটু দেরি হলে প্রথম চেষ্টা ব্যর্থ হতে পারে — একবার আবার চেষ্টা
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          if (admin) {
            const r = await fetchReportAdmin(id);
            if (!r) { setError("রিপোর্ট পাওয়া যায়নি।"); return; }
            setReport(r);
            const vals = await fetchReportValuesAdmin(id);
            setValues(vals);
            // অস্বাভাবিক পরিবর্তনের সতর্কতা: আগের মাসের তুলনায় বড় লাফ
            try {
              const pm = r.month === 1 ? 12 : r.month - 1;
              const py = r.month === 1 ? r.year - 1 : r.year;
              const prevReports = await fetchReportsAdmin({ year: py, month: pm, thana_code: r.thana_code });
              const prev = prevReports.find((x) => x.status === "approved") ?? prevReports[0];
              if (prev) {
                const prevVals = await fetchReportValuesAdmin(prev.id);
                const w: { label: string; prev: number; curr: number }[] = [];
                for (const key of Object.keys(vals)) {
                  const curr = cellTotal(vals[key]);
                  const before = cellTotal(prevVals[key]);
                  if (curr === null || before === null || before === 0) continue;
                  const diff = Math.abs(curr - before);
                  if (diff >= 20 && diff / before >= 0.5) {
                    w.push({ label: CELL_MAP[key]?.label ?? key, prev: before, curr });
                  }
                }
                setWarnings(w.sort((a, b) => Math.abs(b.curr - b.prev) - Math.abs(a.curr - a.prev)).slice(0, 15));
              }
            } catch { /* সতর্কতা না এলেও রিপোর্ট দেখাবে */ }
          } else if (thana) {
            const res = await fetchMyReport(thana.token, id);
            if (!res) { setError("রিপোর্ট পাওয়া যায়নি।"); return; }
            setReport(res.report);
            setValues(res.values);
          }
          try {
            const [rv, fc] = await Promise.all([fetchReviews(id, thana?.token), fetchFieldComments(id, thana?.token)]);
            setReviews(rv);
            setFieldComments(fc);
          } catch { /* মন্তব্য না এলেও রিপোর্ট দেখাবে */ }
          return;
        } catch {
          if (attempt === 0) await new Promise((res) => setTimeout(res, 900));
        }
      }
      setError("রিপোর্ট লোড করা যায়নি।");
    })().finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user?.kind]);

  if (loading) return <p className="flex items-center gap-2 text-slate-500"><Loader2 className="animate-spin" size={18} /> লোড হচ্ছে…</p>;
  if (error || !report) return <p className="text-red-700">{error || "রিপোর্ট পাওয়া যায়নি।"}</p>;

  const canReview = admin && (report.status === "submitted" || report.status === "under_review");

  async function doReview(action: "under_review" | "approved" | "returned") {
    if (!user || user.kind !== "admin" || !report) return;
    if (action === "returned" && reviewComment.trim() === "" && pendingFields.length === 0) {
      setDoneMsg("ফেরত পাঠাতে হলে মন্তব্য লিখুন বা কোনো ঘরে মন্তব্য যোগ করুন।");
      return;
    }
    setBusy(true);
    try {
      await adminReview(report.id, action, reviewComment, pendingFields, user.id);
      const [rv, fc] = await Promise.all([fetchReviews(report.id), fetchFieldComments(report.id)]);
      setReviews(rv);
      setFieldComments(fc);
      const r = await fetchReportAdmin(report.id);
      if (r) setReport(r);
      setReviewComment("");
      setPendingFields([]);
      setDoneMsg(action === "approved" ? "রিপোর্ট অনুমোদিত হয়েছে — এখন মহানগরীর রিপোর্টে যোগ হবে।" : action === "returned" ? "রিপোর্ট সংশোধনের জন্য ফেরত পাঠানো হয়েছে।" : "যাচাই শুরু হয়েছে।");
    } catch {
      setDoneMsg("কাজটি করা যায়নি — আবার চেষ্টা করুন।");
    } finally {
      setBusy(false);
    }
  }

  function addFieldComment() {
    if (!fieldKey || fieldNote.trim() === "") return;
    setPendingFields((p) => [...p, { field_key: fieldKey, comment: fieldNote.trim() }]);
    setFieldKey("");
    setFieldNote("");
  }

  const fieldLabel = (key: string) => {
    const c = INPUT_CELLS.find((x) => x.key === key);
    return c ? `${c.section} — ${c.table ?? ""} (${key})` : key;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[21px] font-bold text-pine-950">
            {thanaName(report.thana_code)} — {MONTHS_BN[report.month - 1]} {toBn(report.year)}
          </h1>
          <div className="mt-1 flex items-center gap-2">
            <StatusBadge status={report.status} />
            <span className="text-[13.5px] text-slate-500">
              জমা: {report.submitted_at ? new Date(report.submitted_at).toLocaleString("bn-BD") : "—"}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to={`/print/report/${report.id}`} className="flex items-center gap-1.5 rounded-lg bg-pine-700 text-white px-4 py-2 text-[14px] font-semibold">
            <Printer size={15} /> প্রিন্ট
          </Link>
          <Link to={`/print/report/${report.id}?download=1`} className="flex items-center gap-1.5 rounded-lg bg-emerald-600 text-white px-4 py-2 text-[14px] font-semibold">
            <Download size={15} /> PDF ডাউনলোড
          </Link>
              <Link to={`/print/report/${report.id}?download=excel`} className="flex items-center gap-1.5 rounded-lg bg-teal-700 text-white px-4 py-2 text-[14px] font-semibold">
            <Download size={15} /> Excel
          </Link>
          {(report.status === "draft" || report.status === "needs_revision") && thana && (
            <Link to={`/reports/${report.id}/edit`} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-[14px] font-semibold">সম্পাদনা করুন</Link>
          )}
        </div>
      </div>

      {doneMsg && <p className="rounded-lg bg-emerald-50 border border-emerald-300 px-3 py-2 text-[14px] text-emerald-800">{doneMsg}</p>}

      {admin && warnings.length > 0 && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4">
          <h2 className="text-[15px] font-bold text-amber-900 flex items-center gap-2">
            <AlertTriangle size={17} /> অস্বাভাবিক পরিবর্তন — যাচাইয়ে খেয়াল করুন
          </h2>
          <p className="text-[13.5px] text-amber-800 mt-1">
            আগের মাসের তুলনায় নিচের ঘরগুলোর সংখ্যা অনেক বদলেছে। ভুল এন্ট্রি কিনা যাচাই করে অনুমোদন দিন।
          </p>
          <ul className="mt-2 space-y-1 text-[14px] text-amber-900">
            {warnings.map((w, i) => (
              <li key={i}>• {w.label}: আগের মাস {toBn(w.prev)} → এই মাস <b>{toBn(w.curr)}</b></li>
            ))}
          </ul>
        </div>
      )}

      {/* যাচাই ইতিহাস */}
      {reviews.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-[15px] font-bold text-pine-900 mb-2 flex items-center gap-2"><Clock size={16} /> যাচাই ইতিহাস</h2>
          <ul className="space-y-1.5 text-[13.5px] text-slate-700">
            {reviews.map((r) => (
              <li key={r.id}>
                <b>{r.action === "approved" ? "অনুমোদন" : r.action === "returned" ? "ফেরত" : r.action === "submitted" ? "জমা" : r.action === "resubmitted" ? "আবার জমা" : "যাচাই"}</b>
                {" — "}{new Date(r.created_at).toLocaleString("bn-BD")}
                {r.comment ? ` — ${r.comment}` : ""}
              </li>
            ))}
          </ul>
        </div>
      )}

      {fieldComments.filter((c) => !c.resolved).length > 0 && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
          <h2 className="text-[15px] font-bold text-amber-900 mb-2">ঘরভিত্তিক মন্তব্য (অমীমাংসিত)</h2>
          <ul className="space-y-1 text-[13.5px] text-amber-900">
            {fieldComments.filter((c) => !c.resolved).map((c) => (
              <li key={c.id}>• <b>{c.field_key}</b>: {c.comment}</li>
            ))}
          </ul>
        </div>
      )}

      {/* অ্যাডমিন যাচাই প্যানেল */}
      {canReview && (
        <div className="rounded-xl border border-pine-300 bg-pine-50 p-4 shadow-sm space-y-3">
          <h2 className="text-[16px] font-bold text-pine-900">অ্যাডমিন যাচাই</h2>
          <div>
            <label className="mb-1 block text-[13.5px] font-semibold text-slate-700">সার্বিক মন্তব্য</label>
            <textarea value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} rows={2} placeholder="সামগ্রিকভাবে যা বলার লিখুন (ফেরত পাঠালে অবশ্যই লিখুন)…"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] focus:outline-none focus:ring-2 focus:ring-pine-600 bg-white" />
          </div>
          <div>
            <label className="mb-1 block text-[13.5px] font-semibold text-slate-700">নির্দিষ্ট ঘরে মন্তব্য যোগ করুন</label>
            <div className="flex flex-wrap gap-2">
              <select value={fieldKey} onChange={(e) => setFieldKey(e.target.value)}
                className="flex-1 min-w-[220px] rounded-lg border border-slate-300 px-3 py-2 text-[14px] bg-white focus:outline-none focus:ring-2 focus:ring-pine-600">
                <option value="">ঘর নির্বাচন করুন…</option>
                {INPUT_CELLS.map((c) => (
                  <option key={c.key} value={c.key}>{c.section} — {c.table ?? ""} ({c.key})</option>
                ))}
              </select>
              <input value={fieldNote} onChange={(e) => setFieldNote(e.target.value)} placeholder="মন্তব্য লিখুন"
                className="flex-1 min-w-[200px] rounded-lg border border-slate-300 px-3 py-2 text-[14px] focus:outline-none focus:ring-2 focus:ring-pine-600 bg-white" />
              <button onClick={addFieldComment} className="flex items-center gap-1 rounded-lg bg-white border border-pine-600 text-pine-800 px-3 py-2 text-[13.5px] font-semibold">
                <MessageSquarePlus size={15} /> যোগ করুন
              </button>
            </div>
            {pendingFields.length > 0 && (
              <ul className="mt-2 space-y-1 text-[13.5px] text-slate-700">
                {pendingFields.map((p, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span>• {fieldLabel(p.field_key)}: {p.comment}</span>
                    <button onClick={() => setPendingFields((x) => x.filter((_, j) => j !== i))} className="text-red-600 text-[12.5px] underline">বাদ দিন</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {report.status === "submitted" && (
              <button onClick={() => doReview("under_review")} disabled={busy}
                className="rounded-lg bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 text-[14px] font-bold disabled:opacity-60">যাচাই শুরু করুন</button>
            )}
            <button onClick={() => doReview("approved")} disabled={busy}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white px-5 py-2 text-[14px] font-bold disabled:opacity-60">
              <CheckCircle2 size={16} /> অনুমোদন করুন
            </button>
            <button onClick={() => doReview("returned")} disabled={busy}
              className="flex items-center gap-1.5 rounded-lg bg-red-700 hover:bg-red-800 text-white px-5 py-2 text-[14px] font-bold disabled:opacity-60">
              <RotateCcw size={16} /> সংশোধনের জন্য ফেরত পাঠান
            </button>
          </div>
          <p className="text-[12.5px] text-slate-600">শুধু অনুমোদিত রিপোর্টই মহানগরীর সমষ্টিগত রিপোর্টে যোগ হয়।</p>
        </div>
      )}

      {/* রিপোর্ট — বামে সূচিপত্র সাইডবার */}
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
            periodType={report.period_type}
            periodText={report.period_label || `${MONTHS_BN[report.month - 1]}`}
            year={report.year}
            orgName={thanaName(report.thana_code)}
            amirName={report.amir_name}
            population={report.population}
            targetAnnual={report.target_annual}
            targetHalfYearly={report.target_half_yearly}
            values={values}
            amirComment={report.amir_comment}
            signatureName={report.signature_name}
            signatureDate={report.signature_date}
            comments={fieldComments}
          />
        </div>
      </div>
    </div>
  );
}

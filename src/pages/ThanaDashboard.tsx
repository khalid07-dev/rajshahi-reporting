import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarPlus, Download, Eye, FileText, Loader2, Pencil, Printer } from "lucide-react";
import { useAuth } from "../lib/auth";
import { fetchFieldComments, fetchMyReports, fetchReviews, type FieldCommentRow, type ReportRow, type ReviewRow } from "../lib/api";
import { MONTHS_BN, toBn } from "../lib/bn";
import { StatusBadge } from "../components/Layout";
import { thanaName } from "../lib/thanas";
import DeadlineBanner from "../components/DeadlineBanner";

export default function ThanaDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [openComments, setOpenComments] = useState<Record<string, { reviews: ReviewRow[]; fields: FieldCommentRow[] }>>({});
  const [histYear, setHistYear] = useState<number | "all">("all");
  const [histMonth, setHistMonth] = useState<number | "all">("all");

  const thana = user?.kind === "thana" ? user : null;

  useEffect(() => {
    if (!thana) return;
    setLoading(true);
    fetchMyReports(thana.token)
      .then(setReports)
      .catch(() => setReports([]))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thana?.code]);

  if (!thana) return <p>লগইন প্রয়োজন।</p>;

  const current = reports.find((r) => r.year === year && r.month === month);
  const years = Array.from(new Set(reports.map((r) => r.year))).sort((a, b) => b - a);
  if (!years.includes(new Date().getFullYear())) years.unshift(new Date().getFullYear());

  async function loadComments(reportId: string) {
    if (openComments[reportId]) {
      setOpenComments((o) => { const n = { ...o }; delete n[reportId]; return n; });
      return;
    }
    try {
      const [reviews, fields] = await Promise.all([fetchReviews(reportId, thana?.token), fetchFieldComments(reportId, thana?.token)]);
      setOpenComments((o) => ({ ...o, [reportId]: { reviews, fields } }));
    } catch { /* মন্তব্য লোড না হলে পরে আবার চেষ্টা করা যাবে */ }
  }

  return (
    <div className="space-y-5">
      {!loading && (
        <DeadlineBanner
          ownDone={(() => {
            const prev = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1);
            const r = reports.find((x) => x.year === prev.getFullYear() && x.month === prev.getMonth() + 1);
            return !!r && r.status !== "draft" && r.status !== "needs_revision";
          })()}
        />
      )}
      <div className="rounded-xl bg-gradient-to-r from-pine-900 to-pine-700 text-white p-5">
        <h1 className="text-[22px] font-bold">{thana.name}</h1>
        <p className="text-emerald-100 text-[14px] mt-1">থানা কোড: {thana.code} • মাসিক রিপোর্ট জমা ও যাচাইয়ের অবস্থা এখানে দেখা যাবে।</p>
      </div>

      {/* চলতি মাসের রিপোর্ট */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-3 justify-between">
          <h2 className="text-[18px] font-bold text-pine-900">চলতি মাসের রিপোর্ট</h2>
          <div className="flex gap-2">
            <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] bg-white">
              {MONTHS_BN.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
            </select>
            <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] bg-white">
              {years.map((y) => <option key={y} value={y}>{toBn(y)}</option>)}
            </select>
          </div>
        </div>
        {loading ? (
          <p className="mt-4 flex items-center gap-2 text-slate-500"><Loader2 className="animate-spin" size={18} /> লোড হচ্ছে…</p>
        ) : current ? (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <StatusBadge status={current.status} />
            <span className="text-[14.5px] text-slate-600">{MONTHS_BN[current.month - 1]} {toBn(current.year)}-এর রিপোর্ট</span>
            {current.status === "draft" || current.status === "needs_revision" ? (
              <button onClick={() => navigate(`/reports/${current.id}/edit`)} className="flex items-center gap-1.5 rounded-lg bg-pine-700 text-white px-4 py-2 text-[14px] font-semibold">
                <Pencil size={15} /> {current.status === "draft" ? "খসড়া সম্পাদনা করুন" : "সংশোধন করুন"}
              </button>
            ) : (
              <Link to={`/reports/${current.id}`} className="flex items-center gap-1.5 rounded-lg bg-pine-700 text-white px-4 py-2 text-[14px] font-semibold">
                <Eye size={15} /> রিপোর্ট দেখুন
              </Link>
            )}
            <Link to={`/print/report/${current.id}`} className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-[14px] font-semibold text-slate-700">
              <Printer size={15} /> প্রিন্ট
            </Link>
            <Link to={`/print/report/${current.id}?download=1`} className="flex items-center gap-1.5 rounded-lg bg-emerald-600 text-white px-4 py-2 text-[14px] font-semibold">
              <Download size={15} /> PDF ডাউনলোড
            </Link>
            {current.status === "needs_revision" && (
              <button onClick={() => loadComments(current.id)} className="text-[13.5px] font-semibold text-red-700 underline">অ্যাডমিনের মন্তব্য দেখুন</button>
            )}
          </div>
        ) : (
          <div className="mt-4">
            <p className="text-[14.5px] text-slate-600">{MONTHS_BN[month - 1]} {toBn(year)}-এর রিপোর্ট এখনো তৈরি হয়নি।</p>
            <button onClick={() => navigate(`/reports/new?year=${year}&month=${month}`)}
              className="mt-3 flex items-center gap-2 rounded-lg bg-pine-700 hover:bg-pine-800 text-white px-5 py-2.5 text-[15px] font-bold">
              <CalendarPlus size={17} /> নতুন রিপোর্ট তৈরি করুন
            </button>
          </div>
        )}
        {current && openComments[current.id] && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 space-y-2">
            <p className="font-bold text-red-800 text-[14px]">অ্যাডমিনের মন্তব্য</p>
            {openComments[current.id].reviews.filter((r) => r.comment).map((r) => (
              <p key={r.id} className="text-[13.5px] text-red-900">• {r.comment}</p>
            ))}
            {openComments[current.id].fields.filter((f) => !f.resolved).map((f) => (
              <p key={f.id} className="text-[13.5px] text-red-900">• {f.field_key}: {f.comment}</p>
            ))}
            {openComments[current.id].reviews.length === 0 && openComments[current.id].fields.length === 0 && (
              <p className="text-[13.5px] text-slate-600">কোনো মন্তব্য নেই।</p>
            )}
          </div>
        )}
      </div>

      {/* আগের রিপোর্টগুলো */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <h2 className="text-[18px] font-bold text-pine-900">আগের রিপোর্টগুলো</h2>
          <div className="flex gap-2">
            <select value={histMonth === "all" ? "all" : histMonth} onChange={(e) => setHistMonth(e.target.value === "all" ? "all" : Number(e.target.value))}
              className="rounded-lg border border-slate-300 px-3 py-2 text-[14px] bg-white">
              <option value="all">সব মাস</option>
              {MONTHS_BN.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
            </select>
            <select value={histYear === "all" ? "all" : histYear} onChange={(e) => setHistYear(e.target.value === "all" ? "all" : Number(e.target.value))}
              className="rounded-lg border border-slate-300 px-3 py-2 text-[14px] bg-white">
              <option value="all">সব বছর</option>
              {years.map((y) => <option key={y} value={y}>{toBn(y)}</option>)}
            </select>
          </div>
        </div>
        {reports.length === 0 && !loading && <p className="text-slate-500 text-[14.5px]">এখনো কোনো রিপোর্ট জমা দেওয়া হয়নি।</p>}
        {reports.length > 0 && !loading && reports.filter((r) => (histYear === "all" || r.year === histYear) && (histMonth === "all" || r.month === histMonth)).length === 0 && (
          <p className="text-slate-500 text-[14.5px]">এই সময়ের কোনো রিপোর্ট নেই।</p>
        )}
        <div className="space-y-2">
          {reports.filter((r) => (histYear === "all" || r.year === histYear) && (histMonth === "all" || r.month === histMonth)).map((r) => (
            <div key={r.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 px-3 py-2.5">
              <FileText size={18} className="text-pine-700" />
              <span className="font-semibold text-[14.5px]">{MONTHS_BN[r.month - 1]} {toBn(r.year)}</span>
              <StatusBadge status={r.status} />
              <span className="flex-1" />
              <Link to={`/reports/${r.id}`} className="text-[13.5px] font-semibold text-pine-700 hover:underline">দেখুন</Link>
              {(r.status === "draft" || r.status === "needs_revision") && (
                <Link to={`/reports/${r.id}/edit`} className="text-[13.5px] font-semibold text-amber-700 hover:underline">সম্পাদনা</Link>
              )}
              <Link to={`/print/report/${r.id}`} className="text-[13.5px] font-semibold text-slate-600 hover:underline">PDF</Link>
            </div>
          ))}
        </div>
      </div>

      <p className="text-[13px] text-slate-500">থানা: {thanaName(thana.code)} • জমা দেওয়া রিপোর্ট অ্যাডমিন অনুমোদন করলেই শুধু মহানগরীর রিপোর্টে যোগ হবে।</p>
    </div>
  );
}

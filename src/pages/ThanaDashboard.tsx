import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarPlus, Eye, FileText, KeyRound, Loader2, Pencil, Printer } from "lucide-react";
import { useAuth } from "../lib/auth";
import { changeThanaPassword, fetchFieldComments, fetchMyReports, fetchReviews, type FieldCommentRow, type ReportRow, type ReviewRow } from "../lib/api";
import { MONTHS_BN, toBn } from "../lib/bn";
import { StatusBadge } from "../components/Layout";
import { thanaName } from "../lib/thanas";

export default function ThanaDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [showPw, setShowPw] = useState(false);
  const [oldPw, setOldPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [newPw2, setNewPw2] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  const [openComments, setOpenComments] = useState<Record<string, { reviews: ReviewRow[]; fields: FieldCommentRow[] }>>({});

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
    const [reviews, fields] = await Promise.all([fetchReviews(reportId), fetchFieldComments(reportId)]);
    setOpenComments((o) => ({ ...o, [reportId]: { reviews, fields } }));
  }

  async function submitPw(e: React.FormEvent) {
    e.preventDefault();
    if (!thana) return;
    setPwMsg("");
    if (newPw.length < 6) { setPwMsg("নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।"); return; }
    if (newPw !== newPw2) { setPwMsg("নতুন পাসওয়ার্ড দুইবার একইভাবে লিখুন।"); return; }
    setPwBusy(true);
    const res = await changeThanaPassword(thana.token, oldPw, newPw);
    setPwBusy(false);
    if (!res.ok) { setPwMsg(res.error ?? "পাসওয়ার্ড বদলানো যায়নি।"); return; }
    setPwMsg("পাসওয়ার্ড সফলভাবে বদলানো হয়েছে।");
    setOldPw(""); setNewPw(""); setNewPw2("");
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-gradient-to-r from-pine-900 to-pine-700 text-white p-5">
        <h1 className="text-[22px] font-bold">{thana.name}</h1>
        <p className="text-emerald-100 text-[14px] mt-1">থানা কোড: {thana.code} • মাসিক রিপোর্ট জমা ও যাচাইয়ের অবস্থা এখানে দেখা যাবে।</p>
      </div>

      {thana.mustChangePassword && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
          <p className="font-bold text-amber-800">প্রথম লগইন: নিজের পাসওয়ার্ড বদলে নিন</p>
          <p className="text-[13.5px] text-amber-700 mt-1">অফিস থেকে দেওয়া অস্থায়ী পাসওয়ার্ড দিয়ে লগইন করেছেন। নিরাপত্তার জন্য এখনই নতুন পাসওয়ার্ড সেট করুন।</p>
          <button onClick={() => setShowPw(true)} className="mt-2 rounded-lg bg-amber-600 text-white px-4 py-2 text-[14px] font-semibold">পাসওয়ার্ড বদলান</button>
        </div>
      )}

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
              <Printer size={15} /> PDF / প্রিন্ট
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
        <h2 className="text-[18px] font-bold text-pine-900 mb-3">আগের রিপোর্টগুলো</h2>
        {reports.length === 0 && !loading && <p className="text-slate-500 text-[14.5px]">এখনো কোনো রিপোর্ট জমা দেওয়া হয়নি।</p>}
        <div className="space-y-2">
          {reports.map((r) => (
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

      {/* পাসওয়ার্ড বদল */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-bold text-pine-900 flex items-center gap-2"><KeyRound size={19} /> পাসওয়ার্ড বদলান</h2>
          {!showPw && <button onClick={() => setShowPw(true)} className="text-[14px] font-semibold text-pine-700 underline">বদলাতে চাই</button>}
        </div>
        {showPw && (
          <form onSubmit={submitPw} className="mt-3 grid gap-3 sm:grid-cols-3">
            <input type="password" value={oldPw} onChange={(e) => setOldPw(e.target.value)} required placeholder="বর্তমান পাসওয়ার্ড"
              className="rounded-lg border border-slate-300 px-3 py-2.5 text-[14.5px] focus:outline-none focus:ring-2 focus:ring-pine-600" />
            <input type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} required placeholder="নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)"
              className="rounded-lg border border-slate-300 px-3 py-2.5 text-[14.5px] focus:outline-none focus:ring-2 focus:ring-pine-600" />
            <input type="password" value={newPw2} onChange={(e) => setNewPw2(e.target.value)} required placeholder="নতুন পাসওয়ার্ড আবার লিখুন"
              className="rounded-lg border border-slate-300 px-3 py-2.5 text-[14.5px] focus:outline-none focus:ring-2 focus:ring-pine-600" />
            <div className="sm:col-span-3 flex items-center gap-3">
              <button disabled={pwBusy} className="rounded-lg bg-pine-700 text-white px-5 py-2.5 text-[14.5px] font-bold disabled:opacity-60">
                {pwBusy ? "বদলানো হচ্ছে…" : "পাসওয়ার্ড বদলান"}
              </button>
              {pwMsg && <span className="text-[13.5px] text-slate-700">{pwMsg}</span>}
            </div>
          </form>
        )}
      </div>

      <p className="text-[13px] text-slate-500">থানা: {thanaName(thana.code)} • জমা দেওয়া রিপোর্ট অ্যাডমিন অনুমোদন করলেই শুধু মহানগরীর রিপোর্টে যোগ হবে।</p>
    </div>
  );
}

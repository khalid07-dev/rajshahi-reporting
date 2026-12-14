import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Loader2, Search } from "lucide-react";
import { fetchReportsAdmin, type ReportRow } from "../lib/api";
import { MONTHS_BN, toBn } from "../lib/bn";
import { THANAS } from "../lib/thanas";
import { StatusBadge } from "../components/Layout";
import DeadlineBanner from "../components/DeadlineBanner";

const STATUS_ORDER = ["approved", "submitted", "under_review", "needs_revision", "draft"];

export default function AdminDashboard() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [statusFilter, setStatusFilter] = useState("");
  const [query, setQuery] = useState("");
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(true);
  // ব্যানারের হিসাব আগের মাসের (যে মাসের শেষ তারিখ চলছে), বেছে নেওয়া মাসের নয়
  const [bannerPending, setBannerPending] = useState<number | undefined>(undefined);

  useEffect(() => {
    const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    fetchReportsAdmin({ year: prev.getFullYear(), month: prev.getMonth() + 1 })
      .then((rows) => {
        const done = new Set(
          rows.filter((r) => r.status !== "draft" && r.status !== "needs_revision").map((r) => r.thana_code),
        );
        setBannerPending(THANAS.filter((t) => !done.has(t.code)).length);
      })
      .catch(() => setBannerPending(undefined));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchReportsAdmin({ year, month })
      .then(setReports)
      .catch(() => setReports([]))
      .finally(() => setLoading(false));
  }, [year, month]);

  const byThana = useMemo(() => {
    const m = new Map<string, ReportRow>();
    for (const r of reports) m.set(r.thana_code, r);
    return m;
  }, [reports]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { total: THANAS.length, submitted: 0, approved: 0, pending: 0, missing: 0 };
    for (const t of THANAS) {
      const r = byThana.get(t.code);
      if (!r) c.missing++;
      else if (r.status === "approved") c.approved++;
      else if (r.status === "submitted" || r.status === "under_review") c.pending++;
      else c.submitted++;
    }
    return c;
  }, [byThana]);

  const filtered = reports
    .filter((r) => (statusFilter ? r.status === statusFilter : true))
    .filter((r) => (query ? THANAS.find((t) => t.code === r.thana_code)?.name.includes(query) : true))
    .sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) || a.thana_code.localeCompare(b.thana_code));

  const years = Array.from({ length: 9 }, (_, i) => now.getFullYear() + 1 - i);

  return (
    <div className="space-y-5">
      {bannerPending !== undefined && <DeadlineBanner pendingCount={bannerPending} />}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[22px] font-bold text-pine-950">অ্যাডমিন ড্যাশবোর্ড</h1>
        <div className="flex gap-2">
          <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] bg-white">
            {MONTHS_BN.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
          </select>
          <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="rounded-lg border border-slate-300 px-3 py-2 text-[14.5px] bg-white">
            {years.map((y) => <option key={y} value={y}>{toBn(y)}</option>)}
          </select>
        </div>
      </div>

      {/* সারসংক্ষেপ */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: "মোট থানা", value: counts.total, cls: "bg-white" },
          { label: "অনুমোদিত", value: counts.approved, cls: "bg-emerald-50 border-emerald-200" },
          { label: "যাচাই বাকি", value: counts.pending, cls: "bg-amber-50 border-amber-200" },
          { label: "খসড়া/ফেরত", value: counts.submitted, cls: "bg-slate-50" },
          { label: "জমা দেয়নি", value: counts.missing, cls: "bg-red-50 border-red-200" },
        ].map((c) => (
          <div key={c.label} className={`rounded-xl border border-slate-200 ${c.cls} p-4 text-center shadow-sm`}>
            <p className="text-[26px] font-bold text-pine-950 leading-none">{toBn(c.value)}</p>
            <p className="mt-1 text-[13px] text-slate-600">{c.label}</p>
          </div>
        ))}
      </div>

      {/* ১৭ থানার স্ট্যাটাস বোর্ড */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-[17px] font-bold text-pine-900 mb-3">{MONTHS_BN[month - 1]} {toBn(year)} — থানাভিত্তিক অবস্থা</h2>
        {loading ? (
          <p className="flex items-center gap-2 text-slate-500"><Loader2 className="animate-spin" size={18} /> লোড হচ্ছে…</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {THANAS.map((t) => {
              const r = byThana.get(t.code);
              return (
                <div key={t.code} className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 ${!r ? "border-red-200 bg-red-50/50" : r.status === "approved" ? "border-emerald-200 bg-emerald-50/50" : "border-slate-200"}`}>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pine-800 text-white text-[13px] font-bold">{toBn(Number(t.code))}</span>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-[14px] font-semibold">{t.name}</p>
                    {r ? <StatusBadge status={r.status} /> : <span className="text-[12.5px] font-semibold text-red-700">এখনো জমা দেয়নি</span>}
                  </div>
                  {r && (
                    <Link to={`/reports/${r.id}`} className="flex items-center gap-1 text-[13px] font-semibold text-pine-700 hover:underline">
                      <Eye size={14} /> খুলুন
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* জমা হওয়া রিপোর্টের তালিকা */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3 justify-between mb-3">
          <h2 className="text-[17px] font-bold text-pine-900">জমা হওয়া রিপোর্ট</h2>
          <div className="flex gap-2">
            <div className="relative">
              <Search size={15} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="থানা খুঁজুন…"
                className="rounded-lg border border-slate-300 pl-8 pr-3 py-2 text-[14px] focus:outline-none focus:ring-2 focus:ring-pine-600" />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-[14px] bg-white">
              <option value="">সব স্ট্যাটাস</option>
              <option value="submitted">জমা হয়েছে</option>
              <option value="under_review">যাচাই চলছে</option>
              <option value="needs_revision">সংশোধন প্রয়োজন</option>
              <option value="approved">অনুমোদিত</option>
              <option value="draft">খসড়া</option>
            </select>
          </div>
        </div>
        {filtered.length === 0 && !loading && <p className="text-slate-500 text-[14.5px]">এই মাসে কোনো রিপোর্ট নেই।</p>}
        <div className="space-y-2">
          {filtered.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 px-3 py-2.5">
              <span className="font-semibold text-[14.5px]">{THANAS.find((t) => t.code === r.thana_code)?.name ?? r.thana_code}</span>
              <span className="text-[13.5px] text-slate-500">{MONTHS_BN[r.month - 1]} {toBn(r.year)}</span>
              <StatusBadge status={r.status} />
              <span className="flex-1" />
              <span className="text-[12.5px] text-slate-500">জমা: {r.submitted_at ? new Date(r.submitted_at).toLocaleDateString("bn-BD") : "—"}</span>
              <Link to={`/reports/${r.id}`} className="flex items-center gap-1 rounded-lg bg-pine-700 text-white px-3 py-1.5 text-[13px] font-semibold">
                <Eye size={14} /> যাচাই করুন
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

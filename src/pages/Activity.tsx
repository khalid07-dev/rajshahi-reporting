import { useEffect, useState } from "react";
import { History, Loader2 } from "lucide-react";
import { fetchActivityLog, type ActivityRow } from "../lib/api";
import { formatDateBn } from "../lib/bn";

const ACTION_BN: Record<string, string> = {
  report_submitted: "রিপোর্ট জমা",
  submitted: "রিপোর্ট জমা",
  resubmitted: "রিপোর্ট পুনরায় জমা",
  draft_saved: "খসড়া সংরক্ষণ",
  report_approved: "রিপোর্ট অনুমোদন",
  approved: "রিপোর্ট অনুমোদন",
  report_returned: "রিপোর্ট ফেরত",
  returned: "রিপোর্ট ফেরত",
  under_review: "যাচাই শুরু",
  thana_password_generated: "থানার পাসওয়ার্ড তৈরি",
  password_generated: "পাসওয়ার্ড তৈরি",
  thana_unlocked: "থানার লক খোলা",
  city_adjustment: "মহানগরী সংখ্যা সমন্বয়",
  city_adjusted: "মহানগরী সংখ্যা সমন্বয়",
  login: "লগইন",
  login_failed: "ব্যর্থ লগইন চেষ্টা",
  logout: "লগআউট",
  thana_added: "নতুন থানা যোগ",
  admin_added: "নতুন অ্যাডমিন যোগ",
  city_adjustment_removed: "মহানগরী সমন্বয় প্রত্যাহার",
};

function cleanDetail(detail: string | null): string {
  if (!detail) return "—";
  // ভেতরের ফিল্ড-কোড (যেমন k2b_reached_f) দেখানো হবে না
  const cleaned = detail
    .replace(/[a-z][a-z0-9]*(_[a-z0-9]+)+/g, "")
    .replace(/\s*[:;,]\s*(?=[,;]|$)/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/^[\s:;,.-]+|[\s:;,.-]+$/g, "")
    .trim();
  return cleaned || "—";
}

export default function Activity() {
  const [rows, setRows] = useState<ActivityRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivityLog(300)
      .then(setRows)
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-bold text-pine-950 flex items-center gap-2">
          <History className="text-pine-700" /> কার্যক্রমের ইতিহাস
        </h1>
        <p className="text-[14px] text-slate-500 mt-1">
          কে কখন রিপোর্ট জমা, অনুমোদন, ফেরত বা অন্য গুরুত্বপূর্ণ কাজ করেছেন — সব এক জায়গায়।
        </p>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
        {loading ? (
          <p className="p-5 text-slate-500 flex items-center gap-2"><Loader2 className="animate-spin" size={16} /> লোড হচ্ছে…</p>
        ) : rows.length === 0 ? (
          <p className="p-5 text-slate-500">এখনো কোনো কার্যক্রম রেকর্ড হয়নি।</p>
        ) : (
          <table className="w-full text-[14.5px]">
            <thead>
              <tr className="bg-slate-50 text-left text-slate-500">
                <th className="px-5 py-2.5 font-semibold">সময়</th>
                <th className="px-5 py-2.5 font-semibold">কাজ</th>
                <th className="px-5 py-2.5 font-semibold">বিবরণ</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-slate-100">
                  <td className="px-5 py-3 whitespace-nowrap text-slate-500">{formatDateBn(r.created_at)}</td>
                  <td className="px-5 py-3">
                    <span className="rounded-full bg-pine-50 border border-pine-200 px-2.5 py-0.5 text-[12.5px] font-semibold text-pine-800">
                      {ACTION_BN[r.action] ?? "অন্যান্য কার্যক্রম"}
                    </span>
                  </td>
                  <td className="px-5 py-3">{cleanDetail(r.detail)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

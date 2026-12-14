import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { BarChart3, Bell, ClipboardList, FileText, History, Home, LogOut, PieChart, ShieldCheck, Trophy, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { fetchNotifications, markNotificationsRead, type NotificationRow } from "../lib/api";
import { formatDateBn, toBn } from "../lib/bn";
import { isAdmin, isSuperAdmin, useAuth } from "../lib/auth";

import { STATUS_BN, STATUS_STYLE } from "../lib/bn";

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[12.5px] font-semibold ${STATUS_STYLE[status] ?? "bg-slate-100 text-slate-700 border-slate-300"}`}>
      {STATUS_BN[status] ?? status}
    </span>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const admin = isAdmin(user);
  const superAdmin = isSuperAdmin(user);

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  const navCls = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 rounded-lg px-3 py-2 text-[14.5px] font-medium transition-colors ${
      isActive ? "bg-white text-pine-900 shadow-sm" : "text-emerald-100 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-gradient-to-r from-pine-950 via-pine-900 to-pine-800 text-white border-b-4 border-gold-500 no-print">
        <div className="mx-auto max-w-7xl px-5 sm:px-10 lg:px-14">
          <div className="flex items-center justify-between gap-3 py-3">
            <Link to="/" className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-500 text-pine-950">
                <ShieldCheck size={22} />
              </span>
              <span>
                <span className="block text-[17px] leading-tight font-bold">রাজশাহী মহানগরী রিপোর্টিং সিস্টেম</span>
                <span className="block text-[12px] text-emerald-200">থানাভিত্তিক মাসিক রিপোর্ট • মহানগরী সমষ্টিগত রিপোর্ট</span>
              </span>
            </Link>
            {user && (
              <div className="flex items-center gap-2">
                <span className="hidden sm:block rounded-full bg-white/10 px-3 py-1 text-[13px]">
                  {user.kind === "thana" ? `${user.name} (${user.code})` : `${user.email} • ${user.roles.includes("super_admin") ? "সুপার অ্যাডমিন" : "অ্যাডমিন"}`}
                </span>
                <NotificationBell />
                <button onClick={handleLogout} className="flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-2 text-[13.5px] font-medium">
                  <LogOut size={15} /> লগআউট
                </button>
              </div>
            )}
          </div>
          {user && (
            <nav className="flex flex-wrap gap-1 pb-3">
              <NavLink to="/" className={navCls}><Home size={16} /> ড্যাশবোর্ড</NavLink>
              {user.kind === "thana" && (
                <>
                  <NavLink to="/reports/new" className={navCls}><FileText size={16} /> নতুন রিপোর্ট</NavLink>
                  <NavLink to="/city" end className={navCls}><BarChart3 size={16} /> মহানগরী রিপোর্ট</NavLink>
                </>
              )}
              {admin && (
                <>
                  <NavLink to="/city" end className={navCls}><BarChart3 size={16} /> মহানগরী রিপোর্ট</NavLink>
                  <NavLink to="/city/half-yearly" className={navCls}><BarChart3 size={16} /> ষান্মাসিক</NavLink>
                  <NavLink to="/city/annual" className={navCls}><BarChart3 size={16} /> বার্ষিক</NavLink>
                  <NavLink to="/plan" className={navCls}><ClipboardList size={16} /> পরিকল্পনা</NavLink>
                  <NavLink to="/statistics" className={navCls}><PieChart size={16} /> পরিসংখ্যান</NavLink>
                  <NavLink to="/ranking" className={navCls}><Trophy size={16} /> র‍্যাংকিং</NavLink>
                  <NavLink to="/thanas" className={navCls}><Users size={16} /> থানা ব্যবস্থাপনা</NavLink>
                  <NavLink to="/activity" className={navCls}><History size={16} /> কার্যক্রম</NavLink>
                  {superAdmin && (
                    <NavLink to="/settings" className={navCls}><ShieldCheck size={16} /> সেটিংস</NavLink>
                  )}
                </>
              )}
            </nav>
          )}
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-6 sm:px-10 lg:px-14">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-[13px] text-slate-500 no-print">
        রাজশাহী মহানগরী রিপোর্টিং সিস্টেম — গোপনীয় তথ্য; শুধুমাত্র অনুমোদিত ব্যবহারকারীদের জন্য।
      </footer>
    </div>
  );
}

function NotificationBell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<NotificationRow[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const token = user?.kind === "thana" ? user.token : undefined;

  async function load() {
    setItems(await fetchNotifications(token));
  }
  useEffect(() => {
    load();
    const t = setInterval(load, 60000);
    return () => clearInterval(t);
  }, [token]); // eslint-disable-line

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const unread = items.filter((i) => !i.is_read).length;

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (next && unread > 0) {
      await markNotificationsRead(token);
      setItems((prev) => prev.map((i) => ({ ...i, is_read: true })));
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button onClick={toggle} className="relative flex items-center rounded-lg bg-white/10 hover:bg-white/20 px-3 py-2" title="নোটিফিকেশন">
        <Bell size={16} />
        {unread > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">
            {toBn(unread)}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[340px] max-w-[88vw] rounded-2xl border border-slate-200 bg-white text-slate-800 shadow-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 font-bold text-pine-950">নোটিফিকেশন</div>
          <div className="max-h-[380px] overflow-y-auto">
            {items.length === 0 ? (
              <p className="px-4 py-5 text-[14px] text-slate-500">কোনো নোটিফিকেশন নেই।</p>
            ) : items.map((n) => (
              <button key={n.id}
                onClick={() => { setOpen(false); if (n.report_id) navigate(`/reports/${n.report_id}`); }}
                className="block w-full text-left px-4 py-3 border-b border-slate-50 hover:bg-pine-50">
                <span className="block text-[14.5px] font-semibold text-pine-950">{n.title}</span>
                {n.body && <span className="block text-[13.5px] text-slate-600 mt-0.5">{n.body}</span>}
                <span className="block text-[12px] text-slate-400 mt-1">{formatDateBn(n.created_at)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

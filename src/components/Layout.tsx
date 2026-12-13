import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { BarChart3, FileText, Home, LogOut, ShieldCheck, Users } from "lucide-react";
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
        <div className="mx-auto max-w-7xl px-4">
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
                  <NavLink to="/city" className={navCls}><BarChart3 size={16} /> মহানগরী রিপোর্ট</NavLink>
                </>
              )}
              {admin && (
                <>
                  <NavLink to="/city" className={navCls}><BarChart3 size={16} /> মহানগরী রিপোর্ট</NavLink>
                  <NavLink to="/city/half-yearly" className={navCls}><BarChart3 size={16} /> ষান্মাসিক</NavLink>
                  <NavLink to="/city/annual" className={navCls}><BarChart3 size={16} /> বার্ষিক</NavLink>
                  <NavLink to="/thanas" className={navCls}><Users size={16} /> থানা ব্যবস্থাপনা</NavLink>
                  {superAdmin && (
                    <NavLink to="/users" className={navCls}><ShieldCheck size={16} /> ব্যবহারকারী</NavLink>
                  )}
                </>
              )}
            </nav>
          )}
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-[13px] text-slate-500 no-print">
        রাজশাহী মহানগরী রিপোর্টিং সিস্টেম — গোপনীয় তথ্য; শুধুমাত্র অনুমোদিত ব্যবহারকারীদের জন্য।
      </footer>
    </div>
  );
}

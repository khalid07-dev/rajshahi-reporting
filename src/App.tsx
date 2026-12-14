import { Navigate, Route, Routes } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { AuthProvider, isAdmin, isSuperAdmin, useAuth } from "./lib/auth";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import ThanaDashboard from "./pages/ThanaDashboard";
import ReportWizard from "./pages/ReportWizard";
import ReportView from "./pages/ReportView";
import AdminDashboard from "./pages/AdminDashboard";
import CityReport from "./pages/CityReport";
import ThanaManage from "./pages/ThanaManage";
import UserManage from "./pages/UserManage";
import PrintReport from "./pages/PrintReport";
import Plan from "./pages/Plan";
import Statistics from "./pages/Statistics";
import Activity from "./pages/Activity";
import Ranking from "./pages/Ranking";
import { useEffect, useState, type ReactNode } from "react";
import { loadThanaList } from "./lib/api";

function Loading() {
  return <p className="flex items-center gap-2 text-slate-500"><Loader2 className="animate-spin" size={18} /> লোড হচ্ছে…</p>;
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!isAdmin(user)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function RequireSuperAdmin({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!isSuperAdmin(user)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function RequireThana({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (user?.kind !== "thana") return <Navigate to="/" replace />;
  return <>{children}</>;
}

function Home() {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.kind === "thana") return <ThanaDashboard />;
  return <AdminDashboard />;
}

export default function App() {
  // ডেটাবেজের হালনাগাদ থানা তালিকা লোড হলে পুরো অ্যাপ আবার রেন্ডার হয়,
  // যাতে নতুন থানা লগইন ড্রপডাউনসহ সব জায়গায় দেখা যায়।
  const [, setThanaTick] = useState(0);
  useEffect(() => {
    loadThanaList().then(() => setThanaTick((t) => t + 1));
  }, []);
  return (
    <AuthProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/reports/new" element={<RequireThana><ReportWizard /></RequireThana>} />
          <Route path="/reports/:id/edit" element={<RequireThana><ReportWizard /></RequireThana>} />
          <Route path="/reports/:id" element={<RequireAuth><ReportView /></RequireAuth>} />
          <Route path="/admin" element={<RequireAdmin><Navigate to="/" replace /></RequireAdmin>} />
          <Route path="/city" element={<RequireAuth><CityReport kind="monthly" /></RequireAuth>} />
          <Route path="/city/half-yearly" element={<RequireAuth><CityReport kind="half_yearly" /></RequireAuth>} />
          <Route path="/city/annual" element={<RequireAuth><CityReport kind="annual" /></RequireAuth>} />
          <Route path="/thanas" element={<RequireAdmin><ThanaManage /></RequireAdmin>} />
          <Route path="/plan" element={<RequireAdmin><Plan /></RequireAdmin>} />
          <Route path="/statistics" element={<RequireAdmin><Statistics /></RequireAdmin>} />
          <Route path="/activity" element={<RequireAdmin><Activity /></RequireAdmin>} />
          <Route path="/ranking" element={<RequireAdmin><Ranking /></RequireAdmin>} />
          <Route path="/settings" element={<RequireSuperAdmin><UserManage /></RequireSuperAdmin>} />
          <Route path="/users" element={<Navigate to="/settings" replace />} />
          <Route path="/print/report/:id" element={<RequireAuth><PrintReport /></RequireAuth>} />
          <Route path="/print/city/:year/:from/:to" element={<RequireAdmin><PrintReport /></RequireAdmin>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}

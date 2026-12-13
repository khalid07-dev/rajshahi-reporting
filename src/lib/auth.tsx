// অথেনটিকেশন: দুই ধরনের লগইন।
//  - অ্যাডমিন/সুপার অ্যাডমিন: Supabase Auth (ইমেইল+পাসওয়ার্ড) + user_roles।
//  - থানা: কোড+পাসওয়ার্ড, SECURITY DEFINER RPC (verify_thana_login) দিয়ে যাচাই,
//    ২৪ ঘণ্টার টোকেন localStorage-এ থাকে। কোনো পাবলিক রেজিস্ট্রেশন নেই।
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { isConfigured, supabase } from "./supabase";
import { thanaName } from "./thanas";

export type Role = "super_admin" | "admin";

export interface AdminUser {
  kind: "admin";
  id: string;
  email: string;
  roles: Role[];
}

export interface ThanaUser {
  kind: "thana";
  code: string;
  name: string;
  mustChangePassword: boolean;
  token: string;
}

export type SessionUser = AdminUser | ThanaUser | null;

interface AuthCtx {
  user: SessionUser;
  loading: boolean;
  loginAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginThana: (code: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshThana: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

const THANA_TOKEN_KEY = "rr_thana_token";
const THANA_CODE_KEY = "rr_thana_code";

export function generateTempPassword(): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  const arr = new Uint32Array(8);
  crypto.getRandomValues(arr);
  return Array.from(arr, (n) => chars[n % chars.length]).join("");
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser>(null);
  const [loading, setLoading] = useState(true);

  async function loadAdminSession() {
    if (!supabase) return false;
    const { data } = await supabase.auth.getSession();
    const session = data.session;
    if (!session?.user) return false;
    const { data: rolesData } = await supabase.rpc("my_roles");
    const roles = ((rolesData ?? []) as { role: string }[]).map((r) => r.role).filter((r) => r === "super_admin" || r === "admin") as Role[];
    if (roles.length === 0) {
      await supabase.auth.signOut();
      return false;
    }
    setUser({ kind: "admin", id: session.user.id, email: session.user.email ?? "", roles });
    return true;
  }

  async function loadThanaSession() {
    if (!supabase) return false;
    const token = localStorage.getItem(THANA_TOKEN_KEY);
    const code = localStorage.getItem(THANA_CODE_KEY);
    if (!token || !code) return false;
    const { data, error } = await supabase.rpc("validate_thana_session", { p_token: token });
    if (error || !data || (data as { valid: boolean }[])[0]?.valid !== true) {
      localStorage.removeItem(THANA_TOKEN_KEY);
      localStorage.removeItem(THANA_CODE_KEY);
      return false;
    }
    const row = (data as { valid: boolean; must_change_password: boolean }[])[0];
    setUser({ kind: "thana", code, name: thanaName(code), mustChangePassword: row.must_change_password, token });
    return true;
  }

  useEffect(() => {
    (async () => {
      if (!isConfigured) { setLoading(false); return; }
      const okAdmin = await loadAdminSession();
      if (!okAdmin) await loadThanaSession();
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loginAdmin(email: string, password: string): Promise<{ ok: boolean; error?: string }> {
    if (!supabase) return { ok: false, error: "Supabase সংযোগ সেটআপ হয়নি।" };
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { ok: false, error: "ইমেইল বা পাসওয়ার্ড ভুল।" };
    const ok = await loadAdminSession();
    if (!ok) return { ok: false, error: "এই অ্যাকাউন্টে অ্যাডমিন রোল নেই।" };
    return { ok: true };
  }

  async function loginThana(code: string, password: string): Promise<{ ok: boolean; error?: string }> {
    if (!supabase) return { ok: false, error: "Supabase সংযোগ সেটআপ হয়নি।" };
    const { data, error } = await supabase.rpc("verify_thana_login", { p_code: code, p_password: password });
    if (error) return { ok: false, error: "লগইন করা যায়নি, পরে আবার চেষ্টা করুন।" };
    const row = (data as { ok: boolean; token: string | null; must_change_password: boolean; message: string }[])[0];
    if (!row?.ok || !row.token) {
      await supabase.rpc("log_activity", { p_actor_type: "thana", p_actor_id: code, p_action: "login_failed", p_report_id: null, p_detail: "ভুল পাসওয়ার্ড" }).then(() => undefined, () => undefined);
      return { ok: false, error: row?.message || "থানা কোড বা পাসওয়ার্ড ভুল।" };
    }
    localStorage.setItem(THANA_TOKEN_KEY, row.token);
    localStorage.setItem(THANA_CODE_KEY, code);
    setUser({ kind: "thana", code, name: thanaName(code), mustChangePassword: row.must_change_password, token: row.token });
    return { ok: true };
  }

  async function refreshThana() {
    await loadThanaSession();
  }

  async function logout() {
    if (user?.kind === "admin" && supabase) await supabase.auth.signOut();
    localStorage.removeItem(THANA_TOKEN_KEY);
    localStorage.removeItem(THANA_CODE_KEY);
    setUser(null);
  }

  return <Ctx.Provider value={{ user, loading, loginAdmin, loginThana, logout, refreshThana }}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export function isSuperAdmin(u: SessionUser): boolean {
  return u?.kind === "admin" && u.roles.includes("super_admin");
}

export function isAdmin(u: SessionUser): boolean {
  return u?.kind === "admin";
}

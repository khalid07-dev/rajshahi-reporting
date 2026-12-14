// ডেটা স্তর: Supabase টেবিল ও RPC-এর সাথে যোগাযোগ।
// অ্যাডমিন সরাসরি টেবিল পড়ে (RLS: authenticated + রোল); থানা সব কাজ
// SECURITY DEFINER RPC দিয়ে করে (টোকেন দিয়ে যাচাই), যাতে এক থানা অন্য
// থানার রিপোর্ট কখনো দেখতে না পারে।
import { createEphemeralClient, supabase } from "./supabase";
import { setThanas } from "./thanas";
import type { FieldValue, ReportValues } from "./values";
import { valuesFromRows, valuesToRows } from "./values";

export type ReportStatus = "draft" | "submitted" | "under_review" | "needs_revision" | "approved";

export interface ReportRow {
  id: string;
  thana_code: string;
  year: number;
  month: number;
  period_type: string;
  status: ReportStatus;
  period_label: string | null;
  amir_name: string | null;
  population: number | null;
  target_annual: number | null;
  target_half_yearly: number | null;
  amir_comment: string | null;
  signature_name: string | null;
  signature_date: string | null;
  submitted_at: string | null;
  reviewed_at: string | null;
  reviewed_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReportMeta {
  period_label: string | null;
  year: number;
  amir_name: string | null;
  population: number | null;
  target_annual: number | null;
  target_half_yearly: number | null;
  amir_comment: string | null;
  signature_name: string | null;
  signature_date: string | null;
}

export interface ReviewRow {
  id: string;
  report_id: string;
  reviewer_id: string | null;
  reviewer_role: string | null;
  action: string;
  comment: string | null;
  created_at: string;
}

export interface FieldCommentRow {
  id: string;
  report_id: string;
  field_key: string;
  reviewer_id: string | null;
  comment: string;
  resolved: boolean;
  created_at: string;
}

export interface ThanaRow {
  code: string;
  name: string;
  amir_name: string | null;
  population: number | null;
  target_annual: number | null;
  target_half_yearly: number | null;
  is_active: boolean;
}

export interface PasswordAuditRow {
  id: string;
  thana_code: string | null;
  generated_by: string | null;
  generated_at: string;
  scope: string;
}

export interface ActivityRow {
  id: string;
  actor_type: string;
  actor_id: string | null;
  action: string;
  report_id: string | null;
  detail: string | null;
  created_at: string;
}

export interface CityAggregate {
  values: ReportValues;
  included: { thana_code: string; year: number; month: number }[];
}

function mustSupabase() {
  if (!supabase) throw new Error("Supabase সংযোগ সেটআপ হয়নি।");
  return supabase;
}

// --- থানা মাস্টার ডেটা ---
export async function fetchThanas(): Promise<ThanaRow[]> {
  const sb = mustSupabase();
  const { data, error } = await sb.from("thanas").select("*").order("code");
  if (error) throw error;
  return (data ?? []) as ThanaRow[];
}

export async function updateThana(code: string, patch: Partial<ThanaRow>): Promise<void> {
  const sb = mustSupabase();
  const { error } = await sb.from("thanas").update(patch).eq("code", code);
  if (error) throw error;
}

// --- রিপোর্ট তালিকা ---
export interface ReportFilters { year?: number; month?: number; thana_code?: string; status?: string; }

export async function fetchReportsAdmin(f: ReportFilters): Promise<ReportRow[]> {
  const sb = mustSupabase();
  let q = sb.from("reports").select("*").order("year", { ascending: false }).order("month", { ascending: false }).order("thana_code");
  if (f.year) q = q.eq("year", f.year);
  if (f.month) q = q.eq("month", f.month);
  if (f.thana_code) q = q.eq("thana_code", f.thana_code);
  if (f.status) q = q.eq("status", f.status);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as ReportRow[];
}

export async function fetchMyReports(token: string): Promise<ReportRow[]> {
  const sb = mustSupabase();
  const { data, error } = await sb.rpc("my_thana_reports", { p_token: token });
  if (error) throw error;
  return (data ?? []) as ReportRow[];
}

export async function fetchReportAdmin(id: string): Promise<ReportRow | null> {
  const sb = mustSupabase();
  const { data, error } = await sb.from("reports").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as ReportRow | null;
}

export async function fetchReportValuesAdmin(reportId: string): Promise<ReportValues> {
  const sb = mustSupabase();
  const { data, error } = await sb.from("report_values").select("*").eq("report_id", reportId).range(0, 4999);
  if (error) throw error;
  return valuesFromRows((data ?? []) as never);
}

// --- থানা: নিজের রিপোর্ট পড়া/সেভ/জমা (RPC) ---
export async function fetchMyReport(token: string, reportId: string): Promise<{ report: ReportRow; values: ReportValues } | null> {
  const sb = mustSupabase();
  const { data, error } = await sb.rpc("get_thana_report", { p_token: token, p_report_id: reportId });
  if (error) throw error;
  const row = (data as { report: ReportRow; values: unknown }[])[0];
  if (!row) return null;
  const raw = (row.values ?? []) as { field_key: string; value_text: string | null; value_num: number | null; value_pair_m: number | null; value_pair_f: number | null }[];
  return { report: row.report, values: valuesFromRows(raw) };
}

export async function saveThanaReport(
  token: string,
  reportId: string | null,
  year: number,
  month: number,
  meta: ReportMeta,
  values: ReportValues,
): Promise<string> {
  const sb = mustSupabase();
  const { data, error } = await sb.rpc("save_thana_report", {
    p_token: token,
    p_report_id: reportId,
    p_year: year,
    p_month: month,
    p_meta: meta,
    p_values: valuesToRows(values),
  });
  if (error) throw error;
  const row = (data as { report_id: string }[])[0];
  if (!row?.report_id) throw new Error("সংরক্ষণ করা যায়নি।");
  return row.report_id;
}

export async function submitThanaReport(token: string, reportId: string): Promise<void> {
  const sb = mustSupabase();
  const { error } = await sb.rpc("thana_submit_report", { p_token: token, p_report_id: reportId });
  if (error) throw error;
}

// --- অ্যাডমিন: যাচাই/অনুমোদন/ফেরত ---
export async function adminReview(
  reportId: string,
  action: "under_review" | "approved" | "returned",
  comment: string,
  fieldComments: { field_key: string; comment: string }[],
  reviewerId: string,
): Promise<void> {
  const sb = mustSupabase();
  const status: ReportStatus = action === "approved" ? "approved" : action === "returned" ? "needs_revision" : "under_review";
  const { error: e1 } = await sb.from("report_reviews").insert({
    report_id: reportId, reviewer_id: reviewerId, reviewer_role: "admin", action, comment: comment || null,
  });
  if (e1) throw e1;
  if (fieldComments.length > 0) {
    const { error: e2 } = await sb.from("field_comments").insert(
      fieldComments.map((fc) => ({ report_id: reportId, field_key: fc.field_key, reviewer_id: reviewerId, comment: fc.comment, resolved: false })),
    );
    if (e2) throw e2;
  }
  const { error: e3 } = await sb.from("reports").update({ status, reviewed_at: new Date().toISOString(), reviewed_by: reviewerId }).eq("id", reportId);
  if (e3) throw e3;
}

// থানা নিজের রিপোর্টের মন্তব্য টোকেন-RPC দিয়ে পড়ে (টেবিলে সরাসরি অ্যাক্সেস নেই)
export async function fetchMyFeedback(token: string, reportId: string): Promise<{ reviews: ReviewRow[]; fields: FieldCommentRow[] }> {
  const sb = mustSupabase();
  const { data, error } = await sb.rpc("get_my_report_feedback", { p_token: token, p_report_id: reportId });
  if (error) throw error;
  const row = (data as { reviews: ReviewRow[]; comments: FieldCommentRow[] }[])[0];
  return { reviews: row?.reviews ?? [], fields: row?.comments ?? [] };
}

export async function fetchReviews(reportId: string, thanaToken?: string): Promise<ReviewRow[]> {
  if (thanaToken) return (await fetchMyFeedback(thanaToken, reportId)).reviews;
  const sb = mustSupabase();
  const { data, error } = await sb.from("report_reviews").select("*").eq("report_id", reportId).order("created_at", { ascending: false }).range(0, 999);
  if (error) throw error;
  return (data ?? []) as ReviewRow[];
}

export async function fetchFieldComments(reportId: string, thanaToken?: string): Promise<FieldCommentRow[]> {
  if (thanaToken) return (await fetchMyFeedback(thanaToken, reportId)).fields;
  const sb = mustSupabase();
  const { data, error } = await sb.from("field_comments").select("*").eq("report_id", reportId).order("created_at", { ascending: false }).range(0, 4999);
  if (error) throw error;
  return (data ?? []) as FieldCommentRow[];
}

export async function resolveFieldComment(id: string): Promise<void> {
  const sb = mustSupabase();
  const { error } = await sb.from("field_comments").update({ resolved: true }).eq("id", id);
  if (error) throw error;
}

// --- সমষ্টিগত রিপোর্ট (শুধু অনুমোদিত) ---
export async function fetchCityAggregate(year: number, monthFrom: number, monthTo: number): Promise<CityAggregate> {
  const sb = mustSupabase();
  const { data, error } = await sb.rpc("city_report_range", { p_year: year, p_month_from: monthFrom, p_month_to: monthTo });
  if (error) throw error;
  const row = (data as { values: unknown; included: unknown }[])[0];
  const raw = (row?.values ?? []) as { field_key: string; value_text: string | null; value_num: number | null; value_pair_m: number | null; value_pair_f: number | null }[];
  return {
    values: valuesFromRows(raw),
    included: (row?.included ?? []) as CityAggregate["included"],
  };
}

// --- মহানগরী সমন্বয় (অ্যাডমিনের এডিট; থানার ডেটা বদলায় না) ---
export interface CityAdjustment {
  field_key: string;
  value_text: string | null;
  value_num: number | null;
  value_pair_m: number | null;
  value_pair_f: number | null;
  reason: string;
  created_by: string | null;
  created_at: string;
}

export async function fetchCityAdjustments(kind: string, year: number, from: number, to: number): Promise<CityAdjustment[]> {
  const sb = mustSupabase();
  const { data, error } = await sb.rpc("get_city_adjustments", { p_kind: kind, p_year: year, p_from: from, p_to: to });
  if (error) throw error;
  return (data ?? []) as CityAdjustment[];
}

export async function saveCityAdjustment(kind: string, year: number, from: number, to: number, fieldKey: string, v: FieldValue, reason: string): Promise<void> {
  const sb = mustSupabase();
  const { error } = await sb.rpc("save_city_adjustment", {
    p_kind: kind, p_year: year, p_from: from, p_to: to, p_field_key: fieldKey,
    p_value_text: v.text ?? null, p_value_num: v.num ?? null,
    p_value_pair_m: v.m ?? null, p_value_pair_f: v.f ?? null, p_reason: reason,
  });
  if (error) throw error;
}

export async function deleteCityAdjustment(kind: string, year: number, from: number, to: number, fieldKey: string): Promise<void> {
  const sb = mustSupabase();
  const { error } = await sb.rpc("delete_city_adjustment", { p_kind: kind, p_year: year, p_from: from, p_to: to, p_field_key: fieldKey });
  if (error) throw error;
}

// থানা: মহানগরী রিপোর্টে নিজের থানার অন্তর্ভুক্ত মাসগুলো (অন্য থানার তথ্য নয়)
export async function fetchThanaCityInclusion(token: string, year: number, from: number, to: number): Promise<number[]> {
  const sb = mustSupabase();
  const { data, error } = await sb.rpc("thana_city_inclusion", { p_token: token, p_year: year, p_from: from, p_to: to });
  if (error) throw error;
  return ((data ?? []) as { month: number }[]).map((r) => r.month);
}

// --- পাসওয়ার্ড জেনারেট (শুধু সুপার অ্যাডমিন) ---
export async function generateThanaPassword(code: string | null, plain: string): Promise<void> {
  const sb = mustSupabase();
  const { error } = await sb.rpc("admin_generate_thana_password", { p_code: code, p_plain: plain });
  if (error) throw error;
}

export interface ThanaAccountRow {
  thana_code: string;
  locked: boolean;
  failed_attempts: number;
  must_change_password: boolean;
  updated_at: string;
}

export async function fetchThanaAccounts(): Promise<ThanaAccountRow[]> {
  const sb = mustSupabase();
  const { data, error } = await sb.rpc("admin_list_thana_accounts");
  if (error) throw error;
  return (data ?? []) as ThanaAccountRow[];
}

export async function unlockThana(code: string): Promise<void> {
  const sb = mustSupabase();
  const { error } = await sb.rpc("admin_unlock_thana", { p_code: code });
  if (error) throw error;
}

export async function fetchPasswordAudit(): Promise<PasswordAuditRow[]> {
  const sb = mustSupabase();
  const { data, error } = await sb.from("password_audit").select("*").order("generated_at", { ascending: false }).limit(100);
  if (error) throw error;
  return (data ?? []) as PasswordAuditRow[];
}

export async function fetchActivityLog(limit = 100): Promise<ActivityRow[]> {
  const sb = mustSupabase();
  const { data, error } = await sb.from("activity_log").select("*").order("created_at", { ascending: false }).limit(limit);
  if (error) throw error;
  return (data ?? []) as ActivityRow[];
}

// --- অ্যাডমিন রোল ব্যবস্থাপনা (সুপার অ্যাডমিন) ---
export async function listAdminRoles(): Promise<{ user_id: string; email: string; role: string }[]> {
  const sb = mustSupabase();
  const { data, error } = await sb.rpc("admin_list_roles");
  if (error) throw error;
  return (data ?? []) as { user_id: string; email: string; role: string }[];
}

export async function setAdminRole(email: string, role: "super_admin" | "admin"): Promise<{ ok: boolean; error?: string }> {
  const sb = mustSupabase();
  const { data, error } = await sb.rpc("admin_set_role", { p_email: email.trim(), p_role: role });
  if (error) return { ok: false, error: "রোল দেওয়া যায়নি।" };
  const row = (data as { ok: boolean; message: string }[])[0];
  return { ok: row?.ok ?? false, error: row?.ok ? undefined : row?.message };
}

export async function removeAdminRole(email: string): Promise<void> {
  const sb = mustSupabase();
  const { error } = await sb.rpc("admin_remove_role", { p_email: email.trim() });
  if (error) throw error;
}

// --- নতুন অ্যাডমিন/সুপার অ্যাডমিন যোগ (সেটিংস) ---
// সুপার অ্যাডমিন ইমেইল + পাসওয়ার্ড (কমপক্ষে ১০ অক্ষর) দিয়ে অ্যাকাউন্ট তৈরি করেন;
// ঐ ইমেইলে যাচাই কোড যায়, কোড বসালেই অ্যাডমিন যোগ সম্পন্ন হয়।
export type AddAdminResult =
  | { state: "code_sent"; email: string }
  | { state: "done"; email: string }
  | { state: "error"; error: string };

export async function createAdminAccount(
  email: string,
  password: string,
  role: "super_admin" | "admin",
): Promise<AddAdminResult> {
  const cleanEmail = email.trim().toLowerCase();
  if (password.length < 10) {
    return { state: "error", error: "পাসওয়ার্ড কমপক্ষে ১০ অক্ষরের হতে হবে।" };
  }
  const client = createEphemeralClient();
  if (!client) return { state: "error", error: "Supabase সংযোগ নেই।" };

  const { data, error } = await client.auth.signUp({ email: cleanEmail, password });
  const alreadyRegistered =
    (error && /already|registered|exists/i.test(error.message)) ||
    (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0);

  if (error && !alreadyRegistered) {
    if (/password/i.test(error.message)) {
      return { state: "error", error: "পাসওয়ার্ড গ্রহণ হয়নি — কমপক্ষে ১০ অক্ষরের শক্ত পাসওয়ার্ড দিন।" };
    }
    if (/rate|limit/i.test(error.message)) {
      return { state: "error", error: "ইমেইল পাঠানোর সীমা শেষ — কিছুক্ষণ পর আবার চেষ্টা করুন।" };
    }
    return { state: "error", error: "অ্যাকাউন্ট তৈরি করা যায়নি। ইমেইলটি ঠিক আছে কিনা দেখুন।" };
  }

  // অ্যাকাউন্ট তৈরি হয়েছে (বা আগেই ছিল) — এখন রোল বসানো হয়।
  // কোড যাচাই না হওয়া পর্যন্ত ঐ অ্যাকাউন্টে লগইন করা যাবে না।
  const roleRes = await setAdminRole(cleanEmail, role);
  if (!roleRes.ok) {
    return { state: "error", error: roleRes.error ?? "রোল দেওয়া যায়নি।" };
  }

  if (data?.session) {
    // ইমেইল যাচাই বন্ধ থাকলে অ্যাকাউন্ট সরাসরি সক্রিয় হয়ে যায়।
    await client.auth.signOut();
    return { state: "done", email: cleanEmail };
  }
  if (alreadyRegistered) {
    // আগের অ্যাকাউন্ট থাকলে নতুন যাচাই কোড পাঠানো হয়।
    await client.auth.resend({ type: "signup", email: cleanEmail });
  }
  return { state: "code_sent", email: cleanEmail };
}

export async function verifyAdminCode(email: string, code: string): Promise<{ ok: boolean; error?: string }> {
  const client = createEphemeralClient();
  if (!client) return { ok: false, error: "Supabase সংযোগ নেই।" };
  const { error } = await client.auth.verifyOtp({
    email: email.trim().toLowerCase(),
    token: code.trim(),
    type: "signup",
  });
  if (error) {
    if (/expired/i.test(error.message)) return { ok: false, error: "কোডের মেয়াদ শেষ — নতুন কোড পাঠান।" };
    return { ok: false, error: "কোড মেলেনি — ইমেইলের কোডটি ঠিকমতো বসান।" };
  }
  await client.auth.signOut();
  return { ok: true };
}

export async function resendAdminCode(email: string): Promise<{ ok: boolean; error?: string }> {
  const client = createEphemeralClient();
  if (!client) return { ok: false, error: "Supabase সংযোগ নেই।" };
  const { error } = await client.auth.resend({ type: "signup", email: email.trim().toLowerCase() });
  if (error) {
    if (/rate|limit/i.test(error.message)) return { ok: false, error: "কিছুক্ষণ পর আবার কোড পাঠান।" };
    return { ok: false, error: "কোড পাঠানো যায়নি।" };
  }
  return { ok: true };
}

// --- থানা তালিকা হালনাগাদ + নতুন থানা যোগ (সেটিংস) ---
export async function loadThanaList(): Promise<void> {
  if (!supabase) return;
  try {
    const { data, error } = await supabase.rpc("list_thanas");
    if (!error && Array.isArray(data) && data.length) {
      setThanas(data as { code: string; name: string }[]);
    }
  } catch {
    // তালিকা না এলে স্থির তালিকাই থাকে
  }
}

export interface AddThanaInput {
  name: string;
  amirName?: string;
  population?: number | null;
  targetAnnual?: number | null;
  targetHalfYearly?: number | null;
  password?: string;
}

export async function addThana(
  input: AddThanaInput,
): Promise<{ ok: boolean; code?: string; password?: string | null; error?: string }> {
  const sb = mustSupabase();
  const { data, error } = await sb.rpc("admin_add_thana", {
    p_name: input.name.trim(),
    p_amir_name: input.amirName?.trim() || null,
    p_population: input.population ?? null,
    p_target_annual: input.targetAnnual ?? null,
    p_target_half_yearly: input.targetHalfYearly ?? null,
    p_password: input.password?.trim() || null,
  });
  if (error) return { ok: false, error: "থানা যোগ করা যায়নি।" };
  const row = (data as { ok: boolean; code: string | null; password: string | null; message: string }[])[0];
  if (!row?.ok) return { ok: false, error: row?.message || "থানা যোগ করা যায়নি।" };
  await loadThanaList();
  return { ok: true, code: row.code ?? undefined, password: row.password };
}

// --- নোটিফিকেশন ---
export interface NotificationRow {
  id: string;
  title: string;
  body: string | null;
  report_id: string | null;
  is_read: boolean;
  created_at: string;
}

export async function fetchNotifications(thanaToken?: string): Promise<NotificationRow[]> {
  const sb = mustSupabase();
  const { data, error } = await sb.rpc("get_notifications", { p_token: thanaToken ?? null });
  if (error) return [];
  return (data ?? []) as NotificationRow[];
}

export async function markNotificationsRead(thanaToken?: string): Promise<void> {
  const sb = mustSupabase();
  await sb.rpc("mark_notifications_read", { p_token: thanaToken ?? null });
}

// --- জমার শেষ তারিখ ---
export async function fetchDeadlineDay(): Promise<number> {
  const sb = mustSupabase();
  const { data, error } = await sb.rpc("get_deadline_day");
  if (error || typeof data !== "number") return 10;
  return data;
}

export async function setDeadlineDay(day: number): Promise<void> {
  const sb = mustSupabase();
  const { error } = await sb.from("app_settings")
    .upsert({ key: "deadline_day", value: day, updated_at: new Date().toISOString() });
  if (error) throw error;
}

// --- পরিকল্পনা ---
export interface PlanRow {
  id: string;
  period_kind: "monthly" | "half_yearly" | "annual";
  year: number;
  month_from: number;
  month_to: number;
  indicator_key: string;
  indicator_label: string;
  target_value: number;
  note: string | null;
}

export async function fetchPlans(
  kind: PlanRow["period_kind"], year: number, monthFrom: number,
): Promise<PlanRow[]> {
  const sb = mustSupabase();
  const { data, error } = await sb.from("plans").select("*")
    .eq("period_kind", kind).eq("year", year).eq("month_from", monthFrom)
    .order("indicator_label");
  if (error) throw error;
  return (data ?? []) as PlanRow[];
}

export async function savePlan(plan: Omit<PlanRow, "id">): Promise<void> {
  const sb = mustSupabase();
  const { error } = await sb.from("plans").upsert(
    { ...plan, updated_at: new Date().toISOString() },
    { onConflict: "period_kind,year,month_from,indicator_key" },
  );
  if (error) throw error;
}

export async function deletePlan(id: string): Promise<void> {
  const sb = mustSupabase();
  const { error } = await sb.from("plans").delete().eq("id", id);
  if (error) throw error;
}

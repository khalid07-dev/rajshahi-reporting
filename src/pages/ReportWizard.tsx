import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AlertTriangle, ChevronLeft, ChevronRight, Loader2, Save, Send } from "lucide-react";
import { useAuth } from "../lib/auth";
import { fetchFieldComments, fetchMyReport, fetchMyReports, saveThanaReport, submitThanaReport, type FieldCommentRow, type ReportMeta, type ReportRow } from "../lib/api";
import { HEADER_META_FIELDS, STEPS, TOTAL_DAWAT_KEY } from "../lib/fields";
import { filledCount, stepFilledCount, totalDawatCheck, validateValues, withAutos, type FieldValue, type ReportValues } from "../lib/values";
import { MONTHS_BN, parseNum, toBn } from "../lib/bn";
import ReportTable from "../components/ReportTable";

function MetaNumberInput({ value, onChange }: { value: number | null; onChange: (n: number | null) => void }) {
  const [text, setText] = useState<string | null>(null);
  const shown = text ?? (value === null || value === undefined ? "" : toBn(value));
  return (
    <input type="text" inputMode="numeric" value={shown} placeholder="০"
      onChange={(e) => { setText(e.target.value); onChange(parseNum(e.target.value)); }}
      onBlur={() => setText(null)}
      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-[15px] focus:outline-none focus:ring-2 focus:ring-pine-600 bg-white" />
  );
}

export default function ReportWizard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const [search, setSearch] = useSearchParams();
  const thana = user?.kind === "thana" ? user : null;

  const [report, setReport] = useState<ReportRow | null>(null);
  const [meta, setMeta] = useState<ReportMeta>({
    period_label: "", year: new Date().getFullYear(), amir_name: "", population: null,
    target_annual: null, target_half_yearly: null, amir_comment: "", signature_name: "", signature_date: null,
  });
  const [values, setValues] = useState<ReportValues>({});
  const [comments, setComments] = useState<FieldCommentRow[]>([]);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const dirtyRef = useRef(false);
  const stateRef = useRef({ report, meta, values });
  stateRef.current = { report, meta, values };

  const year = Number(search.get("year") ?? new Date().getFullYear());
  const month = Number(search.get("month") ?? new Date().getMonth() + 1);

  useEffect(() => {
    if (!thana) return;
    setLoading(true);
    if (id) {
      fetchMyReport(thana.token, id)
        .then((res) => {
          if (!res) { setNotice("রিপোর্ট পাওয়া যায়নি।"); return; }
          if (res.report.status !== "draft" && res.report.status !== "needs_revision") {
            navigate(`/reports/${id}`);
            return;
          }
          setReport(res.report);
          setMeta({
            period_label: res.report.period_label, year: res.report.year, amir_name: res.report.amir_name,
            population: res.report.population, target_annual: res.report.target_annual,
            target_half_yearly: res.report.target_half_yearly, amir_comment: res.report.amir_comment,
            signature_name: res.report.signature_name, signature_date: res.report.signature_date,
          });
          setValues(res.values);
          return fetchFieldComments(id, thana.token).then(setComments).catch(() => undefined);
        })
        .catch(() => setNotice("রিপোর্ট লোড করা যায়নি।"))
        .finally(() => setLoading(false));
    } else {
      // নতুন রিপোর্ট: আগের রিপোর্ট থেকে স্থির তথ্য (আমীর, জনসংখ্যা, টার্গেট, স্বাক্ষর) অটো-ভরা
      setMeta((m) => ({ ...m, year, period_label: MONTHS_BN[month - 1] }));
      fetchMyReports(thana.token)
        .then((reports) => {
          const prev = [...reports]
            .filter((r) => r.year < year || (r.year === year && r.month < month))
            .sort((a, b) => b.year - a.year || b.month - a.month)[0]
            ?? [...reports].sort((a, b) => b.year - a.year || b.month - a.month)[0];
          if (prev) {
            setMeta((m) => ({
              ...m,
              amir_name: m.amir_name || prev.amir_name || "",
              population: m.population ?? prev.population,
              target_annual: m.target_annual ?? prev.target_annual,
              target_half_yearly: m.target_half_yearly ?? prev.target_half_yearly,
              signature_name: m.signature_name || prev.signature_name || "",
            }));
            setNotice("আগের রিপোর্ট থেকে আমীরের নাম, জনসংখ্যা ও টার্গেট অটো-ভরা হয়েছে — বদলে থাকলে ঠিক করে নিন।");
          }
        })
        .catch(() => undefined)
        .finally(() => setLoading(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, thana?.code]);

  const saveDraft = useCallback(async (silent = false): Promise<string | null> => {
    if (!thana) return null;
    const { report: r, meta: m, values: v } = stateRef.current;
    if (!silent) setSaving(true);
    try {
      const rid = await saveThanaReport(thana.token, r?.id ?? null, m.year, month, m, v);
      setReport((prev) => (prev ? { ...prev, id: rid } : ({ id: rid, thana_code: thana.code, year: m.year, month, period_type: "monthly", status: "draft" } as ReportRow)));
      setLastSaved(new Date().toLocaleTimeString("bn-BD"));
      dirtyRef.current = false;
      return rid;
    } catch {
      if (!silent) setNotice("খসড়া সংরক্ষণ করা যায়নি — আবার চেষ্টা করুন।");
      return null;
    } finally {
      if (!silent) setSaving(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thana?.code, month]);

  // অটো-সেভ: ৩০ সেকেন্ড পরপর (বদল থাকলে)
  useEffect(() => {
    const t = setInterval(() => {
      if (dirtyRef.current) saveDraft(true);
    }, 30000);
    return () => clearInterval(t);
  }, [saveDraft]);

  // পেজ ছাড়ার আগে বদল থাকলে সেভ
  useEffect(() => {
    const h = () => { if (dirtyRef.current) saveDraft(true); };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [saveDraft]);

  if (!thana) return <p>লগইন প্রয়োজন।</p>;
  if (loading) return <p className="flex items-center gap-2 text-slate-500"><Loader2 className="animate-spin" size={18} /> লোড হচ্ছে…</p>;

  const stepDef = STEPS[step - 1];
  const valsWithAuto = withAutos(values);
  const progress = filledCount(values);
  const dawatCheck = totalDawatCheck(values);
  const unresolvedComments = comments.filter((c) => !c.resolved);

  async function changePeriod(newYear: number, newMonth: number) {
    if (!thana || id) return;
    if (newYear === year && newMonth === month) return;
    // বদল থাকলে আগের মাসের খসড়া আগে সেভ করে নিন
    if (dirtyRef.current) await saveDraft(true);
    // ওই মাসের রিপোর্ট আগেই থাকলে সেটার সম্পাদনায় যান (খালি ফরমে পুরনো ডেটা হারাবে না)
    try {
      const list = await fetchMyReports(thana.token);
      const existing = list.find((r) => r.year === newYear && r.month === newMonth);
      if (existing) { navigate(`/reports/${existing.id}/edit`); return; }
    } catch { /* তালিকা না পেলে নতুন ফরমেই এগোন */ }
    setReport(null);
    setValues({});
    setComments([]);
    setErrors({});
    setNotice("");
    setLastSaved(null);
    setStep(1);
    dirtyRef.current = false;
    setMeta((m) => ({ ...m, year: newYear, period_label: MONTHS_BN[newMonth - 1] }));
    setSearch({ year: String(newYear), month: String(newMonth) });
    window.scrollTo({ top: 0 });
  }

  function updateValue(key: string, v: FieldValue) {
    setValues((prev) => ({ ...prev, [key]: v }));
    dirtyRef.current = true;
    setErrors((e) => { const n = { ...e }; delete n[key]; return n; });
  }

  function updateMeta<K extends keyof ReportMeta>(key: K, value: ReportMeta[K]) {
    setMeta((prev) => ({ ...prev, [key]: value }));
    dirtyRef.current = true;
  }

  async function goStep(n: number) {
    if (n > step) await saveDraft(true);
    setStep(n);
    window.scrollTo({ top: 0 });
  }

  async function handleSubmit() {
    if (!thana) return;
    const filledCount = Object.values(values).filter((v) => v && (v.num != null || v.m != null || v.f != null || (v.text != null && v.text.trim() !== ""))).length;
    if (filledCount === 0) {
      setNotice("একটাও ঘর পূরণ হয়নি — খালি রিপোর্ট জমা দেওয়া যাবে না।");
      window.scrollTo({ top: 0 });
      return;
    }
    if (!window.confirm("রিপোর্ট জমা দিলে অ্যাডমিন ফেরত না পাঠানো পর্যন্ত আর সম্পাদনা করা যাবে না। জমা দেবেন?")) return;
    const issues = validateValues(values);
    if (issues.length > 0) {
      const map: Record<string, string> = {};
      for (const i of issues) map[i.key] = i.message;
      setErrors(map);
      setStep(issues[0].step);
      setNotice(`জমা দেওয়া যায়নি — ${toBn(issues.length)}টি ঘরে ভুল আছে, লাল দাগ দেখে ঠিক করুন।`);
      window.scrollTo({ top: 0 });
      return;
    }
    setSubmitting(true);
    try {
      const rid = await saveDraft(true);
      if (!rid) { setNotice("সংরক্ষণ করা যায়নি।"); return; }
      await submitThanaReport(thana.token, rid);
      navigate(`/reports/${rid}`);
    } catch {
      setNotice("জমা দেওয়া যায়নি — আবার চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-[21px] font-bold text-pine-950">
            {report ? "রিপোর্ট সম্পাদনা" : "নতুন রিপোর্ট"} — {MONTHS_BN[(report?.month ?? month) - 1]} {toBn(meta.year)}
          </h1>
          <p className="text-[13.5px] text-slate-500">{thana.name} • খসড়া প্রতি ৩০ সেকেন্ডে অটো-সেভ হয়</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => saveDraft()} disabled={saving}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-[14px] font-semibold disabled:opacity-60">
            <Save size={15} /> {saving ? "সংরক্ষণ হচ্ছে…" : "খসড়া সংরক্ষণ"}
          </button>
          {lastSaved && <span className="self-center text-[12.5px] text-slate-500">সর্বশেষ সেভ: {lastSaved}</span>}
        </div>
      </div>

      {notice && (
        <p className="rounded-lg bg-amber-50 border border-amber-300 px-3 py-2 text-[14px] text-amber-800 flex items-start gap-2">
          <AlertTriangle size={17} className="mt-0.5 shrink-0" /> {notice}
        </p>
      )}

      {unresolvedComments.length > 0 && (
        <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3">
          <p className="font-bold text-red-800 text-[14.5px]">অ্যাডমিনের সংশোধনী মন্তব্য ({toBn(unresolvedComments.length)}টি)</p>
          <ul className="mt-1 space-y-1 text-[13.5px] text-red-900">
            {unresolvedComments.map((c) => <li key={c.id}>• <b>{c.field_key}</b>: {c.comment}</li>)}
          </ul>
        </div>
      )}

      {/* অগ্রগতি */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex justify-between text-[13px] font-semibold text-slate-600 mb-1.5">
          <span>অগ্রগতি</span>
          <span>{toBn(progress.filled)} / {toBn(progress.total)} ঘর পূরণ হয়েছে</span>
        </div>
        <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
          <div className="h-full bg-pine-700 transition-all" style={{ width: `${Math.round((progress.filled / Math.max(1, progress.total)) * 100)}%` }} />
        </div>
        <div className="mt-3 grid grid-cols-4 sm:grid-cols-8 gap-1.5">
          {STEPS.map((s) => {
            const fc = stepFilledCount(s.n, values);
            const done = fc.total > 0 && fc.filled === fc.total;
            return (
              <button key={s.n} onClick={() => goStep(s.n)}
                className={`rounded-lg border px-1 py-2 text-center transition-colors ${
                  s.n === step ? "border-pine-700 bg-pine-700 text-white" : done ? "border-pine-300 bg-pine-50 text-pine-800" : "border-slate-200 bg-white text-slate-600 hover:border-pine-400"
                }`}>
                <span className="block text-[15px] font-bold leading-none">{toBn(s.n)}</span>
                <span className="mt-1 block text-[10.5px] leading-tight">{s.title}</span>
                <span className="block text-[10px] opacity-80">{toBn(fc.filled)}/{toBn(fc.total)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ধাপ ১: হেডার মেটা */}
      {step === 1 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-[16px] font-bold text-pine-900 mb-1">রিপোর্টের তথ্য</h2>
          <p className="text-[13px] text-slate-500 mb-3">বিসমিল্লাহির রাহমানির রাহিম • জেলা/মহানগরী সংগঠনের {toBn(meta.year)} সালের রিপোর্ট • জেলা/মহানগরী: রাজশাহী মহানগরী</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {HEADER_META_FIELDS.map((f) => (
              <div key={f.key}>
                <label className="mb-1 block text-[13.5px] font-semibold text-slate-700">{f.label}</label>
                {f.type === "month" ? (
                  <select
                    value={MONTHS_BN.includes(meta.period_label ?? "") ? (meta.period_label ?? "") : MONTHS_BN[(report?.month ?? month) - 1]}
                    disabled={!!id}
                    onChange={(e) => {
                      const m = MONTHS_BN.indexOf(e.target.value) + 1;
                      if (!id && m !== month) { changePeriod(year, m); return; }
                      updateMeta("period_label", e.target.value as never);
                    }}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-[15px] bg-white focus:outline-none focus:ring-2 focus:ring-pine-600">
                    {MONTHS_BN.map((m) => <option key={m} value={m}>{m}</option>)}
                    {meta.period_label && !MONTHS_BN.includes(meta.period_label) && (
                      <option value={meta.period_label}>{meta.period_label}</option>
                    )}
                  </select>
                ) : f.type === "number" ? (
                  <MetaNumberInput value={(meta as unknown as Record<string, number | null>)[f.key] ?? null}
                    onChange={(n) => updateMeta(f.key as keyof ReportMeta, n as never)} />
                ) : (
                  <input type="text" value={(meta as unknown as Record<string, string | null>)[f.key] ?? ""} placeholder={f.placeholder}
                    onChange={(e) => updateMeta(f.key as keyof ReportMeta, e.target.value as never)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-[15px] focus:outline-none focus:ring-2 focus:ring-pine-600 bg-white" />
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-lg border border-pine-200 bg-pine-50 p-3">
            <label className="mb-1 block text-[13.5px] font-semibold text-pine-900">জনসাধারণের মাঝে সর্বমোট দাওয়াত প্রদান সংখ্যা</label>
            <div className="flex flex-wrap items-center gap-3">
              <div className="w-48">
                <MetaNumberInput value={values[TOTAL_DAWAT_KEY]?.num ?? null}
                  onChange={(n) => updateValue(TOTAL_DAWAT_KEY, { num: n })} />
              </div>
              {dawatCheck.expected !== null && (
                <span className={`text-[13.5px] font-semibold ${dawatCheck.match ? "text-emerald-700" : "text-amber-700"}`}>
                  {dawatCheck.match
                    ? "✓ নিচের ১–৪ নং টেবিলের যোগফলের সাথে মিলেছে।"
                    : `সতর্কতা: নিচের টেবিলগুলোর যোগফল ${toBn(dawatCheck.expected)} — লেখা সংখ্যার সাথে মিলছে না।`}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ধাপের সেকশন/টেবিল */}
      {stepDef.sections.map((sec) => (
        <div key={sec.id}>
          <h2 className="text-[17px] font-bold text-pine-900 mb-3 mt-2">{sec.title}</h2>
          {sec.tables.map((t, ti) => (
            <ReportTable key={ti} table={t} values={valsWithAuto} onChange={updateValue} errors={errors} comments={comments} />
          ))}
        </div>
      ))}

      {/* ধাপ ৮: মন্তব্য ও স্বাক্ষর */}
      {step === 8 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
          <h2 className="text-[16px] font-bold text-pine-900">জেলা/মহানগরী আমীরের মন্তব্য ও স্বাক্ষর</h2>
          <div>
            <label className="mb-1 block text-[13.5px] font-semibold text-slate-700">আমীরের মন্তব্য</label>
            <textarea value={meta.amir_comment ?? ""} rows={4}
              onChange={(e) => updateMeta("amir_comment", e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-[15px] focus:outline-none focus:ring-2 focus:ring-pine-600 bg-white" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[13.5px] font-semibold text-slate-700">স্বাক্ষর (নাম)</label>
              <input type="text" value={meta.signature_name ?? ""}
                onChange={(e) => updateMeta("signature_name", e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-[15px] focus:outline-none focus:ring-2 focus:ring-pine-600 bg-white" />
            </div>
            <div>
              <label className="mb-1 block text-[13.5px] font-semibold text-slate-700">তারিখ</label>
              <input type="date" value={meta.signature_date ?? ""}
                onChange={(e) => updateMeta("signature_date", e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-[15px] focus:outline-none focus:ring-2 focus:ring-pine-600 bg-white" />
            </div>
          </div>
        </div>
      )}

      {/* নেভিগেশন */}
      <div className="flex items-center justify-between gap-2 pb-6">
        <button onClick={() => goStep(step - 1)} disabled={step === 1}
          className="flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-[14.5px] font-semibold disabled:opacity-40">
          <ChevronLeft size={16} /> আগের ধাপ
        </button>
        {step < 8 ? (
          <button onClick={() => goStep(step + 1)}
            className="flex items-center gap-1 rounded-lg bg-pine-700 hover:bg-pine-800 text-white px-5 py-2.5 text-[14.5px] font-bold">
            পরের ধাপ <ChevronRight size={16} />
          </button>
        ) : (
          <button onClick={handleSubmit} disabled={submitting}
            className="flex items-center gap-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white px-6 py-2.5 text-[15px] font-bold disabled:opacity-60">
            {submitting ? <Loader2 size={17} className="animate-spin" /> : <Send size={16} />}
            {report?.status === "needs_revision" ? "সংশোধন করে আবার জমা দিন" : "জমা দিন"}
          </button>
        )}
      </div>
    </div>
  );
}

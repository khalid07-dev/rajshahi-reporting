// পূর্ণ রিপোর্টের ডকুমেন্ট ভিউ — মূল ডক্সের মতো সাজানো টেবিলসহ।
// ভিউ পেজ, মহানগরী ভিউ ও প্রিন্ট — তিন জায়গাতেই একই কম্পোনেন্ট।
import { STEPS, TOTAL_DAWAT_KEY } from "../lib/fields";
import type { CellDef } from "../lib/fields";
import type { FieldValue, ReportValues } from "../lib/values";
import { cellTotal, withAutos } from "../lib/values";
import { formatDateBn, reportTitleBn, toBn } from "../lib/bn";
import ReportTable from "./ReportTable";
import type { FieldCommentRow } from "../lib/api";

export interface ReportDocumentProps {
  periodType: string;
  periodText: string;
  year: number;
  orgName: string;
  amirName: string | null;
  population: number | null;
  targetAnnual: number | null;
  targetHalfYearly: number | null;
  values: ReportValues;
  amirComment?: string | null;
  signatureName?: string | null;
  signatureDate?: string | null;
  /** শুধু এই ধাপগুলো দেখাবে (প্রিন্টে ৮ পেজে ভাগ করতে)। */
  steps?: number[];
  compact?: boolean;
  comments?: FieldCommentRow[];
  showHeader?: boolean;
  /** এডিট মোড: ঘর বদলালে ডাকা হয় (মহানগরী সমন্বয়ে ব্যবহার হয়)। */
  onChange?: (key: string, value: FieldValue) => void;
  /** এডিট মোডে কোন ঘর সম্পাদনাযোগ্য। */
  editableCell?: (cell: CellDef) => boolean;
  /** সমন্বয় করা ঘরগুলো চিহ্নিত করে। */
  highlightKeys?: Set<string>;
}

export default function ReportDocument({
  periodType, periodText, year, orgName, amirName, population, targetAnnual, targetHalfYearly,
  values, amirComment, signatureName, signatureDate, steps, compact, comments, showHeader = true,
  onChange, editableCell, highlightKeys,
}: ReportDocumentProps) {
  const vals = withAutos(values);
  const totalDawat = cellTotal(vals[TOTAL_DAWAT_KEY]);
  const stepsToRender = STEPS.filter((s) => !steps || steps.includes(s.n));

  return (
    <div className={compact ? "" : "space-y-6"}>
      {showHeader && (
        <div className={compact ? "print-h" : "text-center border-b-2 border-pine-900 pb-3"}>
          <p className={compact ? "bismillah" : "text-[15px]"}>বিসমিল্লাহির রাহমানির রাহিম</p>
          <h1 className={compact ? "" : "text-[22px] font-bold text-pine-950"}>জেলা/মহানগরী সংগঠনের</h1>
          <h2 className={compact ? "" : "text-[17px] font-semibold text-pine-800"}>
            মাসিক/ত্রৈমাসিক/ষান্মাসিক/নয় মাসিক/{reportTitleBn(periodType)}
          </h2>
          {!compact && (
            <div className="mt-2 flex flex-wrap justify-between gap-2 text-left text-[15px]">
              <span><b>মাস:</b> {periodText}</span>
              <span><b>সন:</b> {toBn(year)}</span>
              <span><b>জেলা/মহানগরী:</b> {orgName}</span>
              <span><b>আমীরের নাম:</b> {amirName || "—"}</span>
            </div>
          )}
          {compact && (
            <div className="print-meta">
              <span>মাস: {periodText}</span>
              <span>সন: {toBn(year)}</span>
              <span>জেলা/মহানগরী: {orgName}</span>
              <span>আমীরের নাম: {amirName || "—"}</span>
            </div>
          )}
        </div>
      )}

      {stepsToRender.some((s) => s.n === 1) && (
        <div id="sec-k" className={`scroll-mt-24 ${compact ? "" : "rounded-lg border border-slate-200 bg-white p-4 shadow-sm"}`}>
          <h3 className={compact ? "print-sec" : "text-[17px] font-bold text-pine-900 mb-2"}>ক) দাওয়াত ও তাবলীগ</h3>
          <p className={compact ? "print-note" : "text-[14.5px] leading-7"}>
            জনসাধারণের মাঝে সর্বমোট দাওয়াত প্রদান সংখ্যা: <b>{totalDawat !== null ? toBn(totalDawat) : "—"}</b>
            {"  "}• মোট জনসংখ্যা: <b>{population ? toBn(population) : "—"}</b>
            {"  "}• টার্গেট: বার্ষিক <b>{targetAnnual ? toBn(targetAnnual) : "—"}</b>, ষান্মাসিক <b>{targetHalfYearly ? toBn(targetHalfYearly) : "—"}</b>
          </p>
        </div>
      )}

      {stepsToRender.map((step) => (
        <div key={step.n}>
          {step.sections.map((sec) => (
            <div key={sec.id} id={sec.id === "k" ? undefined : `sec-${sec.id}`} className={`scroll-mt-24 ${compact ? "" : "mb-6"}`}>
              {!compact && sec.id !== "k" && <h3 className="text-[17px] font-bold text-pine-900 mb-3 mt-6 first:mt-0">{sec.title}</h3>}
              {compact && step.n !== 1 && sec.id === step.sections[0].id && (
                <div className="print-sec">{sec.title}</div>
              )}
              {compact && sec.id !== step.sections[0].id && <div className="print-sec">{sec.title}</div>}
              {sec.tables.map((t, ti) => (
                <div key={ti} id={`tbl-${sec.id}-${ti}`} className="scroll-mt-24">
                  <ReportTable table={t} values={vals} compact={compact} comments={comments} onChange={onChange} editableCell={editableCell} highlightKeys={highlightKeys} />
                </div>
              ))}
            </div>
          ))}
        </div>
      ))}

      {(!steps || steps.includes(8)) && (
        <div id="sec-amir-comment" className={`scroll-mt-24 ${compact ? "" : "rounded-lg border border-slate-200 bg-white p-4 shadow-sm"}`}>
          <h3 className={compact ? "print-sec" : "text-[17px] font-bold text-pine-900 mb-2"}>জেলা/মহানগরী আমীরের মন্তব্য</h3>
          <p className={compact ? "print-comment" : "text-[15px] leading-8 whitespace-pre-wrap min-h-[80px]"}>
            {amirComment && amirComment.trim() !== "" ? amirComment : "—"}
          </p>
          <div className={compact ? "print-sig" : "mt-6 text-right text-[15px]"}>
            <p>({signatureName || "—"})</p>
            <p className="text-slate-600">স্বাক্ষর ও তারিখ: {formatDateBn(signatureDate)}</p>
          </div>
        </div>
      )}
    </div>
  );
}

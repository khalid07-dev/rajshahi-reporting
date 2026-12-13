// রিপোর্টের ঘরের মান (value) নিয়ে কাজ: অটো মোট হিসাব, ভ্যালিডেশন, সমষ্টিগত যোগফল।
import { ALL_CELLS, AUTO_CELLS, CELL_MAP, TOTAL_DAWAT_KEY, TOTAL_DAWAT_PARTS, type CellDef } from "./fields";import { parseNum, sumSlashValues } from "./bn";

export interface FieldValue {
  num?: number | null;
  m?: number | null;
  f?: number | null;
  text?: string | null;
}

export type ReportValues = Record<string, FieldValue>;

export function emptyValue(): FieldValue {
  return { num: null, m: null, f: null, text: null };
}

export function isEmptyValue(v: FieldValue | undefined): boolean {
  if (!v) return true;
  return (v.num === null || v.num === undefined) && (v.m === null || v.m === undefined) && (v.f === null || v.f === undefined) && (v.text === null || v.text === undefined || v.text.trim() === "");
}

/** একটি ঘরের সংখ্যা-মান (number/decimal/pair-এর মোট)। */
export function cellTotal(v: FieldValue | undefined): number | null {
  if (!v) return null;
  if (v.num !== null && v.num !== undefined) return v.num;
  const m = v.m ?? 0;
  const f = v.f ?? 0;
  if (v.m === null && v.f === null) return null;
  return m + f;
}

/** অটো ঘরের মান হিসাব করে (মোট = পুরুষ+মহিলা; autoText = স্ল্যাশ-অংশের যোগফল)। */
export function computeAuto(cell: CellDef, values: ReportValues): FieldValue | null {
  if (cell.type === "auto") {
    let sum = 0;
    let any = false;
    for (const k of cell.autoOf ?? []) {
      const t = cellTotal(values[k]);
      if (t !== null) { sum += t; any = true; }
    }
    return any ? { num: sum } : null;
  }
  if (cell.type === "autoText") {
    const texts = (cell.autoOf ?? []).map((k) => values[k]?.text ?? null);
    const s = sumSlashValues(texts);
    return s === null ? null : { text: s };
  }
  return null;
}

/** সব অটো ঘর পূরণ করে একটি নতুন values অবজেক্ট দেয় (মূল অবজেক্ট বদলায় না)। */
export function withAutos(values: ReportValues): ReportValues {
  const out: ReportValues = { ...values };
  for (const c of AUTO_CELLS) {
    const v = computeAuto(c, out);
    if (v) out[c.key] = v;
    else delete out[c.key];
  }
  return out;
}

/** ক-সারসংক্ষেপের সর্বমোট দাওয়াতের অটো-চেক: লেখা মান বনাম নিচের টেবিলগুলোর যোগফল। */
export function totalDawatCheck(values: ReportValues): { expected: number | null; entered: number | null; match: boolean } {
  const withAuto = withAutos(values);
  let expected = 0;
  let any = false;
  for (const k of TOTAL_DAWAT_PARTS) {
    const t = cellTotal(withAuto[k]);
    if (t !== null) { expected += t; any = true; }
  }
  const entered = withAuto[TOTAL_DAWAT_KEY]?.num ?? null;
  return { expected: any ? expected : null, entered, match: entered === null || !any || entered === expected };
}

// ---------------------------------------------------------------------------
// ভ্যালিডেশন (জমা দেওয়ার আগে)
// ---------------------------------------------------------------------------
export interface ValidationIssue { key: string; step: number; message: string; }

export function validateValues(values: ReportValues): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  for (const c of ALL_CELLS) {
    if (c.type === "auto" || c.type === "autoText") continue;
    const v = values[c.key];
    if (!v || isEmptyValue(v)) continue;
    if (c.type === "number" || c.type === "decimal") {
      if (v.num !== null && v.num !== undefined && v.num < 0) {
        issues.push({ key: c.key, step: c.step, message: "ঋণাত্মক সংখ্যা দেওয়া যাবে না।" });
      }
      if (c.type === "number" && v.num !== null && v.num !== undefined && !Number.isInteger(v.num)) {
        issues.push({ key: c.key, step: c.step, message: "পূর্ণসংখ্যা হতে হবে।" });
      }
    }
    if (c.type === "pair") {
      for (const part of [v.m, v.f]) {
        if (part !== null && part !== undefined && (part < 0 || !Number.isInteger(part))) {
          issues.push({ key: c.key, step: c.step, message: "জোড়া ঘরে পূর্ণসংখ্যা (≥ ০) দিতে হবে।" });
          break;
        }
      }
    }
  }
  return issues;
}

/** কতটি ইনপুট ঘর পূরণ হয়েছে (অগ্রগতি বারের জন্য)। */
export function filledCount(values: ReportValues): { filled: number; total: number } {
  let filled = 0;
  for (const c of ALL_CELLS) {
    if (c.type === "auto" || c.type === "autoText") continue;
    if (!isEmptyValue(values[c.key])) filled++;
  }
  return { filled, total: ALL_CELLS.filter((c) => c.type !== "auto" && c.type !== "autoText").length };
}

export function stepFilledCount(step: number, values: ReportValues): { filled: number; total: number } {
  const cells = ALL_CELLS.filter((c) => c.step === step && c.type !== "auto" && c.type !== "autoText");
  let filled = 0;
  for (const c of cells) if (!isEmptyValue(values[c.key])) filled++;
  return { filled, total: cells.length };
}

// ---------------------------------------------------------------------------
// সমষ্টিগত হিসাব (শুধু অনুমোদিত রিপোর্টের values থেকে)
// ---------------------------------------------------------------------------
function sumTextValues(texts: (string | null | undefined)[]): string | null {
  // সংখ্যা বা "ক/খ/গ" আকারের মান অংশ-অনুযায়ী যোগ হয়; পার্স না হলে ফাঁকা।
  const usable = texts.filter((t) => t !== null && t !== undefined && String(t).trim() !== "");
  if (usable.length === 0) return null;
  const s = sumSlashValues(usable as string[]);
  return s;
}

export function aggregateValues(list: ReportValues[]): ReportValues {
  const out: ReportValues = {};
  for (const c of ALL_CELLS) {
    if (c.type === "auto" || c.type === "autoText") continue;
    if (c.type === "number" || c.type === "decimal") {
      let sum = 0;
      let any = false;
      for (const v of list) {
        const n = v[c.key]?.num;
        if (n !== null && n !== undefined) { sum += n; any = true; }
      }
      if (any) out[c.key] = { num: c.type === "decimal" ? Math.round(sum * 10) / 10 : sum };
    } else if (c.type === "pair") {
      let sm = 0, sf = 0, any = false;
      for (const v of list) {
        const val = v[c.key];
        if (val?.m !== null && val?.m !== undefined) { sm += val.m; any = true; }
        if (val?.f !== null && val?.f !== undefined) { sf += val.f; any = true; }
      }
      if (any) out[c.key] = { m: sm, f: sf };
    } else if (c.type === "text") {
      // derived ঘর (বৃদ্ধি/হার) আলাদাভাবে হিসাব হবে; বাকি টেক্সট স্ল্যাশ-যোগ।
      if (c.derived) continue;
      const texts = list.map((v) => v[c.key]?.text ?? null);
      const s = sumTextValues(texts);
      if (s !== null) out[c.key] = { text: s };
    }
  }
  // হেডারের সর্বমোট দাওয়াত ঘর
  {
    let sum = 0;
    let any = false;
    for (const v of list) {
      const n = v[TOTAL_DAWAT_KEY]?.num;
      if (n !== null && n !== undefined) { sum += n; any = true; }
    }
    if (any) out[TOTAL_DAWAT_KEY] = { num: sum };
  }
  // অটো ঘর পুনরায় হিসাব + derived ঘর (বৃদ্ধি/হার)
  return finalizeAggregatedValues(out);
}

/**
 * সমষ্টিগত মানের উপর অটো ঘর ও derived ঘর (বৃদ্ধি = বর্তমান−বিগত,
 * হার = বর্তমান÷টার্গেট×১০০) পুনরায় হিসাব করে। SQL-এর city_report_range
 * থেকে আসা মানের উপরেও এটাই চালাতে হয়।
 */
export function finalizeAggregatedValues(values: ReportValues): ReportValues {
  const withAuto = withAutos(values);
  // derived ঘর: বৃদ্ধি = বর্তমান − বিগত; হার = বর্তমান ÷ টার্গেট × ১০০ (এক দশমিক)
  for (const c of ALL_CELLS) {
    if (!c.derived) continue;
    if (c.derived.kind === "growth") {
      const curr = cellTotal(withAuto[c.derived.curr!]);
      const prev = cellTotal(withAuto[c.derived.prev!]);
      if (curr !== null && prev !== null) withAuto[c.key] = { text: String(curr - prev) };
    } else if (c.derived.kind === "rate") {
      const curr = cellTotal(withAuto[c.derived.curr!]);
      const target = cellTotal(withAuto[c.derived.target!]);
      if (curr !== null && target !== null && target > 0) {
        const pct = Math.round((curr / target) * 1000) / 10;
        withAuto[c.key] = { text: `${pct}%` };
      }
    }
  }
  return withAuto;
}

/**
 * সমষ্টিগত ভিউতে "বিগত সময়ের সংখ্যা" কলাম: আগের সময়কালের aggregate-এর
 * বর্তমান মানগুলোকে এই সময়কালের বিগত-ঘরে বসায়।
 */
export function applyPrevPeriod(current: ReportValues, prevAgg: ReportValues | null): ReportValues {
  if (!prevAgg) return current;
  const out = { ...current };
  for (const c of ALL_CELLS) {
    if (c.type === "number" && c.key.endsWith("_prev")) {
      const currKey = c.key.slice(0, -5) + "_curr";
      const pv = prevAgg[currKey];
      if (pv && pv.num !== null && pv.num !== undefined) out[c.key] = { num: pv.num };
    }
  }
  return withAutos(out);
}

/**
 * মহানগরী সমন্বয় প্রয়োগ: অ্যাডমিনের বদলানো ঘরগুলো যোগফলের উপর বসায়।
 * applyPrevPeriod-এর পরে, finalizeAggregatedValues-এর আগে চালাতে হয় — যাতে
 * অটো মোট ও বৃদ্ধি/হার বদলানো উপাদান থেকে পুনরায় হিসাব হয়।
 */
export function applyCityAdjustments(values: ReportValues, adjustments: ReportValues): ReportValues {
  if (Object.keys(adjustments).length === 0) return values;
  return { ...values, ...adjustments };
}

/** DB সারি (report_values) থেকে ReportValues-এ রূপান্তর। */
export function valuesFromRows(rows: { field_key: string; value_text: string | null; value_num: number | null; value_pair_m: number | null; value_pair_f: number | null }[]): ReportValues {
  const out: ReportValues = {};
  for (const r of rows) {
    const def = CELL_MAP[r.field_key];
    // সর্বমোট দাওয়াত ঘরটি কোনো টেবিলে নেই — আলাদা হেডার ঘর হিসেবে থাকে।
    if (!def && r.field_key !== TOTAL_DAWAT_KEY) continue;
    const v: FieldValue = {};
    if (!def || def.type === "number" || def.type === "decimal") v.num = r.value_num === null ? null : Number(r.value_num);
    else if (def.type === "pair") { v.m = r.value_pair_m === null ? null : Number(r.value_pair_m); v.f = r.value_pair_f === null ? null : Number(r.value_pair_f); }
    else v.text = r.value_text;
    out[r.field_key] = v;
  }
  return out;
}

/** সংরক্ষণের জন্য ReportValues থেকে DB সারি তৈরি (খালি ও অটো ঘর বাদ)। */
export function valuesToRows(values: ReportValues): { field_key: string; value_text: string | null; value_num: number | null; value_pair_m: number | null; value_pair_f: number | null }[] {
  const rows: { field_key: string; value_text: string | null; value_num: number | null; value_pair_m: number | null; value_pair_f: number | null }[] = [];
  for (const c of ALL_CELLS) {
    if (c.type === "auto" || c.type === "autoText") continue;
    const v = values[c.key];
    if (!v || isEmptyValue(v)) continue;
    if (c.type === "number" || c.type === "decimal") {
      rows.push({ field_key: c.key, value_text: null, value_num: v.num ?? null, value_pair_m: null, value_pair_f: null });
    } else if (c.type === "pair") {
      rows.push({ field_key: c.key, value_text: null, value_num: null, value_pair_m: v.m ?? null, value_pair_f: v.f ?? null });
    } else {
      rows.push({ field_key: c.key, value_text: v.text ?? null, value_num: null, value_pair_m: null, value_pair_f: null });
    }
  }
  // হেডারের সর্বমোট দাওয়াত ঘর (কোনো টেবিলে নেই)
  const td = values[TOTAL_DAWAT_KEY];
  if (td && td.num !== null && td.num !== undefined) {
    rows.push({ field_key: TOTAL_DAWAT_KEY, value_text: null, value_num: td.num, value_pair_m: null, value_pair_f: null });
  }
  return rows;
}

export function parseNumInput(raw: string): number | null {
  const n = parseNum(raw);
  return n;
}

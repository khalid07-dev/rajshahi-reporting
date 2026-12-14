// পরিকল্পনা ও পরিসংখ্যানের সূচক (ইন্ডিকেটর) তালিকা।
import { ALL_CELLS } from "./fields";
import type { ReportValues } from "./values";
import { cellTotal, finalizeAggregatedValues } from "./values";

export interface Indicator {
  key: string;
  label: string;
}

/** প্রধান সূচক — পরিকল্পনায় সবার আগে এগুলো দেখায়। */
export const KEY_INDICATORS: Indicator[] = [
  { key: "hdr_total_dawat", label: "সর্বমোট দাওয়াত প্রদান" },
  { key: "org1_rukn_curr", label: "সর্বমোট সদস্য (রুকন)" },
  { key: "org1_karmi_curr", label: "সর্বমোট কর্মী" },
  { key: "org2_total_curr", label: "সর্বমোট সহযোগী সদস্য" },
];

const keySet = new Set(KEY_INDICATORS.map((i) => i.key));

/** সংখ্যা-ধরনের সব ঘর সূচক হিসেবে বেছে নেওয়া যায়। */
export const ALL_INDICATORS: Indicator[] = [
  ...KEY_INDICATORS,
  ...ALL_CELLS.filter(
    (c) => (c.type === "number" || c.type === "pair" || c.type === "auto") && !keySet.has(c.key),
  ).map((c) => ({ key: c.key, label: `${c.label} (${c.section})` })),
];

export function indicatorLabel(key: string): string {
  return ALL_INDICATORS.find((i) => i.key === key)?.label ?? key;
}

/** সমষ্টিগত মান থেকে সূচকের মোট সংখ্যা (অটো ঘরসহ হিসাব করে)। */
export function indicatorValue(values: ReportValues, key: string): number | null {
  const finalized = finalizeAggregatedValues(values);
  return cellTotal(finalized[key]);
}

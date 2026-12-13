// বাংলা অঙ্ক ও তারিখ/মাসের নাম — UI-তে সব সংখ্যা বাংলায় দেখায়।

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const EN_DIGITS: Record<string, string> = { "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4", "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9" };

export function toBn(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

export function toBnNum(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  return toBn(value.toLocaleString("en-US"));
}

/** ইনপুটের বাংলা অঙ্ককে ইংরেজি অঙ্কে রূপান্তর (পার্স করার জন্য)। */
export function toEnDigits(s: string): string {
  return s.replace(/[০-৯]/g, (d) => EN_DIGITS[d] ?? d);
}

/** সংখ্যা-ইনপুটের স্ট্রিং পার্স করে: খালি/অবৈধ হলে null। */
export function parseNum(s: string | null | undefined): number | null {
  if (s === null || s === undefined) return null;
  const t = toEnDigits(String(s)).trim().replace(/,/g, "");
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export function parseIntStrict(s: string | null | undefined): number | null {
  const n = parseNum(s);
  if (n === null) return null;
  return Number.isInteger(n) ? n : null;
}

export const MONTHS_BN = [
  "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
  "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর",
];

export function monthName(m: number): string {
  return MONTHS_BN[m - 1] ?? "";
}

export function periodLabelBn(periodType: string, year: number, month: number): string {
  if (periodType === "half_yearly") {
    return month <= 6 ? `জানুয়ারি–জুন, ${toBn(year)}` : `জুলাই–ডিসেম্বর, ${toBn(year)}`;
  }
  if (periodType === "annual") return `জানুয়ারি–ডিসেম্বর, ${toBn(year)}`;
  return `${monthName(month)}, ${toBn(year)}`;
}

export function reportTitleBn(periodType: string): string {
  if (periodType === "half_yearly") return "ষান্মাসিক রিপোর্ট";
  if (periodType === "annual") return "বার্ষিক রিপোর্ট";
  return "মাসিক রিপোর্ট";
}

export const STATUS_BN: Record<string, string> = {
  draft: "খসড়া",
  submitted: "জমা হয়েছে",
  under_review: "যাচাই চলছে",
  needs_revision: "সংশোধন প্রয়োজন",
  approved: "অনুমোদিত",
};

export const STATUS_STYLE: Record<string, string> = {
  draft: "bg-slate-100 text-slate-700 border-slate-300",
  submitted: "bg-blue-50 text-blue-700 border-blue-300",
  under_review: "bg-amber-50 text-amber-700 border-amber-300",
  needs_revision: "bg-red-50 text-red-700 border-red-300",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-300",
};

export function formatDateBn(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return `${toBn(d.getDate())} ${monthName(d.getMonth() + 1)} ${toBn(d.getFullYear())}`;
}

/** "৩২৯/২২৫/১৪৭" আকারের স্ল্যাশ-যুক্ত মানের অংশগুলো সংখ্যায় ভাগ করে। */
export function splitSlash(s: string | null | undefined): (number | null)[] {
  if (!s) return [];
  return toEnDigits(String(s)).split("/").map((p) => {
    const t = p.trim();
    if (t === "") return null;
    const n = Number(t);
    return Number.isFinite(n) ? n : null;
  });
}

/** দুটি স্ল্যাশ-মান অংশ-অনুযায়ী যোগ করে ("৩২৯/২২৫/১৪৭" + "১০/২০/৩০" = "৩৩৯/২৪৫/১৭৭")।
 *  কোনো সংখ্যা-অংশই না থাকলে (শুধু লেখা) null — SQL-এর sum_slash-এর মতোই। */
export function sumSlashValues(values: (string | null | undefined)[]): string | null {
  let parts: (number | null)[] = [];
  let any = false;
  for (const v of values) {
    const sp = splitSlash(v);
    if (sp.length === 0 || sp.every((x) => x === null)) continue;
    any = true;
    const len = Math.max(parts.length, sp.length);
    const next: (number | null)[] = [];
    for (let i = 0; i < len; i++) {
      const a = parts[i] ?? null;
      const b = sp[i] ?? null;
      if (a === null && b === null) next.push(null);
      else next.push((a ?? 0) + (b ?? 0));
    }
    parts = next;
  }
  if (!any) return null;
  return parts.map((p) => (p === null ? "" : String(p))).join("/");
}

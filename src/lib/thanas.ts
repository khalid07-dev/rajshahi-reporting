// ১৭টি থানা/ইউনিট — সিরিয়াল নম্বরই থানা কোড (thana.docx অনুযায়ী)।
export interface Thana {
  code: string;
  name: string;
}

export const THANAS: Thana[] = [
  { code: "01", name: "রাজপাড়া থানা" },
  { code: "02", name: "কাশিয়াডাঙ্গা থানা" },
  { code: "03", name: "দামকুড়া থানা" },
  { code: "04", name: "কর্ণহার থানা" },
  { code: "05", name: "বোয়ালিয়া পশ্চিম থানা" },
  { code: "06", name: "বোয়ালিয়া পূর্ব থানা" },
  { code: "07", name: "শাহমখদুম থানা" },
  { code: "08", name: "নওহাটা পৌরসভা/এয়ারপোর্ট" },
  { code: "09", name: "মতিহার থানা" },
  { code: "10", name: "কাটাখালি থানা" },
  { code: "11", name: "পবা থানা" },
  { code: "12", name: "শ্রমিক কল্যাণ ফেডারেশন" },
  { code: "13", name: "রাজশাহী বিশ্ববিদ্যালয়" },
  { code: "14", name: "পেশাজীবী থানা" },
  { code: "15", name: "প্রকৌশল থানা" },
  { code: "16", name: "মেডিকেল থানা" },
  { code: "17", name: "যুব বিভাগ" },
];

export const THANA_MAP: Record<string, string> = Object.fromEntries(THANAS.map((t) => [t.code, t.name]));

// ডেটাবেজ থেকে আসা হালনাগাদ তালিকা বসানো হয় (নতুন থানা যোগ হলে যাতে
// লগইন ড্রপডাউন, মহানগরী অন্তর্ভুক্তি ও নাম সব জায়গায় দেখা যায়)।
export function setThanas(list: Thana[]): void {
  if (!list.length) return;
  THANAS.splice(0, THANAS.length, ...list);
  for (const k of Object.keys(THANA_MAP)) delete THANA_MAP[k];
  for (const t of list) THANA_MAP[t.code] = t.name;
}

export function thanaName(code: string): string {
  return THANA_MAP[code] ?? `থানা ${code}`;
}

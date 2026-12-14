// Excel (.xlsx) ডাউনলোড — রিপোর্টের সব ঘর বিভাগ/সারণি/সারি অনুযায়ী।
import { STEPS } from "./fields";
import type { ReportValues } from "./values";
import { cellTotal, finalizeAggregatedValues } from "./values";

export async function downloadExcel(values: ReportValues, title: string, fileName: string) {
  const XLSX = await import("xlsx");
  const finalized = finalizeAggregatedValues(values);
  const rows: (string | number)[][] = [
    [title],
    [],
    ["ধাপ", "বিভাগ", "সারণি", "বিবরণ", "মান (মোট)", "পুরুষ", "মহিলা", "লেখা"],
  ];
  for (const step of STEPS) {
    for (const sec of step.sections) {
      for (const t of sec.tables) {
        for (const r of t.rows) {
          for (const c of r.cells) {
            const v = finalized[c.key];
            if (!v) continue;
            const total = cellTotal(v);
            const has = total !== null || v.m != null || v.f != null || (v.text && v.text.trim());
            if (!has) continue;
            rows.push([
              step.title,
              sec.title,
              t.title ?? "",
              r.label,
              total ?? "",
              v.m ?? "",
              v.f ?? "",
              v.text ?? "",
            ]);
          }
        }
      }
    }
  }
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws["!cols"] = [{ wch: 22 }, { wch: 26 }, { wch: 26 }, { wch: 44 }, { wch: 12 }, { wch: 10 }, { wch: 10 }, { wch: 30 }];
  ws["!autofilter"] = { ref: `A3:H${rows.length}` };
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "রিপোর্ট");
  XLSX.writeFile(wb, fileName);
}

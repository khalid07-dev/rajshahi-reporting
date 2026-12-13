// রিপোর্ট ভিউয়ের সূচিপত্র — বিভাগ/টেবিলের শিরোনামে ক্লিক করলে রিপোর্টের ওই জায়গায় স্ক্রল হয়।
// ReportDocument-এর প্রতিটি বিভাগে id (sec-...) ও প্রতিটি টেবিলে id (tbl-...) থাকে।
import { useState } from "react";
import { STEPS } from "../lib/fields";
import { toBn } from "../lib/bn";

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function ReportSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const [active, setActive] = useState("");
  const go = (id: string) => {
    setActive(id);
    scrollToId(id);
    onNavigate?.();
  };
  const itemCls = (id: string) =>
    `block w-full rounded-lg px-2 py-1.5 text-left leading-snug transition-colors ${
      active === id ? "bg-pine-100 font-bold text-pine-900" : "text-slate-700 hover:bg-pine-50 hover:text-pine-900"
    }`;
  return (
    <nav className="text-[13.5px]" aria-label="রিপোর্টের সূচিপত্র">
      <p className="px-3 pt-3 pb-2 text-[12.5px] font-bold uppercase tracking-wide text-slate-500">সূচিপত্র</p>
      <ul className="space-y-0.5 px-2 pb-3">
        {STEPS.map((step) => (
          <li key={step.n}>
            <p className="px-2 pt-2.5 pb-1 text-[12px] font-bold text-pine-700">
              {toBn(step.n)} — {step.title}
            </p>
            <ul className="space-y-0.5">
              {step.sections.map((sec) => (
                <li key={sec.id}>
                  <button type="button" onClick={() => go(`sec-${sec.id}`)} className={itemCls(`sec-${sec.id}`)}>
                    {sec.title}
                  </button>
                  {sec.tables.map((t, ti) =>
                    t.title ? (
                      <button
                        key={ti}
                        type="button"
                        onClick={() => go(`tbl-${sec.id}-${ti}`)}
                        className={`${itemCls(`tbl-${sec.id}-${ti}`)} ml-4 w-[calc(100%-1rem)] text-[13px] text-slate-600`}
                      >
                        {t.title}
                      </button>
                    ) : null,
                  )}
                </li>
              ))}
            </ul>
          </li>
        ))}
        <li className="pt-1">
          <button type="button" onClick={() => go("sec-amir-comment")} className={itemCls("sec-amir-comment")}>
            আমীরের মন্তব্য
          </button>
        </li>
      </ul>
    </nav>
  );
}

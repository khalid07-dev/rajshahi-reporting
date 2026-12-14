import { useEffect, useState } from "react";
import { AlarmClock, CheckCircle2 } from "lucide-react";
import { fetchDeadlineDay } from "../lib/api";
import { MONTHS_BN, toBn } from "../lib/bn";

/** জমার শেষ তারিখের ব্যানার। নিয়ম: মাসের রিপোর্ট পরের মাসের নির্দিষ্ট তারিখের মধ্যে জমা। */
export default function DeadlineBanner({ pendingCount, ownDone }: { pendingCount?: number; ownDone?: boolean }) {
  const [day, setDay] = useState<number | null>(null);

  useEffect(() => {
    fetchDeadlineDay().then(setDay).catch(() => setDay(10));
  }, []);

  if (day === null) return null;
  const now = new Date();
  // চলতি মেয়াদ: আগের মাসের রিপোর্ট, শেষ তারিখ এই মাসের `day` তারিখ
  const due = new Date(now.getFullYear(), now.getMonth(), day);
  const reportMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const diffDays = Math.ceil((due.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86400000);
  const overdue = diffDays < 0;
  const urgent = !overdue && diffDays <= 3;
  const done = pendingCount === 0 || ownDone === true;

  if (done) {
    const nextDueMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-[14.5px] text-emerald-900">
        <CheckCircle2 className="mt-0.5 shrink-0" size={19} />
        <div>
          <span className="font-bold">
            {MONTHS_BN[reportMonth.getMonth()]} {toBn(reportMonth.getFullYear())} রিপোর্ট{" "}
            {ownDone ? "জমা হয়েছে।" : "সব থানারই জমা হয়েছে।"}
          </span>{" "}
          {MONTHS_BN[now.getMonth()]} {toBn(now.getFullYear())} রিপোর্ট জমার শেষ তারিখ: {toBn(day)}{" "}
          {MONTHS_BN[nextDueMonth.getMonth()]}।
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex items-start gap-3 rounded-2xl border p-4 text-[14.5px] ${
        overdue
          ? "border-red-200 bg-red-50 text-red-900"
          : urgent
            ? "border-amber-200 bg-amber-50 text-amber-900"
            : "border-pine-200 bg-pine-50 text-pine-900"
      }`}
    >
      <AlarmClock className="mt-0.5 shrink-0" size={19} />
      <div>
        <span className="font-bold">
          {MONTHS_BN[reportMonth.getMonth()]} {toBn(reportMonth.getFullYear())} রিপোর্ট জমার শেষ তারিখ:{" "}
          {toBn(day)} {MONTHS_BN[now.getMonth()]}
        </span>
        {" — "}
        {overdue
          ? `মেয়াদ ${toBn(-diffDays)} দিন আগে পেরিয়ে গেছে।`
          : diffDays === 0
            ? "আজই শেষ দিন!"
            : `আর ${toBn(diffDays)} দিন বাকি।`}
        {pendingCount !== undefined && pendingCount > 0 && (
          <> এখনো <span className="font-bold">{toBn(pendingCount)}টি থানার</span> রিপোর্ট বাকি/খসড়া অবস্থায় আছে।</>
        )}
      </div>
    </div>
  );
}

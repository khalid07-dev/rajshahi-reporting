import { toBn } from "../lib/bn";

/** পরিকল্পনা বনাম বাস্তবায়ন — জোড়া বার চার্ট (SVG)। */
export function PlanVsActualChart({
  items,
}: {
  items: { label: string; target: number; actual: number | null }[];
}) {
  if (items.length === 0) return null;
  const max = Math.max(1, ...items.flatMap((i) => [i.target, i.actual ?? 0]));
  const rowH = 64;
  const labelW = 210;
  const chartW = 560;
  const h = items.length * rowH + 34;
  const x = (v: number) => labelW + (v / max) * (chartW - labelW - 70);
  return (
    <svg viewBox={`0 0 ${chartW} ${h}`} className="w-full" role="img">
      {items.map((it, i) => {
        const y = i * rowH + 8;
        const pct = it.target > 0 && it.actual !== null ? Math.round((it.actual / it.target) * 100) : null;
        const good = pct !== null && pct >= 100;
        const mid = pct !== null && pct >= 70;
        return (
          <g key={it.label}>
            <text x={0} y={y + 16} fontSize={13.5} fill="#1e293b" fontWeight={600}>
              {it.label.length > 26 ? it.label.slice(0, 26) + "…" : it.label}
            </text>
            <text x={0} y={y + 36} fontSize={12} fill="#64748b">
              {pct === null ? "বাস্তবায়ন এখনো নেই" : `বাস্তবায়ন ${toBn(pct)}%`}
            </text>
            {/* পরিকল্পনা বার */}
            <rect x={labelW} y={y} width={Math.max(2, x(it.target) - labelW)} height={15} rx={4} fill="#cbd5e1" />
            <text x={x(it.target) + 6} y={y + 12.5} fontSize={12} fill="#475569">
              পরিকল্পনা {toBn(it.target)}
            </text>
            {/* বাস্তবায়ন বার */}
            <rect
              x={labelW}
              y={y + 20}
              width={Math.max(2, x(it.actual ?? 0) - labelW)}
              height={15}
              rx={4}
              fill={good ? "#0d6e4f" : mid ? "#d97706" : "#dc2626"}
            />
            <text x={x(it.actual ?? 0) + 6} y={y + 32.5} fontSize={12} fontWeight={700} fill="#1e293b">
              {it.actual === null ? "—" : toBn(it.actual)}
            </text>
          </g>
        );
      })}
      <g fontSize={12} fill="#475569">
        <rect x={labelW} y={h - 22} width={14} height={10} rx={3} fill="#cbd5e1" />
        <text x={labelW + 20} y={h - 13}>পরিকল্পনা</text>
        <rect x={labelW + 110} y={h - 22} width={14} height={10} rx={3} fill="#0d6e4f" />
        <text x={labelW + 130} y={h - 13}>বাস্তবায়ন (অনুমোদিত রিপোর্ট থেকে)</text>
      </g>
    </svg>
  );
}

/** মাসভিত্তিক ধারা — বার + রেখা চার্ট। */
export function TrendChart({
  points,
  target,
}: {
  points: { label: string; value: number | null }[];
  target?: number | null;
}) {
  const vals = points.map((p) => p.value ?? 0);
  const max = Math.max(1, ...vals, target ?? 0) * 1.15;
  const w = 640;
  const h = 280;
  const padL = 46;
  const padB = 34;
  const padT = 18;
  const innerW = w - padL - 14;
  const innerH = h - padB - padT;
  const step = innerW / points.length;
  const barW = Math.min(44, step * 0.58);
  const y = (v: number) => padT + innerH - (v / max) * innerH;
  const linePts = points
    .map((p, i) => (p.value === null ? null : `${padL + step * i + step / 2},${y(p.value)}`))
    .filter(Boolean)
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img">
      {[0, 0.25, 0.5, 0.75, 1].map((f) => (
        <g key={f}>
          <line x1={padL} x2={w - 14} y1={y(max * f)} y2={y(max * f)} stroke="#e2e8f0" strokeWidth={1} />
          <text x={padL - 6} y={y(max * f) + 4} fontSize={11} fill="#94a3b8" textAnchor="end">
            {toBn(Math.round(max * f))}
          </text>
        </g>
      ))}
      {target !== null && target !== undefined && target > 0 && (
        <g>
          <line x1={padL} x2={w - 14} y1={y(target)} y2={y(target)} stroke="#b45309" strokeWidth={2} strokeDasharray="7 5" />
          <text x={w - 16} y={y(target) - 6} fontSize={12} fill="#b45309" textAnchor="end" fontWeight={700}>
            লক্ষ্যমাত্রা {toBn(target)}
          </text>
        </g>
      )}
      {points.map((p, i) => {
        const cx = padL + step * i + step / 2;
        return (
          <g key={p.label}>
            {p.value !== null && (
              <>
                <rect x={cx - barW / 2} y={y(p.value)} width={barW} height={padT + innerH - y(p.value)} rx={5} fill="#0d6e4f" opacity={0.88} />
                <text x={cx} y={y(p.value) - 7} fontSize={12.5} fontWeight={700} fill="#14532d" textAnchor="middle">
                  {toBn(p.value)}
                </text>
              </>
            )}
            <text x={cx} y={h - 12} fontSize={12.5} fill="#475569" textAnchor="middle">
              {p.label}
            </text>
          </g>
        );
      })}
      {linePts && <polyline points={linePts} fill="none" stroke="#b45309" strokeWidth={2.5} strokeLinejoin="round" />}
    </svg>
  );
}

/** বাস্তবায়নের হার — বৃত্তাকার অগ্রগতি। */
export function ProgressRing({ pct, label }: { pct: number | null; label: string }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const p = pct === null ? 0 : Math.min(100, pct);
  const color = pct === null ? "#cbd5e1" : pct >= 100 ? "#0d6e4f" : pct >= 70 ? "#d97706" : "#dc2626";
  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg width={88} height={88} viewBox="0 0 88 88">
        <circle cx={44} cy={44} r={r} fill="none" stroke="#e2e8f0" strokeWidth={9} />
        <circle
          cx={44}
          cy={44}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={9}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (p / 100) * c}
          transform="rotate(-90 44 44)"
        />
        <text x={44} y={49} textAnchor="middle" fontSize={17} fontWeight={800} fill="#1e293b">
          {pct === null ? "—" : `${toBn(Math.round(pct))}%`}
        </text>
      </svg>
      <span className="text-center text-[13px] font-medium text-slate-600 leading-tight max-w-[130px]">{label}</span>
    </div>
  );
}

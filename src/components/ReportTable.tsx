// মূল রেজিস্ট্রি থেকে টেবিল আঁকে — এন্ট্রি (সম্পাদনাযোগ্য), ভিউ (শুধু পড়া)
// ও প্রিন্ট — তিন জায়গাতেই একই রেন্ডারার, তাই ফরম্যাট কখনো মিলবে না এমন হয় না।
import { Fragment, useState, type ReactNode } from "react";
import { MessageSquarePlus } from "lucide-react";
import type { CellDef, RowDef, TableDef } from "../lib/fields";
import { computeAuto } from "../lib/values";
import type { FieldValue, ReportValues } from "../lib/values";
import { parseNum, toBn } from "../lib/bn";
import type { FieldCommentRow } from "../lib/api";

interface Props {
  table: TableDef;
  values: ReportValues;
  onChange?: (key: string, value: FieldValue) => void;
  errors?: Record<string, string>;
  compact?: boolean;
  comments?: FieldCommentRow[];
  onCommentField?: (key: string) => void;
  /** এডিট মোডে কোন ঘর সম্পাদনাযোগ্য (না দিলে সব ঘর) — অটো/derived ঘর বাদ দিতে ব্যবহার হয়। */
  editableCell?: (cell: CellDef) => boolean;
  /** সমন্বয় করা ঘরগুলো হলুদ চিহ্ন দিয়ে দেখায়। */
  highlightKeys?: Set<string>;
}

function pairDisplay(v: FieldValue | undefined): string {
  if (!v) return "—";
  const m = v.m === null || v.m === undefined ? "" : toBn(v.m);
  const f = v.f === null || v.f === undefined ? "" : toBn(v.f);
  if (m === "" && f === "") return "—";
  return `${m}/${f}`;
}

export function cellDisplay(cell: CellDef, values: ReportValues): string {
  if (cell.type === "auto" || cell.type === "autoText") {
    const v = computeAuto(cell, values);
    if (!v) return "—";
    if (cell.type === "auto") return v.num === null || v.num === undefined ? "—" : toBn(v.num);
    return v.text ? toBn(v.text) : "—";
  }
  const v = values[cell.key];
  if (!v) return "—";
  if (cell.type === "number" || cell.type === "decimal") return v.num === null || v.num === undefined ? "—" : toBn(v.num);
  if (cell.type === "pair") return pairDisplay(v);
  return v.text && v.text.trim() !== "" ? toBn(v.text) : "—";
}

function NumberInput({ value, onChange, error }: { value: number | null | undefined; onChange: (n: number | null) => void; error?: string }) {
  const [text, setText] = useState<string | null>(null);
  const shown = text ?? (value === null || value === undefined ? "" : toBn(value));
  return (
    <input
      type="text"
      inputMode="decimal"
      value={shown}
      placeholder="০"
      onChange={(e) => { setText(e.target.value); onChange(parseNum(e.target.value)); }}
      onBlur={() => setText(null)}
      className={`w-full min-w-[64px] rounded-md border px-2 py-1.5 text-center text-[15px] bg-white focus:outline-none focus:ring-2 focus:ring-pine-600 ${
        error ? "border-red-500 ring-1 ring-red-400" : "border-slate-300"
      }`}
    />
  );
}

function PairInput({ value, onChange, error }: { value: FieldValue | undefined; onChange: (v: FieldValue) => void; error?: string }) {
  const [mt, setMt] = useState<string | null>(null);
  const [ft, setFt] = useState<string | null>(null);
  const mShown = mt ?? (value?.m === null || value?.m === undefined ? "" : toBn(value.m));
  const fShown = ft ?? (value?.f === null || value?.f === undefined ? "" : toBn(value.f));
  const cls = `w-[52px] rounded-md border px-1 py-1.5 text-center text-[14px] bg-white focus:outline-none focus:ring-2 focus:ring-pine-600 ${
    error ? "border-red-500 ring-1 ring-red-400" : "border-slate-300"
  }`;
  return (
    <span className="inline-flex items-center gap-1">
      <input type="text" inputMode="numeric" aria-label="পুরুষ" value={mShown} placeholder="পু"
        onChange={(e) => { setMt(e.target.value); onChange({ ...value, m: parseNum(e.target.value) }); }}
        onBlur={() => setMt(null)} className={cls} />
      <span className="text-slate-400">/</span>
      <input type="text" inputMode="numeric" aria-label="মহিলা" value={fShown} placeholder="ম"
        onChange={(e) => { setFt(e.target.value); onChange({ ...value, f: parseNum(e.target.value) }); }}
        onBlur={() => setFt(null)} className={cls} />
    </span>
  );
}

function TextInput({ value, onChange, error }: { value: string | null | undefined; onChange: (s: string) => void; error?: string }) {
  return (
    <input
      type="text"
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full min-w-[70px] rounded-md border px-2 py-1.5 text-center text-[14px] bg-white focus:outline-none focus:ring-2 focus:ring-pine-600 ${
        error ? "border-red-500 ring-1 ring-red-400" : "border-slate-300"
      }`}
    />
  );
}

function EditableCell({ cell, values, onChange, error }: { cell: CellDef; values: ReportValues; onChange: (key: string, v: FieldValue) => void; error?: string }) {
  if (cell.type === "auto" || cell.type === "autoText") {
    return <span className="inline-block min-w-[52px] rounded-md bg-pine-50 border border-pine-200 px-2 py-1.5 text-center font-semibold text-pine-800">{cellDisplay(cell, values)}</span>;
  }
  const v = values[cell.key];
  if (cell.type === "number" || cell.type === "decimal") {
    return <NumberInput value={v?.num} error={error} onChange={(n) => onChange(cell.key, { ...v, num: n })} />;
  }
  if (cell.type === "pair") {
    return <PairInput value={v} error={error} onChange={(nv) => onChange(cell.key, nv)} />;
  }
  return <TextInput value={v?.text} error={error} onChange={(s) => onChange(cell.key, { ...v, text: s })} />;
}

export default function ReportTable({ table, values, onChange, errors, compact, comments, onCommentField, editableCell, highlightKeys }: Props) {
  const editable = Boolean(onChange);
  const colCount = table.headers.length + (table.numbered ? 1 : 0);

  // দুই-কলাম জোড়া সারির জন্য প্রতি পাশে কয়টি মান-কলাম
  const perSide = Math.max(1, Math.floor((table.headers.length - 2) / 2));

  const renderCell = (c: CellDef) => {
    const highlighted = highlightKeys?.has(c.key);
    const canEdit = editable && onChange && (!editableCell || editableCell(c));
    return (
      <td key={c.key} className={compact ? "" : `text-center border-b px-1 py-1 ${highlighted ? "bg-amber-100" : ""}`} title={highlighted ? "এই ঘরে অ্যাডমিন সমন্বয় করেছেন" : undefined}>
        {canEdit ? (
          <EditableCell cell={c} values={values} onChange={onChange} error={errors?.[c.key]} />
        ) : (
          cellDisplay(c, values)
        )}
      </td>
    );
  };

  const renderRowCells = (r: RowDef, rowIdx: number): ReactNode[] => {
    const cells: ReactNode[] = [];
    if (table.numbered) {
      cells.push(<td key="n" className={compact ? "" : "border-b px-2 py-1 w-10 text-center text-slate-500"}>{toBn(rowIdx + 1)}</td>);
    }
    if (table.noLabel) {
      r.cells.forEach((c) => cells.push(renderCell(c)));
      return cells;
    }
    cells.push(
      <td key="lbl" className={compact ? "lbl" : "border-b px-2 py-1 text-left font-medium text-slate-700 min-w-[180px]"}>
        {r.label}
        {onCommentField && r.cells[0] && (
          <button type="button" title="এই ঘরে মন্তব্য করুন" onClick={() => onCommentField(r.cells[0].key)}
            className="ml-2 inline-flex align-middle text-slate-400 hover:text-amber-600 no-print">
            <MessageSquarePlus size={14} />
          </button>
        )}
      </td>,
    );
    if (r.label2 !== undefined) {
      const first = r.cells.slice(0, perSide);
      const second = r.cells.slice(perSide);
      first.forEach((c) => cells.push(renderCell(c)));
      cells.push(<td key="lbl2" className={compact ? "lbl" : "border-b px-2 py-1 text-left font-medium text-slate-700 min-w-[180px]"}>{r.label2}</td>);
      second.forEach((c) => cells.push(renderCell(c)));
      const expected = table.headers.length - 2;
      const got = first.length + second.length;
      for (let i = got; i < expected; i++) cells.push(<td key={`pad-${i}`} className={compact ? "" : "border-b px-1 py-1"}>—</td>);
    } else {
      r.cells.forEach((c) => cells.push(renderCell(c)));
      const expected = table.headers.length - 1;
      for (let i = r.cells.length; i < expected; i++) cells.push(<td key={`pad-${i}`} className={compact ? "" : "border-b px-1 py-1"}>—</td>);
    }
    return cells;
  };

  const tableComments = comments?.filter((c) => table.rows.some((r) => r.cells.some((cell) => cell.key === c.field_key)));
  let lastGroup: string | undefined;

  return (
    <div className={compact ? "" : "mb-5 overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm"}>
      {table.title && !compact && <h4 className="bg-pine-50 border-b border-pine-100 px-3 py-2 text-[15px] font-bold text-pine-900">{table.title}</h4>}
      {table.title && compact && <div className="print-sec">{table.title}</div>}
      <table className={compact ? "print-table" : "w-full border-collapse text-[14px]"}>
        <thead>
          <tr className={compact ? "" : "bg-slate-50 text-slate-600"}>
            {table.numbered && <th className={compact ? "" : "border-b px-2 py-2 w-10"}>ক্র.</th>}
            {table.headers.map((h, i) => (
              <th key={i} className={compact ? (i === 0 && !table.noLabel ? "lbl" : "") : `border-b px-2 py-2 font-semibold ${i === 0 && !table.noLabel ? "text-left" : "text-center"}`}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((r, idx) => {
            const showGroup = r.group !== undefined && r.group !== lastGroup;
            if (r.group !== undefined) lastGroup = r.group;
            return (
              <Fragment key={idx}>
                {showGroup && (
                  <tr>
                    <td colSpan={colCount} className={compact ? "lbl" : "bg-amber-50/60 px-2 py-1 font-bold text-amber-900 text-[13px] text-left border-b"}>
                      {r.group}
                    </td>
                  </tr>
                )}
                <tr className={compact ? "" : "hover:bg-pine-50/40"}>
                  {renderRowCells(r, idx)}
                </tr>
              </Fragment>
            );
          })}
        </tbody>
      </table>
      {table.note && <p className={compact ? "print-note" : "px-3 py-2 text-[12.5px] italic text-slate-500 border-t border-slate-100"}>{table.note}</p>}
      {!compact && tableComments && tableComments.filter((c) => !c.resolved).length > 0 && (
        <div className="border-t border-amber-200 bg-amber-50 px-3 py-2 space-y-1">
          {tableComments.filter((c) => !c.resolved).map((c) => (
            <p key={c.id} className="text-[13px] text-amber-800">⚠ মন্তব্য ({c.field_key}): {c.comment}</p>
          ))}
        </div>
      )}
    </div>
  );
}

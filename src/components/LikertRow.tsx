import React from 'react';

export const SCALE_OPTIONS = [
  { label: 'A', tooltip: 'Strong A' },
  { label: '○', tooltip: 'Moderate A' },
  { label: '◦', tooltip: 'Slight A' },
  { label: 'ᴀ', tooltip: 'Lean A' },
  { label: 'ʙ', tooltip: 'Lean B' },
  { label: '◦', tooltip: 'Slight B' },
  { label: '○', tooltip: 'Moderate B' },
  { label: 'B', tooltip: 'Strong B' }
];

interface LikertRowProps {
  title: string;
  question?: string;
  value: string;
  onChange: (value: string) => void;
  allowNA?: boolean;
}

/**
 * LikertRow component for displaying a row of options for Likert scale evaluation.
 */
const LikertRow = ({ title, question, value, onChange, allowNA = true }: LikertRowProps) => (
  <div className="py-6 border-t border-border">
    <div className="mb-4">
      <h4 className="text-sm font-semibold text-foreground/90">{title}</h4>
      {question && <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed max-w-4xl">{question}</p>}
    </div>
    <div className="flex flex-wrap items-center gap-2 bg-muted/50 p-2.5 rounded-xl w-max border border-border shadow-inner">
      <span className="text-xs text-blue-500 dark:text-blue-400/90 w-16 text-right font-bold pr-2 tracking-wide uppercase">A</span>
      <div className="flex gap-1.5">
        {SCALE_OPTIONS.map((opt, i) => {
          const valStr = `${opt.label}-${i}`;
          return (
            <button
              key={i}
              type="button"
              onClick={() => onChange(valStr)}
              title={opt.tooltip}
              className={`w-10 h-10 rounded-lg text-sm transition-all border ${
                value === valStr
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-500/25 ring-2 ring-indigo-500/50 scale-105 z-10'
                  : 'bg-input border-border text-muted-foreground hover:bg-accent hover:text-foreground'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
        {allowNA && (
          <button
            type="button"
            onClick={() => onChange('N/A')}
            className={`w-12 h-10 rounded-lg text-xs font-semibold ml-4 transition-all border ${
              value === 'N/A'
                ? 'bg-slate-600 dark:bg-slate-700 border-slate-500 dark:border-slate-600 text-white ring-2 ring-slate-500/50 scale-105 z-10'
                : 'bg-input border-border text-muted-foreground hover:bg-accent hover:text-foreground'
            }`}
          >
            N/A
          </button>
        )}
      </div>
      <span className="text-xs text-purple-500 dark:text-purple-400/90 w-16 pl-2 font-bold tracking-wide uppercase">B</span>
    </div>
  </div>
);

export default LikertRow;

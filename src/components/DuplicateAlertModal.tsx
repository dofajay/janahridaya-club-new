import { AlertTriangle, Check, X } from 'lucide-react';
import type { DuplicateMatch } from '../types';
import type { TranslationStrings } from '../i18n/translations';

interface DuplicateAlertModalProps {
  candidateName: string;
  matches: DuplicateMatch[];
  t: TranslationStrings;
  onConfirmAdd: () => void;
  onCancel: () => void;
}

export function DuplicateAlertModal({
  candidateName,
  matches,
  t,
  onConfirmAdd,
  onCancel,
}: DuplicateAlertModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="dup-alert-title"
    >
      <div className="w-full max-w-md rounded-xl bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-500/40 shadow-2xl p-6">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 id="dup-alert-title" className="text-base font-bold text-slate-900 dark:text-slate-100">
              {t.duplicateTitle}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              “<span className="font-semibold text-slate-900 dark:text-white">{candidateName}</span>” — {t.duplicateDesc}
            </p>
          </div>
        </div>

        <div className="mt-4 max-h-44 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
          {matches.map((m, idx) => (
            <div key={idx} className="px-3.5 py-2.5 text-xs flex items-center justify-between gap-2">
              <div>
                <div className="font-semibold text-slate-800 dark:text-slate-100">{m.name}</div>
                <div className="text-slate-500 dark:text-slate-400">{m.source}</div>
              </div>
              {m.extra && (
                <span className="text-slate-600 dark:text-slate-300 font-medium shrink-0">{m.extra}</span>
              )}
            </div>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
            {t.cancel}
          </button>
          <button
            type="button"
            onClick={onConfirmAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-amber-600 hover:bg-amber-700 text-white transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" />
            {t.addAnyway}
          </button>
        </div>
      </div>
    </div>
  );
}

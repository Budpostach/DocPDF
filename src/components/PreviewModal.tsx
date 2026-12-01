import { ChevronLeft, ChevronRight, Download, X } from 'lucide-react';
import { useEffect } from 'react';
import { TranslationDict } from '../i18n/translations';
import { formatBytes, saveBlobAsFile } from '../services/pdfConverter';
import { PageOutput } from '../types/pdf';

interface PreviewModalProps {
  outputs: PageOutput[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  onClose: () => void;
  t: TranslationDict;
}

export function PreviewModal({
  outputs,
  activeIndex,
  onSelectIndex,
  onClose,
  t,
}: PreviewModalProps) {
  const current = outputs[activeIndex];
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < outputs.length - 1;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && hasPrev) {
        onSelectIndex(activeIndex - 1);
      } else if (e.key === 'ArrowRight' && hasNext) {
        onSelectIndex(activeIndex + 1);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, hasNext, hasPrev, onClose, onSelectIndex]);

  if (!current) return null;

  const handleDownload = () => {
    saveBlobAsFile(new Blob([current.bytes], { type: 'application/pdf' }), current.name);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-700 shadow-2xl">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h3
              id="preview-modal-title"
              className="font-semibold text-sm text-slate-900 dark:text-white truncate"
            >
              {current.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5 flex flex-wrap items-center gap-x-2">
              <span>
                {current.isMergedDocument
                  ? `${t.mergedLabel} (${current.pageCount} ${t.allPagesLabel})`
                  : `${t.pageShort} ${current.pageNum}`}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                {formatBytes(current.bytes.byteLength)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{current.dpi} DPI</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  current.withinLimit
                    ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                    : 'text-amber-600 dark:text-amber-400 font-semibold'
                }
              >
                {current.withinLimit ? t.withinLimitLabel : t.overLimitLabel}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {outputs.length > 1 && (
              <div className="inline-flex items-center gap-1 mr-1">
                <button
                  type="button"
                  disabled={!hasPrev}
                  onClick={() => onSelectIndex(activeIndex - 1)}
                  aria-label={t.prevPageBtn}
                  className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={!hasNext}
                  onClick={() => onSelectIndex(activeIndex + 1)}
                  aria-label={t.nextPageBtn}
                  className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.downloadBtn}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.closeBtn}</span>
            </button>
          </div>
        </div>

        <div className="p-6 overflow-auto bg-slate-200/80 dark:bg-slate-950 flex-1 flex items-center justify-center">
          <img
            src={current.previewUrl}
            alt={current.name}
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[74vh] object-contain bg-white rounded border border-slate-300 dark:border-slate-700 shadow-md"
          />
        </div>
      </div>
    </div>
  );
}

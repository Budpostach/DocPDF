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
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div className="bg-white dark:bg-[#1C1C1E] rounded-[24px] max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-black/[0.08] dark:border-white/[0.1] shadow-2xl">
        <div className="px-6 py-4 border-b border-black/[0.06] dark:border-white/[0.08] bg-[#FBFBFD] dark:bg-[#1C1C1E] flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h3
              id="preview-modal-title"
              className="font-semibold text-sm text-[#1D1D1F] dark:text-[#F5F5F7] truncate"
            >
              {current.name}
            </h3>
            <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] tabular-nums mt-0.5 flex flex-wrap items-center gap-x-2">
              <span>
                {current.isMergedDocument
                  ? `${t.mergedLabel} (${current.pageCount} ${t.allPagesLabel})`
                  : `${t.pageShort} ${current.pageNum}`}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                {formatBytes(current.bytes.byteLength)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{current.dpi} DPI</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  current.withinLimit
                    ? 'text-[#15803D] dark:text-[#30D158] font-medium'
                    : 'text-[#D97706] dark:text-[#FF9F0A] font-medium'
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
                  className="h-8 w-8 inline-flex items-center justify-center rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] hover:bg-[#E8E8ED] dark:hover:bg-[#3A3A3C] text-[#1D1D1F] dark:text-[#F5F5F7] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={!hasNext}
                  onClick={() => onSelectIndex(activeIndex + 1)}
                  aria-label={t.nextPageBtn}
                  className="h-8 w-8 inline-flex items-center justify-center rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] hover:bg-[#E8E8ED] dark:hover:bg-[#3A3A3C] text-[#1D1D1F] dark:text-[#F5F5F7] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 h-8 px-4 rounded-full bg-[#0071E3] hover:bg-[#0077ED] dark:bg-[#0A84FF] dark:hover:bg-[#409CFF] text-white text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.downloadBtn}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] hover:bg-[#E8E8ED] dark:hover:bg-[#3A3A3C] text-[#1D1D1F] dark:text-[#F5F5F7] text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.closeBtn}</span>
            </button>
          </div>
        </div>

        <div className="p-6 overflow-auto bg-[#F5F5F7] dark:bg-black flex-1 flex items-center justify-center">
          <img
            src={current.previewUrl}
            alt={current.name}
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[74vh] object-contain bg-white rounded-lg border border-black/[0.08] dark:border-white/[0.1] shadow-md"
          />
        </div>
      </div>
    </div>
  );
}

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CloudUpload,
  Download,
  Eye,
  FileText,
  FolderArchive,
  Loader2,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import React, { useMemo, useRef, useState } from 'react';
import { TranslationDict } from '../i18n/translations';
import {
  ACCEPTED_DOCUMENT_TYPES,
  formatBytes,
  getDocumentFormatLabel,
  saveBlobAsFile,
} from '../services/pdfConverter';
import { PageOutput, QueueItem } from '../types/pdf';

interface QueuePanelProps {
  queue: QueueItem[];
  onAddFiles: (files: File[]) => void;
  onRemoveItem: (id: string) => void;
  onReconvertItem: (id: string) => void;
  onPreviewOutput: (item: QueueItem, outputIndex: number) => void;
  onDownloadAllZip: () => void;
  busy: boolean;
  t: TranslationDict;
}

export function QueuePanel({
  queue,
  onAddFiles,
  onRemoveItem,
  onReconvertItem,
  onPreviewOutput,
  onDownloadAllZip,
  busy,
  t,
}: QueuePanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const stats = useMemo(() => {
    let totalPages = 0;
    let totalInBytes = 0;
    let totalOutBytes = 0;
    let totalOutputs = 0;

    for (const item of queue) {
      totalPages += item.pages;
      totalOutputs += item.outputs.length;
      if (item.outputs.length > 0) {
        totalInBytes += item.file.size;
        for (const out of item.outputs) {
          totalOutBytes += out.bytes.byteLength;
        }
      }
    }

    const savedPct =
      totalInBytes > 0 && totalOutBytes > 0 && totalOutBytes < totalInBytes
        ? Math.round(((totalInBytes - totalOutBytes) / totalInBytes) * 100)
        : 0;

    return { totalPages, totalOutBytes, totalOutputs, savedPct };
  }, [queue]);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || busy) return;
    onAddFiles(Array.from(fileList));
  };

  const handleDownloadOutput = (out: PageOutput) => {
    saveBlobAsFile(new Blob([out.bytes], { type: 'application/pdf' }), out.name);
  };

  return (
    <section
      onDragOver={(e) => {
        e.preventDefault();
        if (!busy) setIsDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setIsDragging(false);
        }
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={`lg:col-span-8 bg-white dark:bg-[#1C1C1E] border rounded-[22px] p-6 sm:p-7 relative transition-colors duration-200 ${
        isDragging
          ? 'border-[#0071E3] ring-2 ring-[#0071E3]/20 dark:border-[#2997FF]'
          : 'border-black/[0.06] dark:border-white/[0.08]'
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_DOCUMENT_TYPES}
        multiple
        disabled={busy}
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
        className="sr-only"
      />

      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-black/[0.06] dark:border-white/[0.08]">
        <div>
          <h2 className="font-display font-semibold text-[18px] tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7]">
            {t.queueTitle}
          </h2>
          {queue.length > 0 && (
            <p className="text-xs text-[#6E6E73] dark:text-[#A1A1A6] mt-1 tabular-nums flex flex-wrap items-center gap-x-2">
              <span>{t.statsFiles(queue.length)}</span>
              {stats.totalPages > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{t.statsPages(stats.totalPages)}</span>
                </>
              )}
              {stats.totalOutBytes > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {formatBytes(stats.totalOutBytes)}
                  </span>
                </>
              )}
              {stats.savedPct > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[#15803D] dark:text-[#30D158]">
                    {t.compressionLabel(stats.savedPct)}
                  </span>
                </>
              )}
            </p>
          )}
        </div>

        {stats.totalOutputs > 0 && (
          <button
            type="button"
            disabled={busy}
            onClick={onDownloadAllZip}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-full bg-[#1D1D1F] hover:bg-[#333336] dark:bg-[#F5F5F7] dark:hover:bg-white text-white dark:text-[#1D1D1F] text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
          >
            <FolderArchive className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.downloadAllBtn}</span>
          </button>
        )}
      </div>

      {/* Queue Body */}
      <div className="mt-5 space-y-4">
        {queue.length === 0 ? (
          <div className="py-20 px-4 text-center flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-2xl bg-[#F5F5F7] dark:bg-[#2C2C2E] flex items-center justify-center text-[#86868B] dark:text-[#A1A1A6] mb-5">
              <FileText className="w-6 h-6 stroke-[1.6]" aria-hidden="true" />
            </div>
            <h3 className="font-display font-semibold text-[18px] tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7]">
              {t.emptyTitle}
            </h3>
            <p className="mt-2 text-[13px] sm:text-sm text-[#6E6E73] dark:text-[#A1A1A6] max-w-md leading-relaxed">
              {t.emptyBody}
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={() => fileInputRef.current?.click()}
              className="mt-6 h-10 px-6 rounded-full bg-[#0071E3] hover:bg-[#0077ED] dark:bg-[#0A84FF] dark:hover:bg-[#409CFF] text-white text-[13px] font-medium transition-colors duration-150 cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
            >
              {t.emptyCta}
            </button>
          </div>
        ) : (
          queue.map((item) => {
            const progressPercent =
              item.pages > 0 ? Math.round((item.currentPage / item.pages) * 100) : 0;

            return (
              <article
                key={item.id}
                className="rounded-2xl p-4 sm:p-5 space-y-3.5 bg-[#F5F5F7]/70 dark:bg-[#2C2C2E]/45 border border-black/[0.05] dark:border-white/[0.06]"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p
                      className="font-semibold text-sm text-[#1D1D1F] dark:text-[#F5F5F7] break-all"
                      title={item.file.name}
                    >
                      {item.file.name}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6E6E73] dark:text-[#A1A1A6] tabular-nums">
                      <span className="font-mono font-medium text-[#1D1D1F] dark:text-[#E5E5EA]">
                        {getDocumentFormatLabel(item.file.name)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{formatBytes(item.file.size)}</span>
                      {item.pages > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            {t.pagesLabel}: {item.pages}
                          </span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      {item.status === 'wait' && (
                        <span className="inline-flex items-center gap-1 text-[#6E6E73] dark:text-[#A1A1A6] font-medium">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          {t.statusWait}
                        </span>
                      )}
                      {item.status === 'working' && (
                        <span className="inline-flex items-center gap-1.5 text-[#0071E3] dark:text-[#2997FF] font-medium">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          {t.statusWorking}
                          {item.pages > 0
                            ? ` (${t.pageProgress(item.currentPage, item.pages)})`
                            : '...'}
                        </span>
                      )}
                      {item.status === 'done' && (
                        <span className="inline-flex items-center gap-1 text-[#15803D] dark:text-[#30D158] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          {t.statusDone}
                        </span>
                      )}
                      {item.status === 'error' && (
                        <span className="inline-flex items-center gap-1 text-[#DC2626] dark:text-[#FF453A] font-medium">
                          <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          {t.statusError}: {item.error}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {(item.status === 'done' || item.status === 'error') && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onReconvertItem(item.id)}
                        className="h-8 px-3 rounded-full bg-white dark:bg-[#3A3A3C] border border-black/[0.06] dark:border-white/[0.08] hover:bg-[#E8E8ED] dark:hover:bg-[#48484A] text-[#1D1D1F] dark:text-[#F5F5F7] text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-150 whitespace-nowrap cursor-pointer disabled:opacity-45"
                      >
                        <RotateCcw className="w-3 h-3" aria-hidden="true" />
                        <span>{t.reconvertBtn}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onRemoveItem(item.id)}
                      className="h-8 px-3 rounded-full bg-white dark:bg-[#3A3A3C] border border-black/[0.06] dark:border-white/[0.08] hover:bg-[#FFE5E5] dark:hover:bg-[#FF453A]/20 hover:text-[#DC2626] dark:hover:text-[#FF453A] text-[#6E6E73] dark:text-[#A1A1A6] text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-150 whitespace-nowrap cursor-pointer disabled:opacity-45"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                      <span>{t.removeBtn}</span>
                    </button>
                  </div>
                </div>

                {item.status === 'working' && (
                  <div className="w-full h-1 bg-black/[0.08] dark:bg-white/[0.12] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0071E3] dark:bg-[#0A84FF] transition-all duration-200"
                      style={{ width: `${Math.max(8, progressPercent)}%` }}
                    />
                  </div>
                )}

                {item.outputs.length > 0 && (
                  <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-3.5 grid sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                    {item.outputs.map((out, oi) => (
                      <div
                        key={out.id}
                        className="bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] rounded-xl p-3 flex flex-col justify-between gap-2.5"
                      >
                        <button
                          type="button"
                          onClick={() => onPreviewOutput(item, oi)}
                          className="group relative w-full h-36 bg-[#F5F5F7] dark:bg-black/60 rounded-lg overflow-hidden flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
                        >
                          <img
                            src={out.previewUrl}
                            alt={out.name}
                            referrerPolicy="no-referrer"
                            className="max-h-full max-w-full object-contain transition-transform duration-150 group-hover:scale-[1.03]"
                          />
                          <span className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                            <span className="opacity-0 group-hover:opacity-100 inline-flex items-center gap-1.5 bg-white/95 dark:bg-[#1C1C1E]/95 text-[#1D1D1F] dark:text-white text-xs font-medium px-3.5 py-1.5 rounded-full shadow-sm transition-opacity">
                              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                              {t.previewBtn}
                            </span>
                          </span>
                        </button>

                        <div className="flex items-end justify-between gap-2">
                          <div className="min-w-0">
                            <p
                              className="text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] truncate"
                              title={out.name}
                            >
                              {out.isMergedDocument
                                ? `${t.mergedLabel} (${out.pageCount} ${t.allPagesLabel})`
                                : `${t.pageShort} ${out.pageNum}`}
                            </p>
                            <p className="text-[11px] font-mono tabular-nums mt-0.5 flex items-center gap-1.5">
                              <span
                                className={
                                  out.withinLimit
                                    ? 'text-[#15803D] dark:text-[#30D158] font-medium'
                                    : 'text-[#D97706] dark:text-[#FF9F0A] font-medium'
                                }
                              >
                                {formatBytes(out.bytes.byteLength)}
                              </span>
                              <span
                                aria-hidden="true"
                                className="text-[#86868B]"
                              >
                                ·
                              </span>
                              <span className="text-[#6E6E73] dark:text-[#A1A1A6]">
                                {out.dpi} DPI
                              </span>
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDownloadOutput(out)}
                            className="h-7 px-3 rounded-full bg-[#0071E3] hover:bg-[#0077ED] dark:bg-[#0A84FF] dark:hover:bg-[#409CFF] text-white text-[11px] font-medium inline-flex items-center gap-1 transition-colors duration-150 shrink-0 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
                          >
                            <Download className="w-3 h-3" aria-hidden="true" />
                            <span>{t.downloadBtn}</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>

      {isDragging && (
        <div className="pointer-events-none absolute inset-0 rounded-[22px] bg-white/90 dark:bg-[#1C1C1E]/90 backdrop-blur-sm border-2 border-dashed border-[#0071E3] dark:border-[#2997FF] flex items-center justify-center">
          <div className="flex flex-col items-center gap-2 text-[#1D1D1F] dark:text-[#F5F5F7]">
            <CloudUpload
              className="w-8 h-8 text-[#0071E3] dark:text-[#2997FF]"
              aria-hidden="true"
            />
            <span className="text-sm font-semibold">{t.dropOverlayTitle}</span>
          </div>
        </div>
      )}
    </section>
  );
}

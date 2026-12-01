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
      className={`lg:col-span-8 bg-white dark:bg-slate-900 border rounded-2xl p-5 sm:p-6 shadow-2xs relative transition-colors ${
        isDragging
          ? 'border-blue-600 ring-2 ring-blue-600/20'
          : 'border-slate-200/90 dark:border-slate-800'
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
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
            {t.queueTitle}
          </h2>
          {queue.length > 0 && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums flex flex-wrap items-center gap-x-2">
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
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                    {formatBytes(stats.totalOutBytes)}
                  </span>
                </>
              )}
              {stats.savedPct > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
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
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 dark:focus-visible:ring-white"
          >
            <FolderArchive className="w-4 h-4" aria-hidden="true" />
            <span>{t.downloadAllBtn}</span>
          </button>
        )}
      </div>

      {/* Queue Body */}
      <div className="mt-5 space-y-4">
        {queue.length === 0 ? (
          <div className="py-16 px-4 text-center flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 flex items-center justify-center text-slate-400 dark:text-slate-500 mb-4">
              <FileText className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              {t.emptyTitle}
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md leading-relaxed">
              {t.emptyBody}
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={() => fileInputRef.current?.click()}
              className="mt-5 h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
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
                className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3 bg-white dark:bg-slate-950/40"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p
                      className="font-semibold text-sm text-slate-900 dark:text-white break-all"
                      title={item.file.name}
                    >
                      {item.file.name}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span className="font-mono font-medium text-slate-600 dark:text-slate-300">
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
                        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 font-medium">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          {t.statusWait}
                        </span>
                      )}
                      {item.status === 'working' && (
                        <span className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-medium">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          {t.statusWorking}
                          {item.pages > 0
                            ? ` (${t.pageProgress(item.currentPage, item.pages)})`
                            : '...'}
                        </span>
                      )}
                      {item.status === 'done' && (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          {t.statusDone}
                        </span>
                      )}
                      {item.status === 'error' && (
                        <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-medium">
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
                        className="h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.reconvertBtn}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onRemoveItem(item.id)}
                      className="h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-700 dark:hover:text-rose-400 hover:border-rose-200 dark:hover:border-rose-800 text-slate-600 dark:text-slate-300 text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.removeBtn}</span>
                    </button>
                  </div>
                </div>

                {item.status === 'working' && (
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 transition-all duration-200"
                      style={{ width: `${Math.max(8, progressPercent)}%` }}
                    />
                  </div>
                )}

                {item.outputs.length > 0 && (
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-3 grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {item.outputs.map((out, oi) => (
                      <div
                        key={out.id}
                        className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 rounded-xl p-3 flex flex-col justify-between gap-2.5"
                      >
                        <button
                          type="button"
                          onClick={() => onPreviewOutput(item, oi)}
                          className="group relative w-full h-36 bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-700 rounded-lg overflow-hidden flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                        >
                          <img
                            src={out.previewUrl}
                            alt={out.name}
                            referrerPolicy="no-referrer"
                            className="max-h-full max-w-full object-contain transition-transform duration-150 group-hover:scale-[1.03]"
                          />
                          <span className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/35 transition-colors flex items-center justify-center">
                            <span className="opacity-0 group-hover:opacity-100 inline-flex items-center gap-1.5 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm transition-opacity">
                              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                              {t.previewBtn}
                            </span>
                          </span>
                        </button>

                        <div className="flex items-end justify-between gap-2">
                          <div className="min-w-0">
                            <p
                              className="text-xs font-semibold text-slate-900 dark:text-white truncate"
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
                                    ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                                    : 'text-amber-600 dark:text-amber-400 font-semibold'
                                }
                              >
                                {formatBytes(out.bytes.byteLength)}
                              </span>
                              <span
                                aria-hidden="true"
                                className="text-slate-400 dark:text-slate-500"
                              >
                                ·
                              </span>
                              <span className="text-slate-500 dark:text-slate-400">
                                {out.dpi} DPI
                              </span>
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDownloadOutput(out)}
                            className="h-8 px-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1 transition-colors shrink-0 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                          >
                            <Download className="w-3.5 h-3.5" aria-hidden="true" />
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
        <div className="pointer-events-none absolute inset-0 rounded-2xl bg-blue-50/90 dark:bg-slate-900/90 border-2 border-dashed border-blue-600 dark:border-blue-500 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2 text-slate-900 dark:text-white">
            <CloudUpload
              className="w-8 h-8 text-blue-600 dark:text-blue-400"
              aria-hidden="true"
            />
            <span className="text-sm font-semibold">{t.dropOverlayTitle}</span>
          </div>
        </div>
      )}
    </section>
  );
}

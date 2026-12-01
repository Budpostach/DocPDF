import { ShieldCheck, Upload } from 'lucide-react';
import React, { useRef, useState } from 'react';
import { TranslationDict } from '../i18n/translations';
import { ACCEPTED_DOCUMENT_TYPES } from '../services/pdfConverter';
import { ColorMode, ConversionSettings, OutputMode, SizeLimitKb } from '../types/pdf';

interface SettingsPanelProps {
  settings: ConversionSettings;
  onUpdateSettings: (patch: Partial<ConversionSettings>) => void;
  onAddFiles: (files: File[]) => void;
  onConvert: () => void;
  onClear: () => void;
  busy: boolean;
  canConvert: boolean;
  hasItems: boolean;
  t: TranslationDict;
}

export function SettingsPanel({
  settings,
  onUpdateSettings,
  onAddFiles,
  onConvert,
  onClear,
  busy,
  canConvert,
  hasItems,
  t,
}: SettingsPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || busy) return;
    onAddFiles(Array.from(fileList));
  };

  return (
    <aside className="lg:col-span-4 space-y-4">
      {/* Upload Dropzone */}
      <div
        onClick={() => !busy && fileInputRef.current?.click()}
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
        className={`rounded-2xl border-2 border-dashed p-5 transition-colors cursor-pointer ${
          isDragging
            ? 'border-blue-600 bg-blue-50/70'
            : 'border-slate-300 bg-white hover:border-blue-500'
        } ${busy ? 'opacity-60 cursor-not-allowed' : ''}`}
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

        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200/70 flex items-center justify-center text-slate-600 shrink-0">
            <Upload className="w-4 h-4" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs sm:text-sm font-semibold text-slate-900 leading-snug">
              {t.dropTitle}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5 truncate">{t.dropSubtitle}</p>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold shadow-2xs transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {t.chooseFilesBtn}
          </button>
        </div>
      </div>

      {/* Conversion Settings Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-4">
        <h2 className="font-display font-bold text-base text-slate-900">{t.settingsTitle}</h2>

        <div>
          <span className="block text-xs font-semibold text-slate-600 mb-1.5">
            {t.outputModeLabel}
          </span>
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
            {(['split', 'merged'] as OutputMode[]).map((mode) => {
              const active = settings.outputMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  disabled={busy}
                  onClick={() => onUpdateSettings({ outputMode: mode, preset: 'custom' })}
                  className={`px-2.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    active
                      ? 'bg-white text-slate-900 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {mode === 'split' ? t.outputModes.split : t.outputModes.merged}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="size-limit-select"
            className="block text-xs font-semibold text-slate-600 mb-1.5"
          >
            {t.sizeLimitLabel}
          </label>
          <select
            id="size-limit-select"
            disabled={busy}
            value={settings.sizeLimitKb}
            onChange={(e) =>
              onUpdateSettings({
                sizeLimitKb: Number(e.target.value) as SizeLimitKb,
                preset: 'custom',
              })
            }
            className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl px-3 text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 focus:outline-none disabled:opacity-50"
          >
            <option value={490}>{t.sizeLimits[490]}</option>
            <option value={1900}>{t.sizeLimits[1900]}</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="color-mode-select"
            className="block text-xs font-semibold text-slate-600 mb-1.5"
          >
            {t.colorModeLabel}
          </label>
          <select
            id="color-mode-select"
            disabled={busy}
            value={settings.colorMode}
            onChange={(e) =>
              onUpdateSettings({
                colorMode: e.target.value as ColorMode,
                preset: 'custom',
              })
            }
            className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl px-3 text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 focus:outline-none disabled:opacity-50"
          >
            <option value="grayscale">{t.colorModes.grayscale}</option>
            <option value="color">{t.colorModes.color}</option>
          </select>
        </div>

        <dl className="border-t border-slate-100 pt-3.5 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">{t.resolutionLabel}</dt>
            <dd className="font-semibold text-slate-800 tabular-nums">{t.resolutionValue}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">{t.modeRowLabel}</dt>
            <dd className="font-semibold text-slate-800">
              {settings.outputMode === 'split' ? t.outputModeDesc.split : t.outputModeDesc.merged}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">{t.transferLabel}</dt>
            <dd className="font-semibold text-emerald-700">{t.transferValue}</dd>
          </div>
        </dl>

        <div className="flex items-center gap-2.5 pt-1">
          <button
            type="button"
            disabled={!canConvert || busy}
            onClick={onConvert}
            className="flex-1 h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {busy ? t.convertingBtn : t.convertBtn}
          </button>

          <button
            type="button"
            disabled={!hasItems || busy}
            onClick={onClear}
            className="h-10 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {t.clearBtn}
          </button>
        </div>
      </div>

      {/* Security Caption */}
      <div className="flex items-start gap-2 px-1 text-xs text-slate-500 leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
        <span>{t.localSecurityCaption}</span>
      </div>
    </aside>
  );
}

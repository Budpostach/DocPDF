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
    <aside className="lg:col-span-4 space-y-3.5">
      {/* Minimalist Upload Surface */}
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
        className={`rounded-[20px] border border-dashed p-4 transition-all duration-150 cursor-pointer ${
          isDragging
            ? 'border-[#0071E3] bg-[#0071E3]/[0.05] dark:border-[#2997FF] dark:bg-[#2997FF]/[0.08]'
            : 'border-[#D2D2D7] dark:border-white/[0.16] bg-white dark:bg-[#1C1C1E] hover:border-[#0071E3] dark:hover:border-[#2997FF]'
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
          <div className="w-10 h-10 rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] flex items-center justify-center text-[#0071E3] dark:text-[#2997FF] shrink-0">
            <Upload className="w-4 h-4" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] leading-snug">
              {t.dropTitle}
            </p>
            <p className="text-[11px] text-[#6E6E73] dark:text-[#A1A1A6] mt-0.5 truncate">
              {t.dropSubtitle}
            </p>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={(e) => {
              e.stopPropagation();
              fileInputRef.current?.click();
            }}
            className="px-3.5 py-1.5 rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] hover:bg-[#E8E8ED] dark:hover:bg-[#3A3A3C] text-[#1D1D1F] dark:text-[#F5F5F7] text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
          >
            {t.chooseFilesBtn}
          </button>
        </div>
      </div>

      {/* Conversion Settings Card */}
      <div className="bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] rounded-[20px] p-5 space-y-3.5 transition-colors duration-200">
        <h2 className="font-display font-semibold text-[16px] tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7]">
          {t.settingsTitle}
        </h2>

        <div>
          <span className="block text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] mb-2">
            {t.outputModeLabel}
          </span>
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#F5F5F7] dark:bg-[#2C2C2E] rounded-full">
            {(['split', 'merged'] as OutputMode[]).map((mode) => {
              const active = settings.outputMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  disabled={busy}
                  onClick={() => onUpdateSettings({ outputMode: mode, preset: 'custom' })}
                  className={`px-3 py-1.5 text-xs rounded-full transition-all duration-150 whitespace-nowrap cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                    active
                      ? 'bg-white dark:bg-[#3A3A3C] text-[#1D1D1F] dark:text-white font-semibold shadow-2xs'
                      : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-white font-medium'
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
            className="block text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] mb-2"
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
            className="w-full h-10 bg-[#F5F5F7] dark:bg-[#2C2C2E] border border-transparent focus:border-[#0071E3] dark:focus:border-[#2997FF] rounded-xl px-3.5 text-[13px] text-[#1D1D1F] dark:text-[#F5F5F7] focus:ring-2 focus:ring-[#0071E3]/20 focus:outline-none transition-colors disabled:opacity-50"
          >
            <option value={477} className="dark:bg-[#1C1C1E] dark:text-[#F5F5F7]">
              {t.sizeLimits[477]}
            </option>
            <option value={490} className="dark:bg-[#1C1C1E] dark:text-[#F5F5F7]">
              {t.sizeLimits[490]}
            </option>
            <option value={2000} className="dark:bg-[#1C1C1E] dark:text-[#F5F5F7]">
              {t.sizeLimits[2000]}
            </option>
          </select>
        </div>

        <div>
          <label
            htmlFor="color-mode-select"
            className="block text-xs font-medium text-[#6E6E73] dark:text-[#A1A1A6] mb-2"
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
            className="w-full h-10 bg-[#F5F5F7] dark:bg-[#2C2C2E] border border-transparent focus:border-[#0071E3] dark:focus:border-[#2997FF] rounded-xl px-3.5 text-[13px] text-[#1D1D1F] dark:text-[#F5F5F7] focus:ring-2 focus:ring-[#0071E3]/20 focus:outline-none transition-colors disabled:opacity-50"
          >
            <option value="grayscale" className="dark:bg-[#1C1C1E] dark:text-[#F5F5F7]">
              {t.colorModes.grayscale}
            </option>
            <option value="color" className="dark:bg-[#1C1C1E] dark:text-[#F5F5F7]">
              {t.colorModes.color}
            </option>
          </select>
        </div>

        <dl className="border-t border-black/[0.06] dark:border-white/[0.08] pt-3 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#6E6E73] dark:text-[#A1A1A6]">{t.resolutionLabel}</dt>
            <dd className="font-medium text-[#1D1D1F] dark:text-[#F5F5F7] tabular-nums">
              {t.resolutionValue}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#6E6E73] dark:text-[#A1A1A6]">{t.modeRowLabel}</dt>
            <dd className="font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
              {t.outputModeDesc.split}
            </dd>
          </div>
        </dl>

        <div className="flex items-center gap-2.5 pt-1">
          <button
            type="button"
            disabled={!canConvert || busy}
            onClick={onConvert}
            className="flex-1 h-10 px-5 rounded-full bg-[#0071E3] hover:bg-[#0077ED] dark:bg-[#0A84FF] dark:hover:bg-[#409CFF] text-white text-[13px] font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
          >
            {busy ? t.convertingBtn : t.convertBtn}
          </button>

          <button
            type="button"
            disabled={!hasItems || busy}
            onClick={onClear}
            className="h-10 px-4 rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] hover:bg-[#E8E8ED] dark:hover:bg-[#3A3A3C] text-[#1D1D1F] dark:text-[#F5F5F7] text-[13px] font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
          >
            {t.clearBtn}
          </button>
        </div>
      </div>

      {/* Security Caption */}
      <div className="flex items-start gap-2.5 px-2 text-xs text-[#6E6E73] dark:text-[#86868B] leading-relaxed">
        <ShieldCheck
          className="w-4 h-4 text-[#15803D] dark:text-[#30D158] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <span>{t.localSecurityCaption}</span>
      </div>
    </aside>
  );
}

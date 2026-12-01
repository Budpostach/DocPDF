import { useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { PreviewModal } from './components/PreviewModal';
import { QueuePanel } from './components/QueuePanel';
import { SettingsPanel } from './components/SettingsPanel';
import { translations } from './i18n/translations';
import {
  convertPdfDocument,
  downloadAllOutputsAsZip,
  isSupportedDocumentFile,
  revokeItemOutputs,
} from './services/pdfConverter';
import { ConversionSettings, Language, PresetId, QueueItem, ThemeMode } from './types/pdf';

const THEME_STORAGE_KEY = 'docgate_theme';

const PRESET_ORDER: Exclude<PresetId, 'custom'>[] = ['customs_strict', 'bank_split'];

const PRESET_CONFIGS: Record<Exclude<PresetId, 'custom'>, Omit<ConversionSettings, 'preset'>> = {
  customs_strict: {
    outputMode: 'split',
    sizeLimitKb: 490,
    colorMode: 'grayscale',
  },
  bank_split: {
    outputMode: 'split',
    sizeLimitKb: 1900,
    colorMode: 'color',
  },
};

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
  } catch {
    // Ignore storage access restrictions
  }
  return 'light';
}

export default function App() {
  const [lang, setLang] = useState<Language>('ua');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [settings, setSettings] = useState<ConversionSettings>({
    preset: 'customs_strict',
    ...PRESET_CONFIGS.customs_strict,
  });
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [previewTarget, setPreviewTarget] = useState<{ itemId: string; index: number } | null>(
    null,
  );

  const t = translations[lang];

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access restrictions
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang === 'ua' ? 'uk' : 'en';
    document.title =
      lang === 'ua'
        ? 'DocGate PDF — Конвертер документів для банків і митниці'
        : 'DocGate PDF — Bank & Customs PDF Converter';
  }, [lang]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleSelectPreset = (preset: PresetId) => {
    if (busy) return;
    if (preset === 'custom') {
      setSettings((prev) => ({ ...prev, preset: 'custom' }));
      return;
    }
    setSettings({
      preset,
      ...PRESET_CONFIGS[preset],
    });
  };

  const handleUpdateSettings = (patch: Partial<ConversionSettings>) => {
    if (busy) return;
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleAddFiles = (files: File[]) => {
    if (busy) return;
    const validFiles = files.filter(isSupportedDocumentFile);
    if (validFiles.length === 0) return;

    const newItems: QueueItem[] = validFiles.map((file) => ({
      id: `${file.name}_${file.size}_${crypto.randomUUID().slice(0, 8)}`,
      file,
      status: 'wait',
      pages: 0,
      currentPage: 0,
      outputs: [],
      error: '',
    }));

    setQueue((prev) => [...prev, ...newItems]);
  };

  const handleRemoveItem = (id: string) => {
    if (busy) return;
    setQueue((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) revokeItemOutputs(target.outputs);
      return prev.filter((item) => item.id !== id);
    });
    if (previewTarget?.itemId === id) {
      setPreviewTarget(null);
    }
  };

  const handleClearQueue = () => {
    if (busy) return;
    setQueue((prev) => {
      prev.forEach((item) => revokeItemOutputs(item.outputs));
      return [];
    });
    setPreviewTarget(null);
  };

  const runConversionForIds = async (targetIds: Set<string>, activeSettings: ConversionSettings) => {
    setBusy(true);
    try {
      for (const id of targetIds) {
        const currentItem = queue.find((q) => q.id === id);
        if (!currentItem) continue;

        revokeItemOutputs(currentItem.outputs);

        setQueue((prev) =>
          prev.map((q) =>
            q.id === id
              ? { ...q, status: 'working', error: '', currentPage: 0, outputs: [] }
              : q,
          ),
        );

        try {
          const result = await convertPdfDocument(
            currentItem.file,
            activeSettings,
            (currentPage, totalPages) => {
              setQueue((prev) =>
                prev.map((q) =>
                  q.id === id ? { ...q, pages: totalPages, currentPage } : q,
                ),
              );
            },
          );

          setQueue((prev) =>
            prev.map((q) =>
              q.id === id
                ? {
                    ...q,
                    status: 'done',
                    pages: result.totalPages,
                    currentPage: result.totalPages,
                    outputs: result.outputs,
                    usedSettings: activeSettings,
                  }
                : q,
            ),
          );
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          setQueue((prev) =>
            prev.map((q) =>
              q.id === id ? { ...q, status: 'error', error: message } : q,
            ),
          );
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const handleConvertPending = async () => {
    if (busy) return;
    const pendingIds = new Set(queue.filter((q) => q.status !== 'done').map((q) => q.id));
    if (pendingIds.size === 0) return;
    await runConversionForIds(pendingIds, settings);
  };

  const handleReconvertItem = async (id: string) => {
    if (busy) return;
    await runConversionForIds(new Set([id]), settings);
  };

  const handleDownloadAllZip = async () => {
    if (busy) return;
    await downloadAllOutputsAsZip(queue);
  };

  const canConvert = queue.some((item) => item.status !== 'done');
  const previewItem = previewTarget
    ? queue.find((item) => item.id === previewTarget.itemId)
    : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] dark:bg-black text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors duration-200">
      <Header
        lang={lang}
        onLangChange={setLang}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        t={t}
      />

      <main id="converter" className="flex-1 scroll-mt-16">
        {/* Apple-inspired Minimalist Centered Hero & Presets */}
        <section className="bg-white dark:bg-[#0D0D0F] border-b border-black/[0.06] dark:border-white/[0.08] transition-colors duration-200">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-12 pb-10 text-center">
            <h1 className="font-display text-[clamp(1.85rem,3.6vw,2.85rem)] font-semibold tracking-[-0.03em] leading-[1.12] text-[#1D1D1F] dark:text-[#F5F5F7] max-w-3xl mx-auto [text-wrap:balance]">
              {t.heroTitle}
            </h1>
            <p className="mt-3.5 text-[15px] sm:text-[17px] text-[#6E6E73] dark:text-[#A1A1A6] max-w-2xl mx-auto leading-[1.55] font-normal">
              {t.heroSubtitle}
            </p>

            <div className="mt-7 flex flex-col sm:inline-flex sm:flex-row items-center gap-2">
              <span className="text-xs font-medium text-[#86868B] dark:text-[#86868B] px-1">
                {t.presetsLabel}
              </span>
              <div
                className="inline-flex flex-wrap items-center justify-center gap-1 p-1 rounded-full bg-[#F5F5F7] dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08]"
                role="group"
                aria-label={t.presetsLabel}
              >
                {PRESET_ORDER.map((presetId) => {
                  const active = settings.preset === presetId;
                  return (
                    <button
                      key={presetId}
                      type="button"
                      disabled={busy}
                      onClick={() => handleSelectPreset(presetId)}
                      aria-pressed={active}
                      title={t.presets[presetId].hint}
                      className={`px-4 py-1.5 rounded-full text-xs transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                        active
                          ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white font-semibold shadow-2xs'
                          : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-white font-medium'
                      }`}
                    >
                      {t.presets[presetId].label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 2-Column Workspace Canvas */}
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-9 grid lg:grid-cols-12 gap-7 items-start">
          <SettingsPanel
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onAddFiles={handleAddFiles}
            onConvert={handleConvertPending}
            onClear={handleClearQueue}
            busy={busy}
            canConvert={canConvert}
            hasItems={queue.length > 0}
            t={t}
          />

          <QueuePanel
            queue={queue}
            onAddFiles={handleAddFiles}
            onRemoveItem={handleRemoveItem}
            onReconvertItem={handleReconvertItem}
            onPreviewOutput={(item, index) => setPreviewTarget({ itemId: item.id, index })}
            onDownloadAllZip={handleDownloadAllZip}
            busy={busy}
            t={t}
          />
        </div>
      </main>

      <Footer t={t} />

      {previewItem && previewTarget && (
        <PreviewModal
          outputs={previewItem.outputs}
          activeIndex={previewTarget.index}
          onSelectIndex={(index) => setPreviewTarget({ itemId: previewItem.id, index })}
          onClose={() => setPreviewTarget(null)}
          t={t}
        />
      )}
    </div>
  );
}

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

const PRESET_ORDER: PresetId[] = ['customs_strict', 'bank_split', 'custom'];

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
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Header
        lang={lang}
        onLangChange={setLang}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        t={t}
      />

      <main id="converter" className="flex-1 scroll-mt-20">
        {/* Hero & Quick Presets */}
        <div className="bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 transition-colors">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-7">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white max-w-3xl [text-wrap:balance]">
              {t.heroTitle}
            </h1>
            <p className="mt-2.5 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              {t.heroSubtitle}
            </p>

            <div className="mt-5 inline-flex flex-wrap items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 px-1.5">
                {t.presetsLabel}
              </span>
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
                    className={`px-3 py-1.5 rounded-xl text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      active
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold shadow-2xs border border-slate-200/80 dark:border-slate-700'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/60 font-medium'
                    }`}
                  >
                    {t.presets[presetId].label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 2-Column Converter Workspace */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 grid lg:grid-cols-12 gap-6 items-start">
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

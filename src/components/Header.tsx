import { Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { TranslationDict } from '../i18n/translations';
import { Language, ThemeMode } from '../types/pdf';

interface HeaderProps {
  lang: Language;
  onLangChange: (lang: Language) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  t: TranslationDict;
}

export function Header({ lang, onLangChange, theme, onToggleTheme, t }: HeaderProps) {
  const [logoError, setLogoError] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#converter"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
        >
          {!logoError ? (
            <span className="w-8 h-8 rounded-lg bg-white p-0.5 border border-slate-200/80 dark:border-slate-700 inline-flex items-center justify-center overflow-hidden shrink-0">
              <img
                src="/BP_logo.jpg"
                alt={t.brandName}
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="w-full h-full object-contain rounded-sm"
              />
            </span>
          ) : (
            <svg
              width="30"
              height="30"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="32" height="32" rx="8" fill="#EFF6FF" />
              <path
                d="M9 7.5H18.5L23.5 12.5V24.5H9V7.5Z"
                fill="#FFFFFF"
                stroke="#2563EB"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M18.5 7.5V12.5H23.5"
                fill="#FEF3C7"
                stroke="#F59E0B"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M12.5 16.5H19.5M12.5 20H17.5"
                stroke="#2563EB"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          )}
          <span>{t.brandName}</span>
        </a>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-pressed={theme === 'dark'}
            aria-label={theme === 'light' ? t.darkThemeLabel : t.lightThemeLabel}
            title={theme === 'light' ? t.darkThemeLabel : t.lightThemeLabel}
            className="h-9 px-3 rounded-xl border border-slate-200/80 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-800 hover:bg-slate-200/70 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {theme === 'light' ? (
              <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Sun className="w-3.5 h-3.5 shrink-0 text-amber-400" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {theme === 'light' ? t.darkThemeLabel : t.lightThemeLabel}
            </span>
          </button>

          <div
            className="inline-flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-xl shrink-0"
            role="group"
            aria-label="Language"
          >
            <button
              type="button"
              onClick={() => onLangChange('ua')}
              aria-pressed={lang === 'ua'}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                lang === 'ua'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              UA
            </button>
            <button
              type="button"
              onClick={() => onLangChange('en')}
              aria-pressed={lang === 'en'}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                lang === 'en'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

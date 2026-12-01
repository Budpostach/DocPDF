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
    <header className="sticky top-0 z-30 bg-[#FBFBFD]/80 dark:bg-[#161617]/80 backdrop-blur-xl border-b border-black/[0.06] dark:border-white/[0.08] transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-14 flex items-center justify-between gap-8">
        <a
          href="#converter"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2.5 font-display text-[15px] font-semibold tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] rounded-lg"
        >
          {!logoError ? (
            <span className="w-7 h-7 rounded-lg bg-white p-0.5 border border-black/[0.08] dark:border-white/[0.12] inline-flex items-center justify-center overflow-hidden shrink-0">
              <img
                src="/BP_logo.jpg"
                alt={t.brandName}
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="w-full h-full object-contain rounded-[5px]"
              />
            </span>
          ) : (
            <svg
              width="28"
              height="28"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="32" height="32" rx="8" fill="#F5F5F7" />
              <path
                d="M9 7.5H18.5L23.5 12.5V24.5H9V7.5Z"
                fill="#FFFFFF"
                stroke="#0071E3"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M18.5 7.5V12.5H23.5"
                fill="#E8F2FF"
                stroke="#0071E3"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M12.5 16.5H19.5M12.5 20H17.5"
                stroke="#1D1D1F"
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
            className="h-8 px-3 rounded-full bg-black/[0.04] dark:bg-white/[0.08] hover:bg-black/[0.08] dark:hover:bg-white/[0.14] text-[#1D1D1F] dark:text-[#F5F5F7] text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
          >
            {theme === 'light' ? (
              <Moon className="w-3.5 h-3.5 text-[#6E6E73] shrink-0" aria-hidden="true" />
            ) : (
              <Sun className="w-3.5 h-3.5 text-[#FFD60A] shrink-0" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {theme === 'light' ? t.darkThemeLabel : t.lightThemeLabel}
            </span>
          </button>

          <div
            className="inline-flex items-center p-0.5 bg-black/[0.04] dark:bg-white/[0.08] rounded-full shrink-0"
            role="group"
            aria-label="Language"
          >
            <button
              type="button"
              onClick={() => onLangChange('ua')}
              aria-pressed={lang === 'ua'}
              className={`px-3 py-1 text-xs font-medium rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                lang === 'ua'
                  ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white shadow-2xs font-semibold'
                  : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-white'
              }`}
            >
              UA
            </button>
            <button
              type="button"
              onClick={() => onLangChange('en')}
              aria-pressed={lang === 'en'}
              className={`px-3 py-1 text-xs font-medium rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] ${
                lang === 'en'
                  ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white shadow-2xs font-semibold'
                  : 'text-[#6E6E73] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-white'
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

import { TranslationDict } from '../i18n/translations';
import { Language } from '../types/pdf';

interface HeaderProps {
  lang: Language;
  onLangChange: (lang: Language) => void;
  t: TranslationDict;
}

export function Header({ lang, onLangChange, t }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#converter"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
        >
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
          <span>{t.brandName}</span>
        </a>

        <div
          className="inline-flex items-center p-0.5 bg-slate-100 border border-slate-200/80 rounded-xl shrink-0"
          role="group"
          aria-label="Language"
        >
          <button
            type="button"
            onClick={() => onLangChange('ua')}
            aria-pressed={lang === 'ua'}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              lang === 'ua'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:text-slate-900'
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
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            EN
          </button>
        </div>
      </div>
    </header>
  );
}

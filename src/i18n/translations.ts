import { Language, PresetId } from '../types/pdf';

export interface TranslationDict {
  brandName: string;
  navConverter: string;
  navStandards: string;
  navPrivacy: string;
  heroTitle: string;
  heroSubtitle: string;
  darkThemeLabel: string;
  lightThemeLabel: string;
  backToFilesBtn: string;
  workspaceTrailRoot: string;
  workspaceTrailActive: string;
  localBanner: string;
  localSecurityCaption: string;
  presetsLabel: string;
  presets: Record<
    PresetId,
    {
      label: string;
      hint: string;
    }
  >;
  dropTitle: string;
  dropSubtitle: string;
  chooseFilesBtn: string;
  addFilesBtn: string;
  searchPlaceholder: string;
  clearSearchLabel: string;
  viewListLabel: string;
  viewGridLabel: string;
  dropOverlayTitle: string;
  localBadge: string;
  settingsTitle: string;
  outputModeLabel: string;
  outputModes: {
    split: string;
    merged: string;
  };
  outputModeDesc: {
    split: string;
    merged: string;
  };
  resolutionLabel: string;
  resolutionValue: string;
  modeRowLabel: string;
  transferLabel: string;
  transferValue: string;
  sizeLimitLabel: string;
  sizeLimits: {
    477: string;
    490: string;
    2000: string;
  };
  colorModeLabel: string;
  colorModes: {
    grayscale: string;
    color: string;
  };
  convertBtn: string;
  convertingBtn: string;
  clearBtn: string;
  queueTitle: string;
  downloadAllBtn: string;
  filterAll: string;
  filterPending: string;
  filterDone: string;
  emptyTitle: string;
  emptyBody: string;
  emptyCta: string;
  noSearchResults: string;
  statusWait: string;
  statusWorking: string;
  statusDone: string;
  statusError: string;
  pagesLabel: string;
  pageShort: string;
  mergedLabel: string;
  allPagesLabel: string;
  pageProgress: (current: number, total: number) => string;
  withinLimitLabel: string;
  overLimitLabel: string;
  savedLabel: string;
  compressionLabel: (pct: number) => string;
  previewBtn: string;
  downloadBtn: string;
  removeBtn: string;
  reconvertBtn: string;
  closeBtn: string;
  prevPageBtn: string;
  nextPageBtn: string;
  outputsCount: (n: number) => string;
  statsFiles: (n: number) => string;
  statsPages: (n: number) => string;
  standardsTitle: string;
  standardsSubtitle: string;
  standardsCols: {
    portal: string;
    limit: string;
    mode: string;
    notes: string;
  };
  standardsRows: Array<{
    portal: string;
    limit: string;
    mode: string;
    notes: string;
  }>;
  privacyTitle: string;
  privacySubtitle: string;
  privacyPoints: Array<{
    title: string;
    desc: string;
  }>;
  footerCopy: string;
  footerNote: string;
}

export const translations: Record<Language, TranslationDict> = {
  ua: {
    brandName: 'DocGate PDF',
    navConverter: 'Конвертер',
    navStandards: 'Вимоги банків і митниці',
    navPrivacy: 'Безпека даних',
    heroTitle: 'Підготовка PDF-документів для банків та митниці',
    heroSubtitle:
      'Посторінковий поділ, автоматичний підбір DPI під суворі ліміти розміру та підсилення контрасту для печаток — локально у вашому браузері.',
    darkThemeLabel: 'Темна тема',
    lightThemeLabel: 'Світла тема',
    backToFilesBtn: 'До файлів',
    workspaceTrailRoot: 'Конвертер',
    workspaceTrailActive: 'PDF · Word · Excel',
    localBanner: 'Обробка відбувається локально у браузері — файли не завантажуються на сервер',
    localSecurityCaption:
      'Обробка локально в оперативній пам’яті браузера. Документи нікуди не передаються.',
    presetsLabel: 'Швидкі профілі:',
    presets: {
      customs_strict: {
        label: 'Митниця · ≤ 490 КБ',
        hint: 'Посторінково, Grayscale',
      },
      bank_split: {
        label: 'Банк · ≤ 2000 КБ',
        hint: 'Посторінково, Колір',
      },
      '1c_strict': {
        label: '1С · ≤ 477 КБ',
        hint: 'Посторінково, Grayscale',
      },
      custom: {
        label: 'Власні параметри',
        hint: 'Ручні налаштування',
      },
    },
    dropTitle: 'Оберіть PDF, DOC, DOCX, Excel або перетягніть сюди',
    dropSubtitle: 'Контракти, інвойси, специфікації, ВМД, банківські виписки',
    chooseFilesBtn: 'Обрати файли',
    addFilesBtn: 'Додати',
    searchPlaceholder: 'Пошук за назвою',
    clearSearchLabel: 'Очистити пошук',
    viewListLabel: 'Список',
    viewGridLabel: 'Плитка',
    dropOverlayTitle: 'Відпустіть файли для додавання в чергу',
    localBadge: '0 байт передано на сервер. Усе працює локально у вашому браузері.',
    settingsTitle: 'Параметри конвертації',
    outputModeLabel: 'Формат виводу',
    outputModes: {
      split: 'Посторінково',
      merged: 'Єдиний PDF',
    },
    outputModeDesc: {
      split: 'Кожна сторінка = 1 PDF',
      merged: 'Весь документ = 1 PDF',
    },
    resolutionLabel: 'Роздільна здатність',
    resolutionValue: 'Автопідбір 300 → 50 DPI',
    modeRowLabel: 'Режим',
    transferLabel: 'Передача даних',
    transferValue: '0 байт на сервер',
    sizeLimitLabel: 'Ліміт розміру файлу',
    sizeLimits: {
      477: 'До 477 КБ · 1С',
      490: 'До 490 КБ · Митниця',
      2000: 'До 2000 КБ · Банк',
    },
    colorModeLabel: 'Колірна схема',
    colorModes: {
      grayscale: 'Чорно-білий (Grayscale)',
      color: 'Кольоровий (зберегти колір)',
    },
    convertBtn: 'Конвертувати документи',
    convertingBtn: 'Обробка...',
    clearBtn: 'Очистити',
    queueTitle: 'Черга документів та результати',
    downloadAllBtn: 'Завантажити все (ZIP)',
    filterAll: 'Усі файли',
    filterPending: 'У черзі',
    filterDone: 'Готові',
    emptyTitle: 'Черга порожня',
    emptyBody:
      'Додайте один або кілька PDF, Word чи Excel файлів. Для митниці рекомендуємо ліміт 490 КБ, для банків — до 1.9 МБ.',
    emptyCta: 'Обрати файли',
    noSearchResults: 'За вашим запитом файлів не знайдено.',
    statusWait: 'У черзі',
    statusWorking: 'Обробка',
    statusDone: 'Готово',
    statusError: 'Помилка',
    pagesLabel: 'Сторінок',
    pageShort: 'Стор.',
    mergedLabel: 'Весь файл',
    allPagesLabel: 'стор.',
    pageProgress: (current, total) => `${current} з ${total}`,
    withinLimitLabel: 'У межах ліміту',
    overLimitLabel: 'Понад ліміт',
    savedLabel: 'економії',
    compressionLabel: (pct) => `-${pct}% стиснення`,
    previewBtn: 'Перегляд',
    downloadBtn: 'Завантажити',
    removeBtn: 'Видалити',
    reconvertBtn: 'Переконвертувати',
    closeBtn: 'Закрити',
    prevPageBtn: 'Попередня',
    nextPageBtn: 'Наступна',
    outputsCount: (n) => `${n} PDF`,
    statsFiles: (n) => `${n} файл(ів)`,
    statsPages: (n) => `${n} стор.`,
    standardsTitle: 'Типові вимоги банків і митних систем',
    standardsSubtitle: 'Орієнтовні технічні обмеження для подання сканованих та електронних PDF-документів.',
    standardsCols: {
      portal: 'Система / Призначення',
      limit: 'Ліміт',
      mode: 'Рекомендований режим',
      notes: 'Примітки',
    },
    standardsRows: [
      {
        portal: 'ДМСУ · Єдине вікно / Митниця',
        limit: '≤ 490 КБ',
        mode: 'Посторінково · Grayscale',
        notes: 'Автоматичний підбір DPI (300 → 50) зберігає читабельність номерів ВМД та інвойсів.',
      },
      {
        portal: 'Банківський валютний контроль',
        limit: '≤ 1.9 – 4.5 МБ',
        mode: 'Єдиний PDF або сторінки · Контраст',
        notes: 'Контракти, інвойси, специфікації та СМР із чіткими печатками й підписами.',
      },
      {
        portal: 'Вчасно / M.E.Doc / Клієнт-Банк',
        limit: '≤ 950 КБ – 1.9 МБ',
        mode: 'Єдиний PDF · Контрастний скан',
        notes: 'Зменшує вагу багатосторінкових документів у 3–8 разів без втрати якості тексту.',
      },
    ],
    privacyTitle: 'Безпека даних',
    privacySubtitle: 'Усі операції з документами виконуються виключно локально на вашому пристрої.',
    privacyPoints: [
      {
        title: 'Локальна обробка',
        desc: 'Рендеринг PDF (PDF.js), Word (DOC/DOCX → PDF → JPEG → PDF) і Excel (Excel → PDF → JPEG → PDF) виконується виключно у браузері.',
      },
      {
        title: 'Без завантаження на сервер',
        desc: 'Жоден інвойс, контракт чи митна декларація не покидає ваш пристрій.',
      },
      {
        title: 'Автономні ресурси',
        desc: 'Таблиці кодувань CMap і стандартні шрифти підключаються локально з цього домену.',
      },
    ],
    footerCopy: 'DocGate PDF',
    footerNote: 'Локальний конвертер документів (UA / EN)',
  },
  en: {
    brandName: 'DocGate PDF',
    navConverter: 'Converter',
    navStandards: 'Bank & Customs Limits',
    navPrivacy: 'Data Privacy',
    heroTitle: 'Bank & Customs PDF Document Preparation',
    heroSubtitle:
      'Page splitting, adaptive DPI sizing for strict file limits, and contrast enhancement for stamps — processed locally in your browser.',
    darkThemeLabel: 'Dark theme',
    lightThemeLabel: 'Light theme',
    backToFilesBtn: 'Back to Files',
    workspaceTrailRoot: 'Converter',
    workspaceTrailActive: 'PDF · Word · Excel',
    localBanner: '100% browser-local processing — your files never leave this device',
    localSecurityCaption:
      'Processed locally in browser memory. Documents are never transmitted anywhere.',
    presetsLabel: 'Quick presets:',
    presets: {
      customs_strict: {
        label: 'Customs · ≤ 490 KB',
        hint: 'Split pages, Grayscale',
      },
      bank_split: {
        label: 'Bank · ≤ 2000 KB',
        hint: 'Split pages, Color',
      },
      '1c_strict': {
        label: '1C · ≤ 477 KB',
        hint: 'Split pages, Grayscale',
      },
      custom: {
        label: 'Custom settings',
        hint: 'Manual settings',
      },
    },
    dropTitle: 'Choose PDF, DOC, DOCX, Excel or drag and drop here',
    dropSubtitle: 'Contracts, invoices, packing lists, customs declarations, bank statements',
    chooseFilesBtn: 'Select files',
    addFilesBtn: 'Add Files',
    searchPlaceholder: 'Search by filename',
    clearSearchLabel: 'Clear search',
    viewListLabel: 'List view',
    viewGridLabel: 'Grid view',
    dropOverlayTitle: 'Drop files to add to the queue',
    localBadge: '0 bytes uploaded. Everything runs locally in your browser.',
    settingsTitle: 'Conversion Settings',
    outputModeLabel: 'Output Mode',
    outputModes: {
      split: 'Split pages',
      merged: 'Single PDF',
    },
    outputModeDesc: {
      split: 'Each page = 1 PDF',
      merged: 'Whole document = 1 PDF',
    },
    resolutionLabel: 'Resolution',
    resolutionValue: 'Auto-fit 300 → 50 DPI',
    modeRowLabel: 'Mode',
    transferLabel: 'Data transfer',
    transferValue: '0 bytes uploaded',
    sizeLimitLabel: 'File Size Limit',
    sizeLimits: {
      477: 'Up to 477 KB · 1C',
      490: 'Up to 490 KB · Customs',
      2000: 'Up to 2000 KB · Bank',
    },
    colorModeLabel: 'Color Mode',
    colorModes: {
      grayscale: 'Grayscale (B&W)',
      color: 'Full Color (keep original)',
    },
    convertBtn: 'Convert documents',
    convertingBtn: 'Processing...',
    clearBtn: 'Clear',
    queueTitle: 'Document Queue & Results',
    downloadAllBtn: 'Download all (ZIP)',
    filterAll: 'All files',
    filterPending: 'Queued',
    filterDone: 'Ready',
    emptyTitle: 'Queue is empty',
    emptyBody:
      'Add one or more PDF, Word, or Excel files. For customs we recommend the 490 KB limit; for banks, up to 1.9 MB.',
    emptyCta: 'Select files',
    noSearchResults: 'No files match your search.',
    statusWait: 'Queued',
    statusWorking: 'Processing',
    statusDone: 'Ready',
    statusError: 'Error',
    pagesLabel: 'Pages',
    pageShort: 'Page',
    mergedLabel: 'Full file',
    allPagesLabel: 'pages',
    pageProgress: (current, total) => `${current} of ${total}`,
    withinLimitLabel: 'Within limit',
    overLimitLabel: 'Over limit',
    savedLabel: 'saved',
    compressionLabel: (pct) => `-${pct}% compressed`,
    previewBtn: 'Preview',
    downloadBtn: 'Download',
    removeBtn: 'Remove',
    reconvertBtn: 'Reconvert',
    closeBtn: 'Close',
    prevPageBtn: 'Previous',
    nextPageBtn: 'Next',
    outputsCount: (n) => `${n} PDF`,
    statsFiles: (n) => `${n} file(s)`,
    statsPages: (n) => `${n} page(s)`,
    standardsTitle: 'Typical Bank & Customs PDF Requirements',
    standardsSubtitle: 'Reference technical limits for submitting scanned and electronic PDF documents.',
    standardsCols: {
      portal: 'Portal / Use Case',
      limit: 'Limit',
      mode: 'Recommended Mode',
      notes: 'Notes',
    },
    standardsRows: [
      {
        portal: 'Customs Single Window (e-Customs)',
        limit: '≤ 490 KB',
        mode: 'Split Pages · Grayscale',
        notes: 'Adaptive 300 → 50 DPI keeps declaration numbers and HS codes sharp.',
      },
      {
        portal: 'Bank FX & Trade Control',
        limit: '≤ 1.9 – 4.5 MB',
        mode: 'Single PDF or Split · Contrast',
        notes: 'Contracts, invoices, packing lists, and CMRs with clear stamps and signatures.',
      },
      {
        portal: 'Corporate Client-Bank & E-Doc',
        limit: '≤ 950 KB – 1.9 MB',
        mode: 'Single PDF · High-Contrast Scan',
        notes: 'Reduces multi-page scan file sizes by 3–8x while maintaining crisp text.',
      },
    ],
    privacyTitle: 'Data Privacy',
    privacySubtitle: 'All document operations run strictly locally inside your browser.',
    privacyPoints: [
      {
        title: 'Local Browser Execution',
        desc: 'PDF rendering (PDF.js), Word (DOC/DOCX → PDF → JPEG → PDF), and Excel (Excel → PDF → JPEG → PDF) run strictly inside browser memory.',
      },
      {
        title: 'Zero Server Uploads',
        desc: 'No invoice, contract, or customs declaration ever leaves your device.',
      },
      {
        title: 'Self-Hosted Assets',
        desc: 'CMap tables and standard PDF fonts load locally from this origin.',
      },
    ],
    footerCopy: 'DocGate PDF',
    footerNote: 'Local Document Converter (UA / EN)',
  },
};

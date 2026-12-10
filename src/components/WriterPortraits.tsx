import type { ReactNode } from 'react';

export interface FamousAuthorMeta {
  id: string;
  name: string;
  subtitle: string;
  era: string;
  accentFrom: string;
  accentTo: string;
}

export const FAMOUS_WRITERS: FamousAuthorMeta[] = [
  {
    id: 'basheer',
    name: 'വൈക്കം മുഹമ്മദ് ബഷീർ',
    subtitle: 'ബേപ്പൂർ സുൽത്താൻ · നോവൽ & ചെറുകഥ',
    era: '1908 – 1994',
    accentFrom: '#059669',
    accentTo: '#0f766e',
  },
  {
    id: 'kunjunni',
    name: 'കുഞ്ഞുണ്ണി മാഷ്',
    subtitle: 'കുട്ടികളുടെ പ്രിയകവി · നുറുങ്ങുകവിതകൾ',
    era: '1927 – 2006',
    accentFrom: '#d97706',
    accentTo: '#b45309',
  },
  {
    id: 'onv',
    name: 'ഒ.എൻ.വി. കുറുപ്പ്',
    subtitle: 'ജ്ഞാനപീഠ ജേതാവ് · മഹാകവി',
    era: '1931 – 2016',
    accentFrom: '#2563eb',
    accentTo: '#1d4ed8',
  },
  {
    id: 'sugathakumari',
    name: 'സുഗതകുമാരി',
    subtitle: 'കവയിത്രി & പരിസ്ഥിതി പ്രവർത്തക',
    era: '1934 – 2020',
    accentFrom: '#16a34a',
    accentTo: '#15803d',
  },
  {
    id: 'tagore',
    name: 'രബീന്ദ്രനാഥ ടാഗോർ',
    subtitle: 'നോബൽ ജേതാവ് · വിശ്വകവി',
    era: '1861 – 1941',
    accentFrom: '#7c3aed',
    accentTo: '#5b21b6',
  },
  {
    id: 'changampuzha',
    name: 'ചങ്ങമ്പുഴ കൃഷ്ണപിള്ള',
    subtitle: 'കാല്പനിക കവി · രമണൻ',
    era: '1911 – 1948',
    accentFrom: '#0284c7',
    accentTo: '#0369a1',
  },
  {
    id: 'kamala',
    name: 'മാധവിക്കുട്ടി (കമല സുരയ്യ)',
    subtitle: 'മലയാളം & ഇംഗ്ലീഷ് കഥാകാരി',
    era: '1934 – 2009',
    accentFrom: '#db2777',
    accentTo: '#be185d',
  },
  {
    id: 'vallathol',
    name: 'വള്ളത്തോൾ നാരായണമേനോൻ',
    subtitle: 'മഹാകവി · കലാമണ്ഡലം സ്ഥാപകൻ',
    era: '1878 – 1958',
    accentFrom: '#ea580c',
    accentTo: '#c2410c',
  },
  {
    id: 'kumaranasan',
    name: 'മഹാകവി കുമാരനാശാൻ',
    subtitle: 'നവോത്ഥാന കവി · വീണപൂവ്',
    era: '1873 – 1924',
    accentFrom: '#4f46e5',
    accentTo: '#3730a3',
  },
  {
    id: 'mt',
    name: 'എം.ടി. വാസുദേവൻ നായർ',
    subtitle: 'ജ്ഞാനപീഠ ജേതാവ് · കഥാകാരൻ',
    era: '1933 – 2024',
    accentFrom: '#0d9488',
    accentTo: '#0f766e',
  },
  {
    id: 'kids_team',
    name: 'ബാലവേദി സ്റ്റോറി ക്ലബ്ബ്',
    subtitle: 'കുട്ടികളുടെ കഥ & കാർട്ടൂൺ',
    era: 'Kids & Cartoons',
    accentFrom: '#f59e0b',
    accentTo: '#ea580c',
  },
];

function getPortraitGraphic(authorId?: string): ReactNode {
  switch (authorId) {
    case 'basheer':
      // Warm Kerala writer portrait with spectacles, cap/turban motif, and mangosteen leaf
      return (
        <>
          <circle cx="50" cy="44" r="18" fill="#f3c6a5" />
          <path d="M31 37c2-11 36-11 38 0-8-4-30-4-38 0z" fill="#e2e8f0" />
          <circle cx="43" cy="43" r="4.5" fill="none" stroke="#1e293b" strokeWidth="1.8" />
          <circle cx="57" cy="43" r="4.5" fill="none" stroke="#1e293b" strokeWidth="1.8" />
          <line x1="47.5" y1="43" x2="52.5" y2="43" stroke="#1e293b" strokeWidth="1.8" />
          <path d="M40 53c4 4 16 4 20 0" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M26 88c2-17 46-17 48 0z" fill="#f8fafc" />
          <path d="M74 22c5 1 8 6 5 11-5 0-8-5-5-11z" fill="#86efac" />
        </>
      );
    case 'kunjunni':
      // Friendly elder mentor portrait with glasses, joyful smile, and book
      return (
        <>
          <circle cx="50" cy="43" r="17" fill="#f5cba7" />
          <path d="M33 39c0-11 34-11 34 0-5-5-29-5-34 0z" fill="#f1f5f9" />
          <circle cx="44" cy="42" r="4.2" fill="none" stroke="#0f172a" strokeWidth="1.7" />
          <circle cx="56" cy="42" r="4.2" fill="none" stroke="#0f172a" strokeWidth="1.7" />
          <path d="M45 50c3 3 7 3 10 0" stroke="#7c2d12" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M27 88c2-18 44-18 46 0z" fill="#fef3c7" />
          <rect x="64" y="62" width="16" height="12" rx="2" fill="#38bdf8" stroke="#fff" strokeWidth="1.2" />
        </>
      );
    case 'onv':
      // Classic Malayalam poet portrait with glasses, flowing white hair, and quill
      return (
        <>
          <circle cx="50" cy="43" r="17" fill="#eec09b" />
          <path d="M31 41c-2-14 40-14 38 0-6-8-32-8-38 0z" fill="#f8fafc" />
          <circle cx="44" cy="43" r="4" fill="none" stroke="#1e293b" strokeWidth="1.7" />
          <circle cx="56" cy="43" r="4" fill="none" stroke="#1e293b" strokeWidth="1.7" />
          <path d="M46 51c3 2 5 2 8 0" stroke="#7c2d12" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M27 88c3-16 43-16 46 0z" fill="#e0f2fe" />
          <path d="M74 66l9-18" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
    case 'sugathakumari':
      // Dignified poetess & environmentalist portrait with silver bun & leaf motif
      return (
        <>
          <circle cx="50" cy="24" r="8" fill="#e2e8f0" />
          <circle cx="50" cy="43" r="17" fill="#f3c6a5" />
          <path d="M33 41c2-11 32-11 34 0-7-6-27-6-34 0z" fill="#f1f5f9" />
          <circle cx="44" cy="43" r="1.8" fill="#1e293b" />
          <circle cx="56" cy="43" r="1.8" fill="#1e293b" />
          <circle cx="50" cy="36" r="1.6" fill="#dc2626" />
          <path d="M45 50c3 2.5 7 2.5 10 0" stroke="#991b1b" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M26 88c3-17 45-17 48 0z" fill="#dcfce7" />
          <path d="M28 60c6 10 14 20 22 28" stroke="#16a34a" strokeWidth="3" fill="none" />
        </>
      );
    case 'tagore':
      // Iconic flowing beard & robe portrait
      return (
        <>
          <circle cx="50" cy="41" r="16" fill="#f4cbb2" />
          <path d="M32 39c0-13 36-13 36 0-7-6-29-6-36 0z" fill="#f8fafc" />
          <path d="M36 47c0 17 28 17 28 0-4 8-24 8-28 0z" fill="#f8fafc" />
          <circle cx="44" cy="41" r="1.8" fill="#1e293b" />
          <circle cx="56" cy="41" r="1.8" fill="#1e293b" />
          <path d="M26 88c2-18 46-18 48 0z" fill="#ede9fe" />
        </>
      );
    case 'kamala':
      // Graceful literary portrait with traditional sari & bindi
      return (
        <>
          <circle cx="50" cy="43" r="17" fill="#f3c6a5" />
          <path d="M32 45c0-15 36-15 36 0-5-8-31-8-36 0z" fill="#1e293b" />
          <circle cx="44" cy="43" r="1.8" fill="#1e293b" />
          <circle cx="56" cy="43" r="1.8" fill="#1e293b" />
          <circle cx="50" cy="36" r="2" fill="#e11d48" />
          <path d="M45 51c3 2.5 7 2.5 10 0" stroke="#be123c" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M25 88c3-18 47-18 50 0z" fill="#fce7f3" />
          <path d="M27 88l22-18 18 18" stroke="#db2777" strokeWidth="2.5" fill="none" />
        </>
      );
    case 'changampuzha':
      // Romantic poet with flute/lyrical note motif
      return (
        <>
          <circle cx="50" cy="43" r="17" fill="#f2c4a2" />
          <path d="M33 38c3-12 31-12 34 0-8-5-26-5-34 0z" fill="#0f172a" />
          <circle cx="44" cy="43" r="1.8" fill="#1e293b" />
          <circle cx="56" cy="43" r="1.8" fill="#1e293b" />
          <path d="M45 51c3 2 7 2 10 0" stroke="#7c2d12" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M26 88c3-17 45-17 48 0z" fill="#e0f2fe" />
          <circle cx="76" cy="28" r="3" fill="#fde047" />
          <path d="M79 28v-11l7-2" stroke="#fde047" strokeWidth="2" fill="none" />
        </>
      );
    case 'vallathol':
      // Mahakavi with classic Kerala forehead chandanam & silver hair
      return (
        <>
          <circle cx="50" cy="43" r="17" fill="#ecc09e" />
          <path d="M33 38c3-11 31-11 34 0-7-5-27-5-34 0z" fill="#e2e8f0" />
          <line x1="44" y1="35" x2="56" y2="35" stroke="#fef3c7" strokeWidth="2" strokeLinecap="round" />
          <circle cx="44" cy="43" r="1.8" fill="#1e293b" />
          <circle cx="56" cy="43" r="1.8" fill="#1e293b" />
          <path d="M45 51c3 2 7 2 10 0" stroke="#7c2d12" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M26 88c3-17 45-17 48 0z" fill="#ffedd5" />
        </>
      );
    case 'kumaranasan':
      // Renaissance poet with classic turban / sage expression
      return (
        <>
          <circle cx="50" cy="44" r="16" fill="#ecc09e" />
          <path d="M29 36c3-13 39-13 42 0-6-3-36-3-42 0z" fill="#f8fafc" />
          <circle cx="44" cy="44" r="1.8" fill="#1e293b" />
          <circle cx="56" cy="44" r="1.8" fill="#1e293b" />
          <path d="M45 52c3 2 7 2 10 0" stroke="#7c2d12" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M26 88c3-17 45-17 48 0z" fill="#e0e7ff" />
        </>
      );
    case 'mt':
      // Celebrated novelist with sleek glasses & serene expression
      return (
        <>
          <circle cx="50" cy="43" r="17" fill="#eec19e" />
          <path d="M33 37c3-10 31-10 34 0-6-4-28-4-34 0z" fill="#cbd5e1" />
          <rect x="38" y="39" width="10" height="7" rx="2" fill="none" stroke="#0f172a" strokeWidth="1.8" />
          <rect x="52" y="39" width="10" height="7" rx="2" fill="none" stroke="#0f172a" strokeWidth="1.8" />
          <line x1="48" y1="42" x2="52" y2="42" stroke="#0f172a" strokeWidth="1.8" />
          <path d="M45 52c3 2 7 2 10 0" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M26 88c3-17 45-17 48 0z" fill="#ccfbf1" />
        </>
      );
    case 'kids_team':
    default:
      // Cheerful storybook owl / cartoon mascot with open book
      return (
        <>
          <circle cx="50" cy="44" r="18" fill="#fbbf24" />
          <circle cx="43" cy="42" r="5" fill="#fff" />
          <circle cx="57" cy="42" r="5" fill="#fff" />
          <circle cx="43" cy="42" r="2.2" fill="#0f172a" />
          <circle cx="57" cy="42" r="2.2" fill="#0f172a" />
          <polygon points="47,47 53,47 50,53" fill="#ea580c" />
          <path d="M30 88c3-16 37-16 40 0z" fill="#34d399" />
          <rect x="38" y="66" width="24" height="12" rx="2" fill="#fff" />
        </>
      );
  }
}

export function WriterPortrait({
  authorId,
  authorName,
  size = 'md',
}: {
  authorId?: string;
  authorName: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const meta = FAMOUS_WRITERS.find((w) => w.id === authorId) || FAMOUS_WRITERS[FAMOUS_WRITERS.length - 1];
  const dims =
    size === 'sm' ? 'w-11 h-11' : size === 'lg' ? 'w-20 h-20' : 'w-14 h-14';
  const gradId = `portrait-grad-${meta.id}-${size}`;

  return (
    <div
      className={`${dims} rounded-xl overflow-hidden shrink-0 border border-white/25 shadow-sm`}
      title={authorName}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full" role="img" aria-label={authorName}>
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={meta.accentFrom} />
            <stop offset="100%" stopColor={meta.accentTo} />
          </linearGradient>
        </defs>
        <rect width="100" height="100" fill={`url(#${gradId})`} />
        <circle cx="84" cy="18" r="14" fill="white" fillOpacity="0.1" />
        {getPortraitGraphic(authorId)}
      </svg>
    </div>
  );
}

export function KidsCartoonArtwork({ sceneId }: { sceneId?: string }) {
  if (sceneId === 'tortoise_hare') {
    return (
      <svg viewBox="0 0 320 140" className="w-full h-36 rounded-lg bg-sky-100 dark:bg-sky-950/50">
        <rect width="320" height="140" fill="#bae6fd" />
        <rect y="95" width="320" height="45" fill="#4ade80" />
        <circle cx="275" cy="30" r="16" fill="#facc15" />
        {/* Happy Tortoise crossing finish line */}
        <ellipse cx="220" cy="98" rx="24" ry="15" fill="#15803d" />
        <circle cx="246" cy="95" r="7" fill="#86efac" />
        <circle cx="248" cy="93" r="1.5" fill="#0f172a" />
        <rect x="260" y="64" width="4" height="38" fill="#1e293b" />
        <rect x="264" y="64" width="22" height="14" fill="#ef4444" />
        {/* Sleeping Rabbit under tree */}
        <ellipse cx="78" cy="100" rx="18" ry="11" fill="#f8fafc" />
        <ellipse cx="90" cy="84" rx="4" ry="11" fill="#f8fafc" />
        <ellipse cx="82" cy="84" rx="4" ry="11" fill="#f8fafc" />
        <text x="64" y="72" fontSize="11" fill="#334155" fontWeight="bold">Zzz</text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 140" className="w-full h-36 rounded-lg bg-amber-50 dark:bg-slate-900">
      <rect width="320" height="140" fill="#fef3c7" />
      <rect y="98" width="320" height="42" fill="#22c55e" />
      <path d="M50 98c40-65 180-65 220 0" fill="none" stroke="#f43f5e" strokeWidth="5" strokeOpacity="0.45" />
      <path d="M62 98c35-52 160-52 196 0" fill="none" stroke="#3b82f6" strokeWidth="5" strokeOpacity="0.45" />
      {/* Friendly Baby Elephant */}
      <circle cx="155" cy="80" r="22" fill="#64748b" />
      <ellipse cx="133" cy="76" rx="10" ry="14" fill="#94a3b8" />
      <path d="M174 82c12 2 14 15 6 20" stroke="#64748b" strokeWidth="8" strokeLinecap="round" fill="none" />
      <circle cx="163" cy="76" r="2.5" fill="#0f172a" />
      {/* Blooming Flower */}
      <line x1="215" y1="84" x2="215" y2="108" stroke="#15803d" strokeWidth="3" />
      <circle cx="215" cy="80" r="7" fill="#ec4899" />
      <circle cx="215" cy="80" r="3" fill="#facc15" />
    </svg>
  );
}

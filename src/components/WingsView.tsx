import { useEffect, useState } from 'react';
import { Award, BookOpen, Brain, Gamepad2, GraduationCap, HelpCircle, Pause, Phone, Play, Plus, Sparkles, Trash2, Upload, UserCheck, Users, X } from 'lucide-react';
import type { AcademyItem, LiteratureItem, LiteratureKind, SectionActivityItem, StudyQuizQuestion, WingId, WingRecord, WingRoleType } from '../types';
import type { TranslationStrings } from '../i18n/translations';
import { compressImageFile } from '../services/firebaseClient';
import { CLUB_IMAGES } from '../assets/clubImages';
import { ResilientImage } from './ResilientImage';
import { KidsCartoonArtwork, WriterPortrait } from './WriterPortraits';

interface WingsViewProps {
  activeWing: WingId;
  wings: WingRecord[];
  balavediActivities: SectionActivityItem[];
  literatureItems: LiteratureItem[];
  academy: AcademyItem[];
  balavediQuiz: StudyQuizQuestion[];
  t: TranslationStrings;
  onAddWingRecord: (rec: WingRecord) => void;
  onUpdateWingRecord: (rec: WingRecord) => void;
  onDeleteWingRecord: (id: string) => void;
  onAddBalavediActivity: (item: SectionActivityItem) => void;
  onAddLiteratureItem: (item: LiteratureItem) => void;
  onAddAcademy: (item: AcademyItem) => void;
  onDeleteAcademy: (id: string) => void;
  onAddBalavediQuiz: (q: StudyQuizQuestion) => void;
  isAdmin: boolean;
}

const WING_CONFIG: Record<
  WingId,
  { title: string; subtitle: string; bearerRoles: string[]; otherCategories: string[] }
> = {
  vanithavedi: {
    title: 'വനിതാ വേദി (Vanitha Vedi)',
    subtitle: 'സ്ത്രീ ശാക്തീകരണം, കുടുംബശ്രീ സഹകരണം, സ്വയംതൊഴിൽ, ഭാരവാഹികളും അംഗങ്ങളും',
    bearerRoles: ['പ്രസിഡന്റ്', 'വൈസ് പ്രസിഡന്റ്', 'സെക്രട്ടറി', 'ജോയിന്റ് സെക്രട്ടറി', 'ട്രഷറർ', 'കോ-ഓർഡിനേറ്റർ'],
    otherCategories: ['വനിതാ അംഗം', 'സ്വയംതൊഴിൽ & കൃഷി', 'സന്നദ്ധ പ്രവർത്തക', 'ആരോഗ്യ ബോധവൽക്കരണം', 'കലാ-സാംസ്കാരികം'],
  },
  yuvajanavedi: {
    title: 'യുവജന വേദി (Yuvajana Vedi)',
    subtitle: 'രക്തദാന സേന, സന്നദ്ധ സേവനം, കരിയർ ഗൈഡൻസ്, ഭാരവാഹികളും മറ്റ് പ്രവർത്തകരും',
    bearerRoles: ['കൺവീനർ', 'പ്രസിഡന്റ്', 'സെക്രട്ടറി', 'ട്രഷറർ', 'ജോയിന്റ് കൺവീനർ', 'ക്യാപ്റ്റൻ'],
    otherCategories: ['യുവജന അംഗം', 'സന്നദ്ധപ്രവർത്തനം', 'തൊഴിൽ പരിശീലനം', 'രക്തദാന സേന', 'PSC & കരിയർ'],
  },
  balavedi: {
    title: 'ബാലവേദി (Bala Vedi)',
    subtitle: 'കുട്ടികളുടെ വായന, സർഗ്ഗരചനകൾ, ഗെയിമുകൾ, ഭാരവാഹികളും മറ്റ് അംഗങ്ങളും',
    bearerRoles: ['ബാലവേദി പ്രസിഡന്റ്', 'ബാലവേദി സെക്രട്ടറി', 'വൈസ് പ്രസിഡന്റ്', 'ട്രഷറർ', 'ഗ്രൂപ്പ് ലീഡർ'],
    otherCategories: ['വിദ്യാർത്ഥി അംഗം', 'ചിത്രരചന & കല', 'ശാസ്ത്ര ക്ലബ്ബ്', 'സാഹിത്യം & ക്വിസ്', 'കായികം'],
  },
  vayojana: {
    title: 'വയോജന പരിപാലനം',
    subtitle: 'മുതിർന്ന പൗരന്മാരുടെ ക്ഷേമം, ഹോം കെയർ, മെഡിക്കൽ ക്യാമ്പുകൾ, പെൻഷൻ സഹായം',
    bearerRoles: ['കോ-ഓർഡിനേറ്റർ', 'വോളണ്ടിയർ ലീഡർ'],
    otherCategories: ['ഹോം കെയർ', 'മെഡിക്കൽ ക്യാമ്പ്', 'പെൻഷൻ സഹായം', 'സാന്ത്വന സന്ദർശനം'],
  },
  patients: {
    title: 'രോഗി പരിപാലനം & പ്രതിമാസ സഹായം',
    subtitle: 'പ്രതിമാസ ചികിത്സാ സഹായം, മരുന്ന് വിതരണം, ഡയാലിസിസ് & പാലിയേറ്റീവ് കെയർ',
    bearerRoles: ['കെയർ കോ-ഓർഡിനേറ്റർ', 'മെഡിക്കൽ വോളണ്ടിയർ'],
    otherCategories: ['പ്രതിമാസ സഹായം', 'ചികിത്സാ ധനസഹായം', 'മരുന്ന് വിതരണം', 'ഡയാലിസിസ് / പാലിയേറ്റീവ്'],
  },
};

export function WingsView({
  activeWing,
  wings,
  balavediActivities,
  literatureItems,
  academy,
  balavediQuiz,
  t,
  onAddWingRecord,
  onUpdateWingRecord,
  onDeleteWingRecord,
  onAddBalavediActivity,
  onAddLiteratureItem,
  onAddAcademy,
  onDeleteAcademy,
  onAddBalavediQuiz,
  isAdmin,
}: WingsViewProps) {
  const cfg = WING_CONFIG[activeWing];
  const [roleFilter, setRoleFilter] = useState<'all' | WingRoleType>('all');
  const [balavediTab, setBalavediTab] = useState<'members' | 'stories' | 'activities' | 'academic' | 'games'>('members');
  const [yuvaTab, setYuvaTab] = useState<'members' | 'academic'>('members');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WingRecord | null>(null);

  // Kids corner auto-rotate & quick form
  const [kidsSlideIdx, setKidsSlideIdx] = useState(0);
  const [kidsAutoPlay, setKidsAutoPlay] = useState(true);
  const [kidsKind, setKidsKind] = useState<LiteratureKind>('story');
  const [kidsTitle, setKidsTitle] = useState('');
  const [kidsAuthor, setKidsAuthor] = useState('');
  const [kidsContent, setKidsContent] = useState('');
  const [kidsImage, setKidsImage] = useState('');

  const kidsStories = literatureItems.filter(
    (item) => item.audience === 'kids' || item.kind === 'cartoon' || item.kind === 'picture'
  );
  const safeKidsIdx = kidsStories.length > 0 ? kidsSlideIdx % kidsStories.length : 0;
  const activeKidsStory = kidsStories[safeKidsIdx];

  useEffect(() => {
    if (activeWing !== 'balavedi' || balavediTab !== 'stories' || !kidsAutoPlay || kidsStories.length <= 1) {
      return;
    }
    const timer = setInterval(() => {
      setKidsSlideIdx((prev) => (prev + 1) % kidsStories.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [activeWing, balavediTab, kidsAutoPlay, kidsStories.length]);

  // Form states
  const [roleType, setRoleType] = useState<WingRoleType>('office_bearer');
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [category, setCategory] = useState('');
  const [phone, setPhone] = useState('');
  const [place, setPlace] = useState('പന്നിവിഴ, അടൂർ');
  const [details, setDetails] = useState('');
  const [image, setImage] = useState('');
  const [isMonthly, setIsMonthly] = useState(false);
  const [monthlyAmount, setMonthlyAmount] = useState('');

  // Balavedi activity quick add + creation filter
  const [actCategory, setActCategory] = useState('ചിത്രരചന 🎨');
  const [actFilter, setActFilter] = useState('എല്ലാം');
  const [actTitle, setActTitle] = useState('');
  const [actDetails, setActDetails] = useState('');

  // Academic coaching quick add (Balavedi / Yuvajana Vedi)
  const [acdTitle, setAcdTitle] = useState('');
  const [acdCat, setAcdCat] = useState('');
  const [acdCoach, setAcdCoach] = useState('');
  const [acdSchedule, setAcdSchedule] = useState('');
  const [acdDetails, setAcdDetails] = useState('');

  // Balavedi Games: Tic-Tac-Toe, Memory Match, Math Game, Quiz
  const [activeGame, setActiveGame] = useState<'quiz' | 'memory' | 'math' | 'ttt'>('quiz');
  const [tttBoard, setTttBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [tttXNext, setTttXNext] = useState(true);

  // Memory Cards Game
  const MEM_EMOJIS = ['🦁', '🐘', '🦋', '🌺', '🚀', '📚'];
  const makeShuffledCards = () =>
    [...MEM_EMOJIS, ...MEM_EMOJIS]
      .sort(() => Math.random() - 0.5)
      .map((emoji, idx) => ({ id: idx, emoji, flipped: false, matched: false }));
  const [memCards, setMemCards] = useState(makeShuffledCards);
  const [memFirst, setMemFirst] = useState<number | null>(null);
  const [memMoves, setMemMoves] = useState(0);

  // Math Challenge Game
  const makeMathQ = () => {
    const a = 2 + Math.floor(Math.random() * 15);
    const b = 2 + Math.floor(Math.random() * 12);
    const op = Math.random() > 0.4 ? '+' : '×';
    return { a, b, op, ans: op === '+' ? a + b : a * b };
  };
  const [mathQ, setMathQ] = useState(makeMathQ);
  const [mathAns, setMathAns] = useState('');
  const [mathScore, setMathScore] = useState(0);
  const [mathFeedback, setMathFeedback] = useState('');

  // Balavedi Quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [nqText, setNqText] = useState('');
  const [nqOpts, setNqOpts] = useState(['', '', '', '']);
  const [nqAnsIdx, setNqAnsIdx] = useState(0);

  const wingRecords = wings.filter((w) => w.wing === activeWing);
  const bearers = wingRecords.filter((w) => w.roleType === 'office_bearer');
  const others = wingRecords.filter((w) => w.roleType !== 'office_bearer');
  const shownList =
    roleFilter === 'office_bearer' ? bearers : roleFilter === 'other' ? others : wingRecords;

  const openModalFor = (presetRole: WingRoleType, existing?: WingRecord) => {
    setEditing(existing || null);
    const r = existing?.roleType || presetRole;
    setRoleType(r);
    setName(existing?.name || '');
    setPosition(
      existing?.position || (r === 'office_bearer' ? cfg.bearerRoles[0] : cfg.otherCategories[0])
    );
    setCategory(
      existing?.category || (r === 'office_bearer' ? 'ഭാരവാഹി' : cfg.otherCategories[0])
    );
    setPhone(existing?.phone || '');
    setPlace(existing?.place || 'പന്നിവിഴ, അടൂർ');
    setDetails(existing?.details || '');
    setImage(existing?.image || '');
    setIsMonthly(Boolean(existing?.isMonthly));
    setMonthlyAmount(existing?.monthlyAmount ? String(existing.monthlyAmount) : '');
    setModalOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const dataUrl = await compressImageFile(f, 700, 0.75);
      setImage(dataUrl);
    } catch {
      // ignore invalid
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload: WingRecord = {
      id: editing?.id || `local-wg-${Date.now()}`,
      wing: activeWing,
      roleType,
      position: position.trim() || (roleType === 'office_bearer' ? 'ഭാരവാഹി' : 'അംഗം'),
      name: name.trim(),
      details: details.trim() || `${cfg.title} പ്രവർത്തനങ്ങൾ`,
      category: category.trim() || (roleType === 'office_bearer' ? 'ഭാരവാഹി' : cfg.otherCategories[0]),
      phone: phone.trim() || undefined,
      place: place.trim() || undefined,
      date: editing?.date || new Date().toISOString().slice(0, 10),
      image: image || undefined,
      isMonthly: activeWing === 'patients' ? isMonthly : undefined,
      monthlyAmount: activeWing === 'patients' && isMonthly ? Number(monthlyAmount) || 0 : undefined,
      createdAt: editing?.createdAt || Date.now(),
    };

    if (editing) {
      onUpdateWingRecord(payload);
    } else {
      onAddWingRecord(payload);
    }
    setModalOpen(false);
  };

  // Tic-tac-toe helper
  const calcWinner = (sq: (string | null)[]) => {
    const lines = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];
    for (const [a, b, c] of lines) {
      if (sq[a] && sq[a] === sq[b] && sq[a] === sq[c]) return sq[a];
    }
    return null;
  };
  const tttWinner = calcWinner(tttBoard);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{cfg.title}</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{cfg.subtitle}</p>
        </div>
        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openModalFor('office_bearer')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer whitespace-nowrap"
            >
              <Award className="w-4 h-4" />
              {t.addOfficeBearer}
            </button>
            <button
              type="button"
              onClick={() => openModalFor('other')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              {t.addOtherMember}
            </button>
          </div>
        )}
      </div>

      {/* Summary Counts */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">ആകെ അംഗങ്ങൾ</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white font-mono-num mt-1">
            {wingRecords.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.officeBearers}</div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 font-mono-num mt-1">
            {bearers.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">{t.otherMembers}</div>
          <div className="text-2xl font-bold text-sky-600 dark:text-sky-400 font-mono-num mt-1">
            {others.length}
          </div>
        </div>
      </div>

      {activeWing === 'balavedi' && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setBalavediTab('members')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              balavediTab === 'members'
                ? 'bg-slate-900 text-white dark:bg-emerald-600'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            ഭാരവാഹികളും അംഗങ്ങളും ({wingRecords.length})
          </button>
          <button
            type="button"
            onClick={() => setBalavediTab('stories')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              balavediTab === 'stories'
                ? 'bg-slate-900 text-white dark:bg-emerald-600'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            കഥ, കവിത, ചിത്രം &amp; കാർട്ടൂൺ ({kidsStories.length})
          </button>
          <button
            type="button"
            onClick={() => setBalavediTab('activities')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              balavediTab === 'activities'
                ? 'bg-slate-900 text-white dark:bg-emerald-600'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            വരകളും എഴുത്തുകളും ({balavediActivities.length})
          </button>
          <button
            type="button"
            onClick={() => setBalavediTab('academic')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              balavediTab === 'academic'
                ? 'bg-slate-900 text-white dark:bg-emerald-600'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            അക്കാദമിക് (LP/UP, LSS/USS)
          </button>
          <button
            type="button"
            onClick={() => setBalavediTab('games')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              balavediTab === 'games'
                ? 'bg-slate-900 text-white dark:bg-emerald-600'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            കളികളും ക്വിസ്സും (Games &amp; Quiz)
          </button>
        </div>
      )}

      {activeWing === 'yuvajanavedi' && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setYuvaTab('members')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              yuvaTab === 'members'
                ? 'bg-slate-900 text-white dark:bg-emerald-600'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            ഭാരവാഹികളും പ്രവർത്തകരും ({wingRecords.length})
          </button>
          <button
            type="button"
            onClick={() => setYuvaTab('academic')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              yuvaTab === 'academic'
                ? 'bg-slate-900 text-white dark:bg-emerald-600'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            അക്കാദമിക് (PSC/SSC, Career &amp; IT)
          </button>
        </div>
      )}

      {activeWing === 'balavedi' && balavediTab === 'stories' ? (
        <div className="space-y-6">
          {activeKidsStory && (
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900 text-white">
              <ResilientImage
                src={activeKidsStory.image || CLUB_IMAGES.kidsCartoon}
                alt={activeKidsStory.title}
                className="w-full h-64 object-cover opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
                    <Sparkles className="w-4 h-4" />
                    ബാലവേദി കഥ-കവിത-കാർട്ടൂൺ വേദി ({safeKidsIdx + 1}/{kidsStories.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setKidsAutoPlay((p) => !p)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-semibold cursor-pointer"
                  >
                    {kidsAutoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {kidsAutoPlay ? 'Pause' : 'Play'}
                  </button>
                </div>
                <div className="flex items-start gap-3">
                  <WriterPortrait
                    authorId={activeKidsStory.authorId}
                    authorName={activeKidsStory.authorName}
                    size="md"
                  />
                  <div>
                    <div className="text-xs font-semibold text-emerald-300">{activeKidsStory.authorName}</div>
                    <h3 className="text-lg sm:text-xl font-bold text-white">{activeKidsStory.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-200 mt-1 line-clamp-3 whitespace-pre-line">
                      {activeKidsStory.content}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {isAdmin && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!kidsTitle.trim() || !kidsContent.trim()) return;
              onAddLiteratureItem({
                id: `local-lit-bal-${Date.now()}`,
                kind: kidsKind,
                audience: 'kids',
                title: kidsTitle.trim(),
                authorName: kidsAuthor.trim() || 'ബാലവേദി കൂട്ടുകാർ',
                authorId: 'kids_team',
                content: kidsContent.trim(),
                image: kidsImage || CLUB_IMAGES.kidsCartoon,
                isCustom: true,
                createdAt: Date.now(),
              });
              setKidsTitle('');
              setKidsAuthor('');
              setKidsContent('');
              setKidsImage('');
            }}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
          >
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              കുട്ടികൾക്കായി പുതിയ കഥ / കവിത / കാർട്ടൂൺ / ചിത്രം ചേർക്കുക
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={kidsKind}
                onChange={(e) => setKidsKind(e.target.value as LiteratureKind)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              >
                <option value="story">കഥ (Story)</option>
                <option value="poem">കവിത (Poem)</option>
                <option value="cartoon">കാർട്ടൂൺ (Cartoon)</option>
                <option value="picture">ചിത്രം (Picture)</option>
              </select>
              <input
                type="text"
                required
                value={kidsTitle}
                onChange={(e) => setKidsTitle(e.target.value)}
                placeholder="തലക്കെട്ട് *"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={kidsAuthor}
                onChange={(e) => setKidsAuthor(e.target.value)}
                placeholder="എഴുതിയ കുട്ടി / കവി"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <textarea
              rows={2}
              required
              value={kidsContent}
              onChange={(e) => setKidsContent(e.target.value)}
              placeholder="കഥയോ കവിതയോ കാർട്ടൂൺ വിവരണമോ എഴുതുക *"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                ചിത്രം / ഡ്രോയിംഗ് അപ്‌ലോഡ്
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const dataUrl = await compressImageFile(f, 700, 0.75);
                    setKidsImage(dataUrl);
                  }}
                  className="hidden"
                />
              </label>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
              >
                + ബാലവേദിയിൽ ചേർക്കുക
              </button>
            </div>
          </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {kidsStories.map((st) => (
              <div
                key={st.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
              >
                {st.cartoonSceneId ? (
                  <div className="p-3 pb-0">
                    <KidsCartoonArtwork sceneId={st.cartoonSceneId} />
                  </div>
                ) : (
                  <ResilientImage
                    src={st.image || CLUB_IMAGES.kidsCartoon}
                    alt={st.title}
                    className="w-full h-40 object-cover"
                  />
                )}
                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-2.5">
                    <WriterPortrait authorId={st.authorId} authorName={st.authorName} size="sm" />
                    <div>
                      <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        {st.authorName}
                      </div>
                      <h4 className="text-base font-bold text-slate-900 dark:text-white">{st.title}</h4>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line">
                    {st.content}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {activeWing === 'balavedi' && balavediTab === 'stories' ? null : (activeWing === 'balavedi' && balavediTab === 'academic') ||
        (activeWing === 'yuvajanavedi' && yuvaTab === 'academic') ? (
        <div className="space-y-5">
          {isAdmin && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!acdTitle.trim()) return;
              onAddAcademy({
                id: `local-acd-${Date.now()}`,
                domain: activeWing === 'balavedi' ? 'balavedi' : 'yuvajanavedi',
                category:
                  acdCat.trim() ||
                  (activeWing === 'balavedi' ? 'LSS/USS & LP/UP ട്യൂഷൻ' : 'PSC/SSC & കരിയർ ഗൈഡൻസ്'),
                title: acdTitle.trim(),
                coachName: acdCoach.trim() || undefined,
                schedule: acdSchedule.trim() || undefined,
                details: acdDetails.trim() || undefined,
                createdAt: Date.now(),
              });
              setAcdTitle('');
              setAcdCat('');
              setAcdCoach('');
              setAcdSchedule('');
              setAcdDetails('');
            }}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
          >
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {activeWing === 'balavedi'
                ? 'പുതിയ ബാലവേദി ട്യൂഷൻ / LSS-USS / Spoken English ക്ലാസ് ചേർക്കുക'
                : 'പുതിയ PSC/SSC / കരിയർ ഗൈഡൻസ് / IT Skills ബാച്ച് ചേർക്കുക'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={acdTitle}
                onChange={(e) => setAcdTitle(e.target.value)}
                placeholder="പരിപാടി / ക്ലാസ്സ് പേര് *"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={acdCat}
                onChange={(e) => setAcdCat(e.target.value)}
                placeholder={activeWing === 'balavedi' ? 'വിഭാഗം (LSS/USS, English, Science)' : 'വിഭാഗം (PSC/SSC, Career, IT)'}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={acdCoach}
                onChange={(e) => setAcdCoach(e.target.value)}
                placeholder="അധ്യാപകൻ / മെന്റർ"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={acdSchedule}
                onChange={(e) => setAcdSchedule(e.target.value)}
                placeholder="സമയം & സ്ഥലം (ഉദാ: ശനി 2 PM, വായനശാല)"
                className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={acdDetails}
                onChange={(e) => setAcdDetails(e.target.value)}
                placeholder="വിവരണം"
                className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white cursor-pointer"
              >
                + ചേർക്കുക
              </button>
            </div>
          </form>
          )}

          {academy.filter((a) => a.domain === (activeWing === 'balavedi' ? 'balavedi' : 'yuvajanavedi')).length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              ഇതുവരെ അക്കാദമി / കോഴ്സുകൾ ഒന്നും ചേർത്തിട്ടില്ല.
            </div>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {academy
              .filter((a) => a.domain === (activeWing === 'balavedi' ? 'balavedi' : 'yuvajanavedi'))
              .map((a) => (
                <div
                  key={a.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      {a.category}
                    </div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">{a.title}</h4>
                    {(a.coachName || a.schedule) && (
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {a.coachName ? `മെന്റർ: ${a.coachName}` : ''}{' '}
                        {a.schedule ? `· ${a.schedule}` : ''}
                      </div>
                    )}
                    {a.details && <p className="text-sm text-slate-600 dark:text-slate-300">{a.details}</p>}
                  </div>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => onDeleteAcademy(a.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 self-start cursor-pointer"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
          </div>
          )}
        </div>
      ) : activeWing === 'balavedi' && balavediTab === 'games' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['quiz', 'ക്വിസ് മത്സരം', HelpCircle],
                ['memory', 'മെമ്മറി കാർഡ് കളി', Brain],
                ['math', 'കണക്ക് കളി (Math)', Sparkles],
                ['ttt', 'X / O ഗെയിം', Gamepad2],
              ] as const
            ).map(([gid, glabel, GIcon]) => (
              <button
                key={gid}
                type="button"
                onClick={() => setActiveGame(gid)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                  activeGame === gid
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <GIcon className="w-3.5 h-3.5" />
                {glabel}
              </button>
            ))}
          </div>

          {activeGame === 'quiz' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className={`${isAdmin ? 'lg:col-span-7' : 'lg:col-span-12'} rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    ചോദ്യം {(quizIdx % Math.max(1, balavediQuiz.length)) + 1} / {balavediQuiz.length}
                  </span>
                  <span className="text-xs font-mono-num font-bold text-slate-900 dark:text-white">
                    സ്കോർ: {quizScore}
                  </span>
                </div>
                {balavediQuiz.length > 0 && (() => {
                  const q = balavediQuiz[quizIdx % balavediQuiz.length];
                  return (
                    <>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">{q.question}</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {q.options.map((opt, oi) => {
                          const answered = quizPicked !== null;
                          const isCorrect = oi === q.answerIndex;
                          const isChosen = quizPicked === oi;
                          return (
                            <button
                              key={oi}
                              type="button"
                              disabled={answered}
                              onClick={() => {
                                setQuizPicked(oi);
                                if (isCorrect) setQuizScore((s) => s + 1);
                              }}
                              className={`p-3 rounded-lg border text-left text-sm font-medium cursor-pointer ${
                                answered
                                  ? isCorrect
                                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200'
                                    : isChosen
                                      ? 'border-rose-500 bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-200'
                                      : 'border-slate-200 dark:border-slate-800 opacity-60'
                                  : 'border-slate-200 dark:border-slate-700 hover:border-emerald-500'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {quizPicked !== null && (
                        <div className="flex items-center justify-between pt-2">
                          <span className="text-xs text-slate-600 dark:text-slate-300">
                            {q.explanation || (quizPicked === q.answerIndex ? 'ശരിയുത്തരം!' : `ശരിയുത്തരം: ${q.options[q.answerIndex]}`)}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setQuizIdx((i) => i + 1);
                              setQuizPicked(null);
                            }}
                            className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white cursor-pointer"
                          >
                            അടുത്ത ചോദ്യം
                          </button>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>

              {isAdmin && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!nqText.trim() || nqOpts.some((o) => !o.trim())) return;
                  onAddBalavediQuiz({
                    id: `local-bq-${Date.now()}`,
                    subjectId: 'balavedi',
                    question: nqText.trim(),
                    options: nqOpts.map((o) => o.trim()),
                    answerIndex: nqAnsIdx,
                  });
                  setNqText('');
                  setNqOpts(['', '', '', '']);
                }}
                className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5"
              >
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  + പുതിയ ക്വിസ് ചോദ്യം ചേർക്കുക
                </div>
                <input
                  type="text"
                  required
                  value={nqText}
                  onChange={(e) => setNqText(e.target.value)}
                  placeholder="ചോദ്യം *"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  {nqOpts.map((opt, idx) => (
                    <input
                      key={idx}
                      type="text"
                      required
                      value={opt}
                      onChange={(e) =>
                        setNqOpts((prev) => prev.map((x, i) => (i === idx ? e.target.value : x)))
                      }
                      placeholder={`ഓപ്ഷൻ ${idx + 1}`}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                    />
                  ))}
                </div>
                <select
                  value={nqAnsIdx}
                  onChange={(e) => setNqAnsIdx(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
                >
                  {[0, 1, 2, 3].map((i) => (
                    <option key={i} value={i}>
                      ശരിയുത്തരം: ഓപ്ഷൻ {i + 1}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-emerald-600 text-white cursor-pointer"
                >
                  ചോദ്യം ചേർക്കുക
                </button>
              </form>
              )}
            </div>
          )}

          {activeGame === 'memory' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 max-w-md space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-base font-bold text-slate-900 dark:text-white">
                  മെമ്മറി കാർഡ് കളി · നീക്കങ്ങൾ: {memMoves}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMemCards(makeShuffledCards());
                    setMemFirst(null);
                    setMemMoves(0);
                  }}
                  className="text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
                >
                  പുനരാരംഭിക്കുക
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2.5">
                {memCards.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      if (c.flipped || c.matched) return;
                      const next = memCards.map((x, i) => (i === idx ? { ...x, flipped: true } : x));
                      setMemCards(next);
                      if (memFirst === null) {
                        setMemFirst(idx);
                      } else {
                        setMemMoves((m) => m + 1);
                        const prevIdx = memFirst;
                        setMemFirst(null);
                        if (next[prevIdx].emoji === next[idx].emoji) {
                          setMemCards((cur) =>
                            cur.map((x, i) =>
                              i === prevIdx || i === idx ? { ...x, matched: true } : x
                            )
                          );
                        } else {
                          setTimeout(() => {
                            setMemCards((cur) =>
                              cur.map((x, i) =>
                                i === prevIdx || i === idx ? { ...x, flipped: false } : x
                              )
                            );
                          }, 650);
                        }
                      }
                    }}
                    className={`h-16 rounded-lg border text-2xl flex items-center justify-center cursor-pointer transition-colors ${
                      c.matched
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/20'
                        : c.flipped
                          ? 'border-sky-500 bg-sky-50 dark:bg-sky-500/20'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800'
                    }`}
                  >
                    {c.flipped || c.matched ? c.emoji : '?'}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeGame === 'math' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 max-w-md space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  വേഗത്തിലുള്ള കണക്ക് കളി
                </h3>
                <span className="font-mono-num text-sm font-bold text-emerald-600">
                  സ്കോർ: {mathScore}
                </span>
              </div>
              <div className="text-3xl font-bold font-mono-num text-center py-4 rounded-xl bg-slate-50 dark:bg-slate-950">
                {mathQ.a} {mathQ.op} {mathQ.b} = ?
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (Number(mathAns) === mathQ.ans) {
                    setMathScore((s) => s + 1);
                    setMathFeedback('ശരിയുത്തരം! മിടുക്കൻ!');
                    setMathQ(makeMathQ());
                    setMathAns('');
                  } else {
                    setMathFeedback(`വീണ്ടും ശ്രമിക്കൂ (ശരിയുത്തരം: ${mathQ.ans})`);
                  }
                }}
                className="flex gap-2"
              >
                <input
                  type="number"
                  required
                  value={mathAns}
                  onChange={(e) => setMathAns(e.target.value)}
                  placeholder="ഉത്തരം എഴുതുക"
                  className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono-num"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white cursor-pointer"
                >
                  പരിശോധിക്കുക
                </button>
              </form>
              {mathFeedback && (
                <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {mathFeedback}
                </div>
              )}
            </div>
          )}

          {activeGame === 'ttt' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 max-w-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  X / O ഗെയിം (Tic-Tac-Toe)
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setTttBoard(Array(9).fill(null));
                    setTttXNext(true);
                  }}
                  className="text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
                >
                  വീണ്ടും കളിക്കുക
                </button>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mb-3 font-semibold">
                {tttWinner
                  ? `വിജയി: ${tttWinner}`
                  : tttBoard.every(Boolean)
                    ? 'സമനില (Draw)'
                    : `അടുത്ത നീക്കം: ${tttXNext ? 'X' : 'O'}`}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {tttBoard.map((cell, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (cell || tttWinner) return;
                      const next = [...tttBoard];
                      next[idx] = tttXNext ? 'X' : 'O';
                      setTttBoard(next);
                      setTttXNext(!tttXNext);
                    }}
                    className="h-20 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-2xl font-bold text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {cell}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : activeWing === 'balavedi' && balavediTab === 'activities' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {['എല്ലാം', 'ചിത്രരചന 🎨', 'കഥ 📖', 'കവിത ✍️', 'ക്രാഫ്റ്റ് ✂️', 'കുറിപ്പ് 📝'].map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    actFilter === cat
                      ? 'bg-slate-900 text-white dark:bg-emerald-600'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>
          {isAdmin && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!actTitle.trim()) return;
              onAddBalavediActivity({
                id: `local-bal-${Date.now()}`,
                section: 'balavedi',
                category: actCategory,
                title: actTitle.trim(),
                date: new Date().toISOString().slice(0, 10),
                details: actDetails.trim(),
                createdAt: Date.now(),
              });
              setActTitle('');
              setActDetails('');
            }}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3"
          >
            <select
              value={actCategory}
              onChange={(e) => setActCategory(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="ചിത്രരചന 🎨">ചിത്രരചന 🎨</option>
              <option value="കഥ 📖">കഥ 📖</option>
              <option value="കവിത ✍️">കവിത ✍️</option>
              <option value="ക്രാഫ്റ്റ് ✂️">ക്രാഫ്റ്റ് ✂️</option>
              <option value="കുറിപ്പ് 📝">കുറിപ്പ് 📝</option>
            </select>
            <input
              type="text"
              required
              value={actTitle}
              onChange={(e) => setActTitle(e.target.value)}
              placeholder="സൃഷ്ടിയുടെ / പരിപാടിയുടെ പേര്..."
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={actDetails}
              onChange={(e) => setActDetails(e.target.value)}
              placeholder="വിവരണം / വിദ്യാർത്ഥിയുടെ പേര്"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shrink-0 cursor-pointer"
            >
              ചേർക്കുക
            </button>
          </form>
          )}
          {balavediActivities.filter((a) => actFilter === 'എല്ലാം' || a.category.includes(actFilter.split(' ')[0])).length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              ഇതുവരെ ബാലവേദി സൃഷ്ടികളോ പരിപാടികളോ ചേർത്തിട്ടില്ല.
            </div>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {balavediActivities
              .filter((a) => actFilter === 'എല്ലാം' || a.category.includes(actFilter.split(' ')[0]))
              .map((act) => (
                <div
                  key={act.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
                >
                  <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                    {act.category} · {act.date}
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white mt-1">{act.title}</h4>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">{act.details}</p>
                </div>
              ))}
          </div>
          )}
        </div>
      ) : (
        <>
          {/* Filter Tabs: All / Office Bearers / Others */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setRoleFilter('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                roleFilter === 'all'
                  ? 'bg-slate-900 text-white dark:bg-emerald-600'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              എല്ലാം ({wingRecords.length})
            </button>
            <button
              type="button"
              onClick={() => setRoleFilter('office_bearer')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                roleFilter === 'office_bearer'
                  ? 'bg-slate-900 text-white dark:bg-emerald-600'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              {t.officeBearers} ({bearers.length})
            </button>
            <button
              type="button"
              onClick={() => setRoleFilter('other')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                roleFilter === 'other'
                  ? 'bg-slate-900 text-white dark:bg-emerald-600'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              {t.otherMembers} ({others.length})
            </button>
          </div>

          {shownList.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500">
              ഇതുവരെ ഭാരവാഹികളെയോ അംഗങ്ങളെയോ ചേർത്തിട്ടില്ല. മുകളിലെ ബട്ടൺ ഉപയോഗിച്ച് ചേർക്കുക.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {shownList.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start gap-3">
                      {rec.image ? (
                        <ResilientImage
                          src={rec.image}
                          alt={rec.name}
                          className="w-12 h-12 rounded-lg object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold text-lg shrink-0">
                          {rec.name.charAt(0)}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          {rec.roleType === 'office_bearer' ? 'ഭാരവാഹി' : 'മറ്റുള്ളവ'} ·{' '}
                          {rec.position || rec.category}
                        </div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white truncate mt-0.5">
                          {rec.name}
                        </h3>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {rec.place ? `${rec.place} · ` : ''}
                          {rec.date || ''}
                        </div>
                      </div>
                    </div>
                    {rec.isMonthly && (
                      <div className="mt-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
                        പ്രതിമാസ സഹായം · ₹{(rec.monthlyAmount || 0).toLocaleString('en-IN')}/മാസം
                      </div>
                    )}
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-3">{rec.details}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      {rec.phone && (
                        <a
                          href={`tel:${rec.phone}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-semibold"
                        >
                          <Phone className="w-3 h-3" />
                          {rec.phone}
                        </a>
                      )}
                    </div>
                    {isAdmin && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openModalFor(rec.roleType, rec)}
                          className="text-slate-600 dark:text-slate-300 hover:underline font-medium cursor-pointer"
                        >
                          {t.edit}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteWingRecord(rec.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                          aria-label="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {isAdmin && modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {editing ? 'വിവരങ്ങൾ തിരുത്തുക' : `${cfg.title} — പുതിയ അംഗം / ഭാരവാഹി`}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  തരം തിരഞ്ഞെടുക്കുക *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRoleType('office_bearer');
                      setPosition(cfg.bearerRoles[0]);
                      setCategory('ഭാരവാഹി');
                    }}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                      roleType === 'office_bearer'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    ഭാരവാഹികൾ (Office Bearer)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRoleType('other');
                      setPosition(cfg.otherCategories[0]);
                      setCategory(cfg.otherCategories[0]);
                    }}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                      roleType === 'other'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    മറ്റുള്ളവ (Other / Member)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  പേര് * (ഇരട്ടിപ്പ് പരിശോധന ലഭ്യമാണ്)
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="മുഴുവൻ പേര് നൽകുക"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {roleType === 'office_bearer' ? 'സ്ഥാനം (Position)' : 'വിഭാഗം / പങ്ക്'}
                  </label>
                  <input
                    type="text"
                    list={`wing-role-suggestions-${activeWing}`}
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                  />
                  <datalist id={`wing-role-suggestions-${activeWing}`}>
                    {(roleType === 'office_bearer' ? cfg.bearerRoles : cfg.otherCategories).map((r) => (
                      <option key={r} value={r} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    ഫോൺ നമ്പർ
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  സ്ഥലം / വാർഡ്
                </label>
                <input
                  type="text"
                  value={place}
                  onChange={(e) => setPlace(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>

              {activeWing === 'patients' && (
                <div className="rounded-lg border border-rose-200 dark:border-rose-500/30 bg-rose-50/50 dark:bg-rose-500/10 p-3 space-y-2">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isMonthly}
                      onChange={(e) => setIsMonthly(e.target.checked)}
                    />
                    പ്രതിമാസ സഹായ പദ്ധതിയിൽ ഉൾപ്പെടുത്തുക
                  </label>
                  {isMonthly && (
                    <input
                      type="number"
                      placeholder="പ്രതിമാസ തുക (₹)"
                      value={monthlyAmount}
                      onChange={(e) => setMonthlyAmount(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm font-mono-num"
                    />
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  വിശദാംശങ്ങൾ / ഉത്തരവാദിത്തങ്ങൾ
                </label>
                <textarea
                  rows={2}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
                  <Upload className="w-4 h-4" />
                  ഫോട്ടോ അപ്‌ലോഡ് (ഓപ്ഷണൽ)
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm border border-slate-300 dark:border-slate-700 cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

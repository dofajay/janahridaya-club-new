import { useState } from 'react';
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Calculator,
  Calendar,
  Camera,
  Check,
  Compass,
  Feather,
  Globe,
  Handshake,
  HeartHandshake,
  Landmark,
  Languages,
  MessageCircle,
  PartyPopper,
  Phone,
  Share2,
  ShieldAlert,
  Sparkles,
  Trees,
  Trophy,
  Users,
} from 'lucide-react';
import type { ClubState, SpecialDayItem, TabId } from '../types';
import type { TranslationStrings } from '../i18n/translations';
import { buildAccountingBooks } from '../services/accountingEngine';
import { ORIGINAL_CLUB_INTRO } from '../data/seedData';
import { CURRENT_APP_VERSION_CODE, CURRENT_APP_VERSION_NAME } from '../services/firebaseClient';
import { ResilientImage } from './ResilientImage';
import { CLUB_IMAGES } from '../assets/clubImages';

interface HomeDashboardViewProps {
  state: ClubState;
  t: TranslationStrings;
  todaySpecialDays: SpecialDayItem[];
  onNavigate: (tab: TabId) => void;
  onOpenNotifications?: () => void;
}

export function HomeDashboardView({
  state,
  t,
  todaySpecialDays,
  onNavigate,
  onOpenNotifications,
}: HomeDashboardViewProps) {
  const [shareCopied, setShareCopied] = useState(false);
  const books = buildAccountingBooks(state.accounts);

  const vanithaCount = state.wings.filter((w) => w.wing === 'vanithavedi').length;
  const yuvaCount = state.wings.filter((w) => w.wing === 'yuvajanavedi').length;
  const balaCount = state.wings.filter((w) => w.wing === 'balavedi').length;

  const shareText = `${t.clubName} (${state.settings.place || t.clubLocation}) — ഔദ്യോഗിക കമ്മ്യൂണിറ്റി വെബ് ആപ്പ് സന്ദർശിക്കൂ: ${typeof window !== 'undefined' ? window.location.href : 'https://dofajay.github.io/janahridaya-club/'}`;
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const handleNativeShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: t.clubName,
          text: shareText,
          url: window.location.href,
        });
        return;
      }
      await navigator.clipboard?.writeText(shareText);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2500);
    } catch {
      // ignore user cancel
    }
  };

  const quickModules: {
    id: TabId;
    title: string;
    desc: string;
    count?: string;
    icon: typeof BookOpen;
  }[] = [
    {
      id: 'club_all',
      title: t.clubAll,
      desc: 'ക്ലബ് വിവരങ്ങൾ, മെയിൻ പാനൽ (ഭാരവാഹികൾ), ചാരിറ്റി, ബാലവേദി, യുവജനവേദി, വനിതാവേദി, ലൈബ്രറി, സ്പോർട്സ്, ആർട്സ്, ഗാലറി & അക്കൗണ്ടിംഗ് എല്ലാം ഒരു പേജിൽ',
      count: '17 വിഭാഗങ്ങൾ',
      icon: Landmark,
    },
    {
      id: 'committee',
      title: t.mainPanelCommittee,
      desc: 'പ്രസിഡന്റ്, സെക്രട്ടറി, ട്രഷറർ & മറ്റ് പ്രധാന ഭാരവാഹികളെ ചേർക്കാനും കാണാനും',
      count: `${state.committee.length} ഭാരവാഹികൾ`,
      icon: Award,
    },
    {
      id: 'social_commitment',
      title: t.socialCommitment,
      desc: 'പരിസ്ഥിതി, രക്തദാനം, ശുചിത്വം, സാമൂഹിക പ്രതിബദ്ധത ചിത്രങ്ങൾ',
      count: `${state.socialCommitment.length} ഫോട്ടോകൾ`,
      icon: Camera,
    },
    {
      id: 'special_days',
      title: t.specialDays,
      desc: 'പ്രശസ്തരുടെ ദിനങ്ങൾ, നോട്ടിഫിക്കേഷൻ & ആഘോഷ പരിപാടികൾ',
      count: `${state.celebrations.length} ആഘോഷങ്ങൾ`,
      icon: PartyPopper,
    },
    {
      id: 'vanithavedi',
      title: t.vanithaVedi,
      desc: 'വനിതാ ശാക്തീകരണം, ഭാരവാഹികളും അംഗങ്ങളും',
      count: `${vanithaCount} പേർ`,
      icon: Award,
    },
    {
      id: 'yuvajanavedi',
      title: t.yuvajanaVedi,
      desc: 'യുവജന സന്നദ്ധ സേവനം, ഭാരവാഹികളും മറ്റുള്ളവരും',
      count: `${yuvaCount} പേർ`,
      icon: Users,
    },
    {
      id: 'balavedi',
      title: t.balaVedi,
      desc: 'കുട്ടികളുടെ ഭാരവാഹികൾ, സർഗ്ഗരചന, ഗെയിം സോൺ',
      count: `${balaCount} പേർ`,
      icon: Sparkles,
    },
    {
      id: 'study',
      title: t.studyHub,
      desc: 'ചരിത്രം (കേരളം, ഇന്ത്യ, ലോകം), ഫിസിക്സ്, മാത്‌സ്, ആസ്ട്രോഫിസിക്സ്, നിയമം, GK — ഏത് ഭാഷയിലും പഠനം',
      count: `${state.studySubjects.length} വിഷയങ്ങൾ`,
      icon: BookOpen,
    },
    {
      id: 'nature',
      title: t.natureHub,
      desc: 'വംശനാശം സംഭവിച്ച ജീവികൾ, വന്യജീവികൾ, മരങ്ങൾ (എഡിറ്റ് ചെയ്യാം)',
      count: `${state.natureItems.length} രേഖകൾ`,
      icon: Trees,
    },
    {
      id: 'language_studio',
      title: t.languageStudio,
      desc: 'ലോകത്തെ ഏത് ഭാഷയിൽ നിന്നും ഏത് ഭാഷയും പഠിക്കാം',
      count: '22+ ഭാഷകൾ',
      icon: Languages,
    },
    {
      id: 'collab',
      title: t.collab,
      desc: 'മറ്റ് ക്ലബ്ബുകളെ സംയോജിപ്പിച്ച് സംയുക്ത പരിപാടികളും ക്യാമ്പുകളും',
      count: `${state.collaborations.length} പരിപാടികൾ`,
      icon: Handshake,
    },
    {
      id: 'literature',
      title: t.literatureHub,
      desc: 'പ്രശസ്തരുടെ കവിത, കഥ, ചിത്രങ്ങൾ & കുട്ടികളുടെ കാർട്ടൂൺ (ഓട്ടോ ഷോകേസ്)',
      count: `${state.literatureItems.length} രചനകൾ`,
      icon: Feather,
    },
    {
      id: 'travel',
      title: t.travelHub,
      desc: 'കേരളം, ഇന്ത്യ, ലോകം — പ്രശസ്ത യാത്രാ സ്ഥലങ്ങളും ചിത്രങ്ങളും വിവരങ്ങളും',
      count: `${state.travelPlaces.length} സ്ഥലങ്ങൾ`,
      icon: Compass,
    },
    {
      id: 'accounts',
      title: t.accounts,
      desc: 'വരവ് & ചെലവ് ചേർക്കുമ്പോൾ അക്കൗണ്ടിംഗിൽ സ്വയമേവ കണക്കാകുന്നു',
      count: `₹${books.netSurplus.toLocaleString('en-IN')}`,
      icon: Calculator,
    },
    {
      id: 'accounting',
      title: t.accounting,
      desc: 'Journal, Ledger, Trial Balance, P&L, Balance Sheet & Tally',
      count: `${books.journal.length} വൗച്ചറുകൾ`,
      icon: Landmark,
    },
    {
      id: 'library',
      title: t.library,
      desc: 'പുസ്തക രജിസ്റ്റർ, വിതരണം & തിരികെ വാങ്ങൽ',
      count: `${state.books.length} പുസ്തകങ്ങൾ`,
      icon: BookOpen,
    },
    {
      id: 'sports',
      title: t.sports,
      desc: 'ലൈവ് ക്രിക്കറ്റ് & ടൂർണമെന്റ് സ്കോറിംഗ്',
      count: `${state.tournaments.length} മത്സരങ്ങൾ`,
      icon: Trophy,
    },
    {
      id: 'ashrayam',
      title: t.ashrayam,
      desc: '112 / 108 / 101 / 181 അടിയന്തര ഹെൽപ്പ്‌ലൈൻ',
      icon: ShieldAlert,
    },
    {
      id: 'charity',
      title: t.charity,
      desc: 'ജീവകാരുണ്യ പ്രവർത്തനങ്ങളും പ്രതിമാസ സഹായവും',
      icon: HeartHandshake,
    },
    {
      id: 'members',
      title: t.members,
      desc: 'അംഗത്വ പട്ടിക, രക്തഗ്രൂപ്പ് തിരയൽ & ഭരണസമിതി',
      count: `${state.members.length} അംഗങ്ങൾ`,
      icon: Globe,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Primary Hero Card */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900 text-white">
        <ResilientImage
          src={CLUB_IMAGES.socialCommitment}
          alt={t.clubName}
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="relative p-6 sm:p-8 lg:p-10 bg-gradient-to-r from-slate-950/95 via-slate-950/80 to-slate-950/45 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-3">
              <ResilientImage
                src={state.settings.logo || CLUB_IMAGES.logo}
                alt="Club Emblem"
                className="w-12 h-12 rounded-xl object-cover border border-white/20 shrink-0"
              />
              <div className="text-xs font-medium text-emerald-300">
                {state.settings.place || t.clubLocation}
                {state.settings.established ? ` · Est. ${state.settings.established}` : ''}
                {` · Version ${CURRENT_APP_VERSION_CODE} (v${CURRENT_APP_VERSION_NAME})`}
              </div>
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
              {t.clubName}
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              {state.settings.about}
            </p>
            <div className="pt-2 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('club_all')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-emerald-500 hover:bg-emerald-600 text-slate-950 transition-colors cursor-pointer"
              >
                <Landmark className="w-4 h-4" />
                {t.clubAll}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('special_days')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors cursor-pointer"
              >
                <PartyPopper className="w-4 h-4" />
                {t.planCelebration}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('study')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                {t.studyHub} &amp; {t.natureHub}
              </button>
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold bg-emerald-600/80 hover:bg-emerald-600 text-white border border-emerald-400/30 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp ഷെയർ
              </a>
              <button
                type="button"
                onClick={() => void handleNativeShare()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors cursor-pointer"
              >
                {shareCopied ? <Check className="w-4 h-4 text-emerald-300" /> : <Share2 className="w-4 h-4" />}
                {shareCopied ? 'ലിങ്ക് കോപ്പി ചെയ്തു' : 'ആപ്പ് ഷെയർ'}
              </button>
            </div>
          </div>

          {/* Live Financial Snapshot */}
          <div className="rounded-xl bg-white/10 backdrop-blur-md border border-white/15 p-5 min-w-[260px] space-y-3">
            <div className="text-xs font-semibold text-emerald-300">
              ക്ലബ്ബ് ഫണ്ട് &amp; ഓട്ടോ അക്കൗണ്ടിംഗ്
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-[11px] text-slate-300">{t.totalIncome}</div>
                <div className="text-lg font-bold font-mono-num text-emerald-300">
                  ₹{books.totalIncome.toLocaleString('en-IN')}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-300">{t.totalExpense}</div>
                <div className="text-lg font-bold font-mono-num text-rose-300">
                  ₹{books.totalExpense.toLocaleString('en-IN')}
                </div>
              </div>
            </div>
            <div className="pt-2 border-t border-white/15 flex items-center justify-between">
              <span className="text-xs text-slate-200">{t.netBalance}</span>
              <span className="text-lg font-bold font-mono-num text-white">
                ₹{books.netSurplus.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Today's Special Day & All Notifications Summary Strip */}
      <section className="rounded-xl border border-amber-300/70 dark:border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/25 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Bell className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-amber-700 dark:text-amber-300">
                ഇന്നത്തെ വിശേഷ ദിനവും പ്രധാന നോട്ടിഫിക്കേഷനുകളും ({state.notifications.length})
              </div>
              {todaySpecialDays.length > 0 && (
                <>
                  <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                    {todaySpecialDays[0].title}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                    {todaySpecialDays[0].description}
                  </p>
                </>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            {onOpenNotifications && (
              <button
                type="button"
                onClick={onOpenNotifications}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-700 text-white cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" />
                എല്ലാ നോട്ടിഫിക്കേഷനും കാണുക ({state.notifications.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('special_days')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
            >
              ആഘോഷ പരിപാടികൾ
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {state.notifications.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2 border-t border-amber-200/70 dark:border-amber-500/20">
            {state.notifications.slice(0, 6).map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => {
                  if (n.tabTarget) onNavigate(n.tabTarget);
                  else if (onOpenNotifications) onOpenNotifications();
                }}
                className="text-left rounded-lg border border-amber-200/80 dark:border-amber-500/30 bg-white/80 dark:bg-slate-900/80 p-3 hover:border-amber-500 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-300">
                    {n.kind === 'apk_update'
                      ? 'APK അപ്‌ഡേറ്റ്'
                      : n.kind === 'special_day'
                        ? 'വിശേഷ ദിനം / ആഘോഷം'
                        : n.kind === 'notice'
                          ? 'അറിയിപ്പ്'
                          : 'അപ്‌ഡേറ്റ്'}
                  </span>
                  {!n.read && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  )}
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white mt-1 line-clamp-1">
                  {n.title}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">
                  {n.body}
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* ആമുഖം & സ്വാഗത സന്ദേശം + കൂട്ടായ്മയിലെ പ്രവർത്തനങ്ങൾ */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              ✨ ആമുഖം &amp; സ്വാഗത സന്ദേശം
            </h2>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              ജനഹൃദയ, അടൂർ
            </span>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line font-medium">
            {ORIGINAL_CLUB_INTRO}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
            {[
              [state.members.length, 'ക്ലബ്ബ് അംഗങ്ങൾ'],
              [state.books.length, 'വായനശാല പുസ്തകങ്ങൾ'],
              [state.socialCommitment.length + state.charity.length, 'സാമൂഹിക സേവനങ്ങൾ'],
              [state.tournaments.length + state.collaborations.length, 'ടൂർണമെന്റ് & സംയുക്തം'],
            ].map(([val, label]) => (
              <div
                key={String(label)}
                className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2.5 text-center"
              >
                <div className="text-lg font-bold font-mono-num text-emerald-600 dark:text-emerald-400">
                  {val}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Committee Officers & Social Connect Card */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5 mb-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t.mainPanelCommittee}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('committee')}
                className="text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
              >
                തുറക്കുക / ചേർക്കുക
              </button>
            </div>
            {state.committee.length === 0 ? (
              <button
                type="button"
                onClick={() => onNavigate('committee')}
                className="w-full rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 text-center text-xs text-slate-600 dark:text-slate-400 hover:border-emerald-500 transition-colors cursor-pointer"
              >
                ഭാരവാഹികളെ ഇതുവരെ ചേർത്തിട്ടില്ല — മെയിൻ പാനൽ തുറന്ന് ചേർക്കുക
              </button>
            ) : (
              <div className="space-y-2">
                {state.committee.slice(0, 3).map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 dark:bg-slate-950 px-3 py-2"
                  >
                    <div>
                      <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        {c.role}
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">{c.name}</div>
                    </div>
                    {c.phone && (
                      <a
                        href={`tel:${c.phone}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 text-white text-xs font-semibold"
                      >
                        <Phone className="w-3 h-3" />
                        {c.phone}
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => onNavigate('social')}
              className="flex-1 py-2 px-3 rounded-lg text-xs font-semibold bg-pink-600/10 text-pink-700 dark:text-pink-300 border border-pink-300/50 dark:border-pink-500/30 cursor-pointer"
            >
              Instagram &amp; Facebook ഫീഡ് ({state.socialPosts.length})
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ashrayam')}
              className="py-2 px-3 rounded-lg text-xs font-semibold bg-rose-600/10 text-rose-700 dark:text-rose-300 border border-rose-300/50 dark:border-rose-500/30 cursor-pointer"
            >
              SOS: 112 / 108
            </button>
          </div>
        </div>
      </section>

      {/* Quick Navigation Modules Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            പ്രധാന വിഭാഗങ്ങളും സേവനങ്ങളും
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {quickModules.length} മോഡ്യൂളുകൾ
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onNavigate(mod.id)}
                className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-emerald-500 dark:hover:border-emerald-500/60 transition-colors flex flex-col justify-between gap-3 cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  {mod.count && (
                    <span className="text-xs font-mono-num font-semibold text-slate-500 dark:text-slate-400">
                      {mod.count}
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                    {mod.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Latest Notices & Social Commitment Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              അടുത്ത അറിയിപ്പുകളും പരിപാടികളും
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('notices')}
              className="text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
            >
              എല്ലാം കാണുക
            </button>
          </div>
          {state.notices.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
              ഇതുവരെ അറിയിപ്പുകളൊന്നും ചേർത്തിട്ടില്ല.
            </div>
          ) : (
            state.notices.slice(0, 3).map((n) => (
              <div key={n.id} className="py-2 border-b last:border-b-0 border-slate-100 dark:border-slate-800">
                <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {n.date} {n.venue ? `· ${n.venue}` : ''}
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">{n.title}</div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-2">{n.details}</p>
              </div>
            ))
          )}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t.socialCommitment}
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('social_commitment')}
              className="text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
            >
              ഗാലറി തുറക്കുക
            </button>
          </div>
          {state.socialCommitment.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
              ഇതുവരെ സാമൂഹിക പ്രതിബദ്ധത ചിത്രങ്ങൾ ചേർത്തിട്ടില്ല.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {state.socialCommitment.slice(0, 2).map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => onNavigate('social_commitment')}
                  className="relative rounded-lg overflow-hidden aspect-16/10 text-left cursor-pointer group"
                >
                  <ResilientImage
                    src={sc.image}
                    alt={sc.title}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                  <div className="absolute bottom-2 left-2.5 right-2.5 text-white text-xs font-bold line-clamp-2">
                    {sc.title}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

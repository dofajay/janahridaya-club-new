import { useEffect, useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  Building2,
  Calculator,
  Camera,
  Check,
  Copy,
  Globe,
  Handshake,
  HeartHandshake,
  Landmark,
  MapPin,
  Palette,
  Phone,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import type {
  AcademyItem,
  AccountEntry,
  ClubSettings,
  ClubState,
  CollaborationItem,
  CommitteeMember,
  GalleryItem,
  HelplineItem,
  LibraryBook,
  LiteratureItem,
  MemberRecord,
  NoticeItem,
  QuoteItem,
  SectionActivityItem,
  SocialPostItem,
  SponsorItem,
  StudyQuizQuestion,
  TournamentMatch,
  WingRecord,
} from '../types';
import type { TranslationStrings } from '../i18n/translations';
import { ORIGINAL_CLUB_INTRO } from '../data/seedData';
import { buildAccountingBooks } from '../services/accountingEngine';
import { CURRENT_APP_VERSION_CODE, CURRENT_APP_VERSION_NAME } from '../services/firebaseClient';
import { CLUB_IMAGES } from '../assets/clubImages';
import { ResilientImage } from './ResilientImage';
import { AccountingView } from './AccountingView';
import { WingsView } from './WingsView';
import { CollabView } from './CollabView';
import { ClubSectionsView } from './ClubSectionsView';

export type UnifiedClubSectionId =
  | 'club_info'
  | 'committee'
  | 'charity'
  | 'balavedi'
  | 'yuvajanavedi'
  | 'vanithavedi'
  | 'library'
  | 'sports'
  | 'arts'
  | 'members'
  | 'gallery'
  | 'social'
  | 'sponsors'
  | 'notices'
  | 'collab'
  | 'accounts'
  | 'accounting';

const SECTION_NAV: { id: UnifiedClubSectionId; label: string; icon: typeof Building2 }[] = [
  { id: 'club_info', label: 'ക്ലബ് വിവരങ്ങൾ', icon: Building2 },
  { id: 'committee', label: 'മെയിൻ പാനൽ (ഭാരവാഹികൾ)', icon: Award },
  { id: 'charity', label: 'ചാരിറ്റി & ജീവകാരുണ്യം', icon: HeartHandshake },
  { id: 'balavedi', label: 'ബാലവേദി', icon: Sparkles },
  { id: 'yuvajanavedi', label: 'യുവജനവേദി', icon: Users },
  { id: 'vanithavedi', label: 'വനിതാവേദി', icon: Award },
  { id: 'library', label: 'ലൈബ്രറി', icon: BookOpen },
  { id: 'sports', label: 'സ്പോർട്സ്', icon: Trophy },
  { id: 'arts', label: 'ആർട്സ്', icon: Palette },
  { id: 'members', label: 'അംഗങ്ങൾ', icon: Users },
  { id: 'gallery', label: 'ഗാലറി', icon: Camera },
  { id: 'social', label: 'സോഷ്യൽ കണക്ട്', icon: Globe },
  { id: 'sponsors', label: 'സ്പോൺസർമാർ', icon: Award },
  { id: 'notices', label: 'അറിയിപ്പുകൾ', icon: Bell },
  { id: 'collab', label: 'ക്ലബ് സഹകരണം', icon: Handshake },
  { id: 'accounts', label: 'വരവ് & ചെലവ്', icon: Calculator },
  { id: 'accounting', label: 'അക്കൗണ്ടിംഗ്', icon: Landmark },
];

interface ClubUnifiedPageViewProps {
  state: ClubState;
  t: TranslationStrings;
  isAdmin: boolean;
  jumpTarget: { section: UnifiedClubSectionId; ts: number } | null;
  onRequireAdmin: () => void;
  // Members & Committee & Sponsors
  onAddMemberWithDupCheck: (member: MemberRecord) => void;
  onDeleteMember: (id: string) => void;
  onAddCommitteeWithDupCheck: (c: CommitteeMember) => void;
  onDeleteCommittee: (id: string) => void;
  onAddSponsorWithDupCheck: (s: SponsorItem) => void;
  // Library
  onAddBook: (book: LibraryBook) => void;
  onAddBulkBooks: (books: LibraryBook[]) => void;
  onToggleIssueBook: (id: string, borrower?: string) => void;
  // Notices & Quotes
  onAddNotice: (notice: NoticeItem) => void;
  onDeleteNotice: (id: string) => void;
  onAddQuote: (quote: QuoteItem) => void;
  // Sports & Arts & Charity
  onAddMatch: (match: TournamentMatch) => void;
  onUpdateMatch: (match: TournamentMatch) => void;
  onDeleteMatch: (id: string) => void;
  onAddSectionActivity: (item: SectionActivityItem) => void;
  onDeleteSectionActivity: (section: 'arts' | 'charity', id: string) => void;
  onAddPatientRecord: (rec: WingRecord) => void;
  // Gallery & Social
  onAddGalleryItem: (item: GalleryItem) => void;
  onDeleteGalleryItem: (id: string) => void;
  onAddSocialPost: (post: SocialPostItem) => void;
  onLikeSocialPost: (id: string) => void;
  onDeleteSocialPost: (id: string) => void;
  // Helplines & Academy
  onAddHelpline: (h: HelplineItem) => void;
  onDeleteHelpline: (id: string) => void;
  onAddAcademy: (a: AcademyItem) => void;
  onDeleteAcademy: (id: string) => void;
  // Settings / Theme
  onUpdateSettings: (updates: Partial<ClubSettings>) => void;
  onSelectTheme: (themeId: string) => void;
  // Wings (Balavedi, Yuvajanavedi, Vanithavedi)
  onAddWingRecord: (rec: WingRecord) => void;
  onUpdateWingRecord: (rec: WingRecord) => void;
  onDeleteWingRecord: (id: string) => void;
  onAddBalavediActivity: (item: SectionActivityItem) => void;
  onAddLiteratureItem: (item: LiteratureItem) => void;
  onAddBalavediQuiz: (q: StudyQuizQuestion) => void;
  // Collab
  onAddCollaboration: (item: CollaborationItem) => void;
  onUpdateCollabStatus: (id: string, status: string) => void;
  onDeleteCollaboration: (id: string) => void;
  // Accounting & Accounts
  onAddAccountEntry: (entry: AccountEntry) => void;
  onDeleteAccountEntry: (id: string) => void;
}

export function ClubUnifiedPageView(props: ClubUnifiedPageViewProps) {
  const { state, t, isAdmin, jumpTarget } = props;
  const [activeSection, setActiveSection] = useState<UnifiedClubSectionId>('club_info');
  const [upiCopied, setUpiCopied] = useState(false);

  const books = buildAccountingBooks(state.accounts);

  const scrollToSection = (id: UnifiedClubSectionId) => {
    setActiveSection(id);
    if (id === 'club_info') {
      const el = document.getElementById('club-sec-club_info');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    const el = document.getElementById(`club-sec-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    if (!jumpTarget) return;
    setActiveSection(jumpTarget.section);
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`club-sec-${jumpTarget.section}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [jumpTarget]);

  const handleCopyUpi = () => {
    if (!state.settings.upiId) return;
    navigator.clipboard?.writeText(state.settings.upiId);
    setUpiCopied(true);
    setTimeout(() => setUpiCopied(false), 2000);
  };

  const commonSectionProps = {
    state,
    isAdmin,
    onRequireAdmin: props.onRequireAdmin,
    onAddMemberWithDupCheck: props.onAddMemberWithDupCheck,
    onDeleteMember: props.onDeleteMember,
    onAddCommitteeWithDupCheck: props.onAddCommitteeWithDupCheck,
    onDeleteCommittee: props.onDeleteCommittee,
    onAddSponsorWithDupCheck: props.onAddSponsorWithDupCheck,
    onAddBook: props.onAddBook,
    onAddBulkBooks: props.onAddBulkBooks,
    onToggleIssueBook: props.onToggleIssueBook,
    onAddNotice: props.onAddNotice,
    onDeleteNotice: props.onDeleteNotice,
    onAddQuote: props.onAddQuote,
    onAddMatch: props.onAddMatch,
    onUpdateMatch: props.onUpdateMatch,
    onDeleteMatch: props.onDeleteMatch,
    onAddSectionActivity: props.onAddSectionActivity,
    onDeleteSectionActivity: props.onDeleteSectionActivity,
    onAddGalleryItem: props.onAddGalleryItem,
    onDeleteGalleryItem: props.onDeleteGalleryItem,
    onAddSocialPost: props.onAddSocialPost,
    onLikeSocialPost: props.onLikeSocialPost,
    onDeleteSocialPost: props.onDeleteSocialPost,
    onAddHelpline: props.onAddHelpline,
    onDeleteHelpline: props.onDeleteHelpline,
    onAddAcademy: props.onAddAcademy,
    onDeleteAcademy: props.onDeleteAcademy,
    onAddPatientRecord: props.onAddPatientRecord,
    onUpdateSettings: props.onUpdateSettings,
    onSelectTheme: props.onSelectTheme,
  };

  const commonWingProps = {
    wings: state.wings,
    balavediActivities: state.balavedi,
    literatureItems: state.literatureItems,
    academy: state.academy,
    balavediQuiz: state.balavediQuiz,
    t,
    isAdmin,
    onAddWingRecord: props.onAddWingRecord,
    onUpdateWingRecord: props.onUpdateWingRecord,
    onDeleteWingRecord: props.onDeleteWingRecord,
    onAddBalavediActivity: props.onAddBalavediActivity,
    onAddLiteratureItem: props.onAddLiteratureItem,
    onAddAcademy: props.onAddAcademy,
    onDeleteAcademy: props.onDeleteAcademy,
    onAddBalavediQuiz: props.onAddBalavediQuiz,
  };

  return (
    <div className="space-y-8">
      {/* Sticky Quick-Jump Bar across all unified Club Sections */}
      <div className="sticky top-16 z-30 -mx-4 sm:-mx-6 px-4 sm:px-6 py-2.5 bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          {SECTION_NAV.map((sec) => {
            const Icon = sec.icon;
            const active = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-emerald-500 dark:bg-emerald-600'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-emerald-500/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{sec.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. ക്ലബ്ബ് വിവരങ്ങൾ (Club Info & Intro) */}
      <section id="club-sec-club_info" className="scroll-mt-36 space-y-5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="flex items-center gap-3">
                <ResilientImage
                  src={state.settings.logo || CLUB_IMAGES.logo}
                  alt={t.clubName}
                  className="w-14 h-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                />
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>{state.settings.place || t.clubLocation}</span>
                    {state.settings.established && (
                      <span>· Est. {state.settings.established}</span>
                    )}
                    <span>
                      · Version {CURRENT_APP_VERSION_CODE} (v{CURRENT_APP_VERSION_NAME})
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5">
                    {t.clubName} — സമ്പൂർണ്ണ ക്ലബ്ബ് പേജ്
                  </h1>
                </div>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {state.settings.about || ORIGINAL_CLUB_INTRO}
              </p>

              <div className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line pt-2 border-t border-slate-100 dark:border-slate-800">
                {ORIGINAL_CLUB_INTRO}
              </div>
            </div>

            <div className="shrink-0 w-full lg:w-72 space-y-3">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2.5">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  ഔദ്യോഗിക ബന്ധപ്പെടൽ &amp; സംഭാവന
                </div>
                <button
                  type="button"
                  onClick={() => scrollToSection('committee')}
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-700 text-white cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5" />
                  മെയിൻ പാനൽ (ഭാരവാഹികൾ) ({state.committee.length})
                </button>
                {state.settings.phone && (
                  <a
                    href={`tel:${state.settings.phone}`}
                    className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    {state.settings.phone}
                  </a>
                )}
                {state.settings.upiId && (
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2">
                    <span className="text-xs font-mono-num text-slate-700 dark:text-slate-300 truncate">
                      {state.settings.upiId}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 shrink-0 cursor-pointer"
                    >
                      {upiCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {upiCopied ? 'Copied' : 'UPI'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Clean Tabular Key Counts */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            {[
              [state.committee.length, 'മെയിൻ പാനൽ (ഭാരവാഹികൾ)'],
              [state.members.length, 'ക്ലബ്ബ് അംഗങ്ങൾ'],
              [state.wings.filter((w) => w.wing === 'balavedi').length, 'ബാലവേദി'],
              [state.wings.filter((w) => w.wing === 'yuvajanavedi').length, 'യുവജനവേദി'],
              [state.wings.filter((w) => w.wing === 'vanithavedi').length, 'വനിതാവേദി'],
              [`₹${books.netSurplus.toLocaleString('en-IN')}`, 'ക്ലബ്ബ് മിച്ചം / ബാലൻസ്'],
            ].map(([val, label]) => (
              <div
                key={String(label)}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3"
              >
                <div className="text-lg font-bold font-mono-num text-slate-900 dark:text-white">
                  {val}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. മെയിൻ പാനൽ — ഭരണസമിതി ഭാരവാഹികൾ */}
      <section id="club-sec-committee" className="scroll-mt-36 pt-8 border-t border-slate-200 dark:border-slate-800">
        <ClubSectionsView key="sec-committee" tab="committee" {...commonSectionProps} />
      </section>

      {/* 3. ചാരിറ്റി & ജീവകാരുണ്യം */}
      <section id="club-sec-charity" className="scroll-mt-36 pt-8 border-t border-slate-200 dark:border-slate-800">
        <ClubSectionsView key="sec-charity" tab="charity" {...commonSectionProps} />
      </section>

      {/* 3. ബാലവേദി */}
      <section id="club-sec-balavedi" className="scroll-mt-36 pt-8 border-t border-slate-200 dark:border-slate-800">
        <WingsView key="sec-balavedi" activeWing="balavedi" {...commonWingProps} />
      </section>

      {/* 4. യുവജനവേദി */}
      <section id="club-sec-yuvajanavedi" className="scroll-mt-36 pt-8 border-t border-slate-200 dark:border-slate-800">
        <WingsView key="sec-yuvajanavedi" activeWing="yuvajanavedi" {...commonWingProps} />
      </section>

      {/* 5. വനിതാവേദി */}
      <section id="club-sec-vanithavedi" className="scroll-mt-36 pt-8 border-t border-slate-200 dark:border-slate-800">
        <WingsView key="sec-vanithavedi" activeWing="vanithavedi" {...commonWingProps} />
      </section>

      {/* 6. ലൈബ്രറി */}
      <section id="club-sec-library" className="scroll-mt-36 pt-8 border-t border-slate-200 dark:border-slate-800">
        <ClubSectionsView key="sec-library" tab="library" {...commonSectionProps} />
      </section>

      {/* 7. സ്പോർട്സ് */}
      <section id="club-sec-sports" className="scroll-mt-36 pt-8 border-t border-slate-200 dark:border-slate-800">
        <ClubSectionsView key="sec-sports" tab="sports" {...commonSectionProps} />
      </section>

      {/* 8. ആർട്സ് */}
      <section id="club-sec-arts" className="scroll-mt-36 pt-8 border-t border-slate-200 dark:border-slate-800">
        <ClubSectionsView key="sec-arts" tab="arts" {...commonSectionProps} />
      </section>

      {/* 9. അംഗങ്ങൾ & ഭരണസമിതി */}
      <section id="club-sec-members" className="scroll-mt-36 pt-8 border-t border-slate-200 dark:border-slate-800">
        <ClubSectionsView key="sec-members" tab="members" {...commonSectionProps} />
      </section>

      {/* 10. ഗാലറി */}
      <section id="club-sec-gallery" className="scroll-mt-36 pt-8 border-t border-slate-200 dark:border-slate-800">
        <ClubSectionsView key="sec-gallery" tab="gallery" {...commonSectionProps} />
      </section>

      {/* 11. സോഷ്യൽ കണക്ട് */}
      <section id="club-sec-social" className="scroll-mt-36 pt-8 border-t border-slate-200 dark:border-slate-800">
        <ClubSectionsView key="sec-social" tab="social" {...commonSectionProps} />
      </section>

      {/* 12. സ്പോൺസർമാർ */}
      <section id="club-sec-sponsors" className="scroll-mt-36 pt-8 border-t border-slate-200 dark:border-slate-800">
        <ClubSectionsView key="sec-sponsors" tab="sponsors" {...commonSectionProps} />
      </section>

      {/* 13. അറിയിപ്പുകൾ */}
      <section id="club-sec-notices" className="scroll-mt-36 pt-8 border-t border-slate-200 dark:border-slate-800">
        <ClubSectionsView key="sec-notices" tab="notices" {...commonSectionProps} />
      </section>

      {/* 14. ക്ലബ് സഹകരണം */}
      <section id="club-sec-collab" className="scroll-mt-36 pt-8 border-t border-slate-200 dark:border-slate-800">
        <CollabView
          key="sec-collab"
          collaborations={state.collaborations}
          isAdmin={isAdmin}
          onAddCollaboration={props.onAddCollaboration}
          onUpdateStatus={props.onUpdateCollabStatus}
          onDeleteCollaboration={props.onDeleteCollaboration}
        />
      </section>

      {/* 15 & 16. വരവ് & ചെലവ് + ഓട്ടോമാറ്റിക് അക്കൗണ്ടിംഗ് */}
      <section id="club-sec-accounts" className="scroll-mt-36 pt-8 border-t border-slate-200 dark:border-slate-800">
        <AccountingView
          key="sec-accounts"
          initialMode="normal"
          showBothSections
          accountingSectionId="club-sec-accounting"
          accounts={state.accounts}
          settings={state.settings}
          isAdmin={isAdmin}
          onAddEntry={props.onAddAccountEntry}
          onDeleteEntry={props.onDeleteAccountEntry}
        />
      </section>
    </div>
  );
}

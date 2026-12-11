import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  ExternalLink,
  Film,
  GraduationCap,
  Grid3X3,
  Heart,
  HeartHandshake,
  Image as ImageIcon,
  LayoutList,
  Link2,
  Music,
  Palette,
  Phone,
  Plus,
  Share2,
  Shield,
  Trash2,
  Trophy,
  Upload,
  Users,
} from 'lucide-react';
import type {
  AcademyItem,
  ClubSettings,
  ClubState,
  CommitteeMember,
  GalleryItem,
  HelplineItem,
  LibraryBook,
  MemberRecord,
  NoticeItem,
  QuoteItem,
  SectionActivityItem,
  SocialPostItem,
  SponsorItem,
  TabId,
  TournamentMatch,
  WingRecord,
} from '../types';
import { DEFAULT_HELPLINES, FAMOUS_QUOTES, PRESET_THEMES } from '../data/seedData';
import { compressImageFile, extractYouTubeId } from '../services/firebaseClient';
import { ResilientImage } from './ResilientImage';
import { CLUB_IMAGES } from '../assets/clubImages';

interface ClubSectionsViewProps {
  tab: TabId;
  state: ClubState;
  onAddMemberWithDupCheck: (member: MemberRecord) => void;
  onDeleteMember: (id: string) => void;
  onAddCommitteeWithDupCheck: (c: CommitteeMember) => void;
  onDeleteCommittee: (id: string) => void;
  onAddSponsorWithDupCheck: (s: SponsorItem) => void;
  onAddBook: (book: LibraryBook) => void;
  onAddBulkBooks: (books: LibraryBook[]) => void;
  onToggleIssueBook: (id: string, borrower?: string) => void;
  onAddNotice: (notice: NoticeItem) => void;
  onDeleteNotice: (id: string) => void;
  onAddQuote: (quote: QuoteItem) => void;
  onAddMatch: (match: TournamentMatch) => void;
  onUpdateMatch: (match: TournamentMatch) => void;
  onDeleteMatch: (id: string) => void;
  onAddSectionActivity: (item: SectionActivityItem) => void;
  onDeleteSectionActivity: (section: 'arts' | 'charity', id: string) => void;
  onAddGalleryItem: (item: GalleryItem) => void;
  onDeleteGalleryItem: (id: string) => void;
  onAddSocialPost: (post: SocialPostItem) => void;
  onLikeSocialPost: (id: string) => void;
  onDeleteSocialPost: (id: string) => void;
  onAddHelpline: (h: HelplineItem) => void;
  onDeleteHelpline: (id: string) => void;
  onAddAcademy: (a: AcademyItem) => void;
  onDeleteAcademy: (id: string) => void;
  onAddPatientRecord: (rec: WingRecord) => void;
  onUpdateSettings: (updates: Partial<ClubSettings>) => void;
  onSelectTheme: (themeId: string) => void;
  isAdmin: boolean;
  onRequireAdmin?: () => void;
}

const SPORT_LABELS: Record<TournamentMatch['sport'], string> = {
  cricket: 'ക്രിക്കറ്റ്',
  football: 'ഫുട്ബോൾ',
  volleyball: 'വോളിബോൾ',
  badminton: 'ബാഡ്മിന്റൺ',
  chess: 'ചെസ്സ്',
  carrom: 'ക്യാരംസ്',
  other: 'മറ്റു കായിക ഇനങ്ങൾ',
};

export function ClubSectionsView({
  tab,
  state,
  onAddMemberWithDupCheck,
  onDeleteMember,
  onAddCommitteeWithDupCheck,
  onDeleteCommittee,
  onAddSponsorWithDupCheck,
  onAddBook,
  onAddBulkBooks,
  onToggleIssueBook,
  onAddNotice,
  onDeleteNotice,
  onAddQuote,
  onAddMatch,
  onUpdateMatch,
  onDeleteMatch,
  onAddSectionActivity,
  onDeleteSectionActivity,
  onAddGalleryItem,
  onDeleteGalleryItem,
  onAddSocialPost,
  onLikeSocialPost,
  onDeleteSocialPost,
  onAddHelpline,
  onDeleteHelpline,
  onAddAcademy,
  onDeleteAcademy,
  onAddPatientRecord,
  onUpdateSettings,
  onSelectTheme,
  isAdmin,
  onRequireAdmin,
}: ClubSectionsViewProps) {
  // Members & Committee
  const [mName, setMName] = useState('');
  const [mBlood, setMBlood] = useState('O+');
  const [mPhone, setMPhone] = useState('');
  const [mPlace, setMPlace] = useState('പന്നിവിഴ');
  const [bloodFilter, setBloodFilter] = useState('All');
  const [cName, setCName] = useState('');
  const [cRole, setCRole] = useState('പ്രസിഡന്റ്');
  const [cPhone, setCPhone] = useState('');
  const [spName, setSpName] = useState('');
  const [spTier, setSpTier] = useState('Main Sponsor');

  // Library
  const [libStatusFilter, setLibStatusFilter] = useState<'all' | 'available' | 'issued' | 'history'>('all');
  const [libSearch, setLibSearch] = useState('');
  const [libBulkMode, setLibBulkMode] = useState(false);
  const [libBulkText, setLibBulkText] = useState('');
  const [bTitle, setBTitle] = useState('');
  const [bAuthor, setBAuthor] = useState('');
  const [bNo, setBNo] = useState('');
  const [bCategory, setBCategory] = useState('നോവൽ');
  const [borrowerInput, setBorrowerInput] = useState<Record<string, string>>({});

  // Notices
  const [nTitle, setNTitle] = useState('');
  const [nType, setNType] = useState<'notice' | 'event'>('notice');
  const [nDate, setNDate] = useState(new Date().toISOString().slice(0, 10));
  const [nVenue, setNVenue] = useState('');
  const [nDetails, setNDetails] = useState('');

  // Quotes
  const [qText, setQText] = useState('');
  const [qAuthor, setQAuthor] = useState('');

  // Sports
  const [sportsSubTab, setSportsSubTab] = useState<'matches' | 'points' | 'academic'>('matches');
  const [tName, setTName] = useState('');
  const [tSport, setTSport] = useState<TournamentMatch['sport']>('cricket');
  const [teamA, setTeamA] = useState('');
  const [teamB, setTeamB] = useState('');
  const [spAcdTitle, setSpAcdTitle] = useState('');
  const [spAcdCoach, setSpAcdCoach] = useState('');
  const [spAcdSchedule, setSpAcdSchedule] = useState('');

  // Arts
  const [artsSubTab, setArtsSubTab] = useState<'programs' | 'academic'>('programs');
  const [artsTypeFilter, setArtsTypeFilter] = useState<'all' | 'individual' | 'group'>('all');
  const [artsSearch, setArtsSearch] = useState('');
  const [artTitle, setArtTitle] = useState('');
  const [artType, setArtType] = useState<'individual' | 'group'>('individual');
  const [artHighlight, setArtHighlight] = useState('');
  const [artDetails, setArtDetails] = useState('');
  const [artImage, setArtImage] = useState('');
  const [artAcdTitle, setArtAcdTitle] = useState('');
  const [artAcdCoach, setArtAcdCoach] = useState('');

  // Charity
  const [charitySubTab, setCharitySubTab] = useState<'activities' | 'patients'>('activities');
  const [chrTitle, setChrTitle] = useState('');
  const [chrCategory, setChrCategory] = useState('ഭക്ഷ്യകിറ്റ് & ചികിത്സാ സഹായം');
  const [chrHighlight, setChrHighlight] = useState('');
  const [chrDetails, setChrDetails] = useState('');
  const [patName, setPatName] = useState('');
  const [patAmount, setPatAmount] = useState('');
  const [patDetails, setPatDetails] = useState('');
  const [patPhone, setPatPhone] = useState('');

  // Gallery
  const [galFilter, setGalFilter] = useState<'all' | 'photo' | 'video' | 'audio'>('all');
  const [galType, setGalType] = useState<'photo' | 'video' | 'audio'>('photo');
  const [galTitle, setGalTitle] = useState('');
  const [galMediaUrl, setGalMediaUrl] = useState('');
  const [galImage, setGalImage] = useState('');

  // Social
  const [socialView, setSocialView] = useState<'feed' | 'grid'>('feed');
  const [showSocialConnect, setShowSocialConnect] = useState(false);
  const [igHandleEdit, setIgHandleEdit] = useState(state.settings.instagramHandle);
  const [igUrlEdit, setIgUrlEdit] = useState(state.settings.instagramUrl);
  const [fbNameEdit, setFbNameEdit] = useState(state.settings.facebookName);
  const [fbUrlEdit, setFbUrlEdit] = useState(state.settings.facebookUrl);
  const [postCaption, setPostCaption] = useState('');
  const [postLocation, setPostLocation] = useState('പന്നിവിഴ, അടൂർ');
  const [postImage, setPostImage] = useState('');
  const [postIgUrl, setPostIgUrl] = useState('');
  const [sharedPostId, setSharedPostId] = useState('');

  // Ashrayam Helpline
  const [hlName, setHlName] = useState('');
  const [hlCat, setHlCat] = useState('പ്രാദേശിക അടിയന്തര സഹായം');
  const [hlPhone, setHlPhone] = useState('');
  const [hlDetails, setHlDetails] = useState('');

  // Settings / Security PIN / Cloudinary in Themes
  const [pinInput, setPinInput] = useState(state.settings.securityPin || '');
  const [cloudNameInput, setCloudNameInput] = useState(state.settings.cloudinaryCloud || '');
  const [cloudPresetInput, setCloudPresetInput] = useState(state.settings.cloudinaryPreset || '');
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Derived point table for Sports
  const pointTable = useMemo(() => {
    const map = new Map<string, { team: string; played: number; won: number; pts: number }>();
    state.tournaments.forEach((m) => {
      if (!map.has(m.teamA)) map.set(m.teamA, { team: m.teamA, played: 0, won: 0, pts: 0 });
      if (!map.has(m.teamB)) map.set(m.teamB, { team: m.teamB, played: 0, won: 0, pts: 0 });
      if (m.status === 'completed' || m.winner) {
        const a = map.get(m.teamA)!;
        const b = map.get(m.teamB)!;
        a.played += 1;
        b.played += 1;
        if (m.winner === m.teamA) {
          a.won += 1;
          a.pts += 2;
        } else if (m.winner === m.teamB) {
          b.won += 1;
          b.pts += 2;
        } else {
          a.pts += 1;
          b.pts += 1;
        }
      }
    });
    return Array.from(map.values()).sort((x, y) => y.pts - x.pts || y.won - x.won);
  }, [state.tournaments]);

  if (tab === 'committee') {
    const sortedCommittee = [...state.committee].sort((a, b) => (a.order || 0) - (b.order || 0));
    const roleOptions = [
      'പ്രസിഡന്റ്',
      'വൈസ് പ്രസിഡന്റ്',
      'സെക്രട്ടറി',
      'ജോയിന്റ് സെക്രട്ടറി',
      'ട്രഷറർ',
      'ജോയിന്റ് ട്രഷറർ',
      'രക്ഷാധികാരി',
      'കമ്മിറ്റി അംഗം',
    ];
    return (
      <div className="space-y-6">
        <div className="pb-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
              മെയിൻ പാനൽ — ഭരണസമിതി ഭാരവാഹികൾ
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {isAdmin
                ? 'പ്രസിഡന്റ്, സെക്രട്ടറി, ട്രഷറർ & മറ്റ് പ്രധാന ഭാരവാഹികളെ ഇവിടെ ചേർക്കാം. പേര് ഇരട്ടിപ്പ് പരിശോധന ലഭ്യമാണ്.'
                : 'ക്ലബ്ബ് മെയിൻ പാനലിലെ ഭാരവാഹികളെ ഇവിടെ കാണാം. പുതിയ ഭാരവാഹികളെ ചേർക്കാൻ അഡ്മിൻ ലോഗിൻ ചെയ്യുക.'}
            </p>
          </div>
          {!isAdmin && onRequireAdmin && (
            <button
              type="button"
              onClick={onRequireAdmin}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-emerald-600 text-white shrink-0 cursor-pointer self-start"
            >
              <Shield className="w-3.5 h-3.5" />
              അഡ്മിൻ ലോഗിൻ (ഭാരവാഹികളെ ചേർക്കാൻ)
            </button>
          )}
        </div>

        {isAdmin && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!cName.trim()) return;
              onAddCommitteeWithDupCheck({
                id: `local-com-${Date.now()}`,
                name: cName.trim(),
                role: cRole.trim() || 'ഭാരവാഹി',
                phone: cPhone.trim(),
                order: state.committee.length + 1,
              });
              setCName('');
              setCPhone('');
            }}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3"
          >
            <input
              type="text"
              required
              value={cName}
              onChange={(e) => setCName(e.target.value)}
              placeholder="ഭാരവാഹിയുടെ പേര് *"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <div>
              <input
                type="text"
                list="main-panel-roles"
                value={cRole}
                onChange={(e) => setCRole(e.target.value)}
                placeholder="സ്ഥാനം (ഉദാ: പ്രസിഡന്റ്)"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <datalist id="main-panel-roles">
                {roleOptions.map((r) => (
                  <option key={r} value={r} />
                ))}
              </datalist>
            </div>
            <input
              type="tel"
              value={cPhone}
              onChange={(e) => setCPhone(e.target.value)}
              placeholder="ഫോൺ നമ്പർ"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
            >
              + മെയിൻ പാനലിൽ ചേർക്കുക
            </button>
          </form>
        )}

        {sortedCommittee.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-2">
            <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              മെയിൻ പാനൽ (ഭാരവാഹികൾ) ഇതുവരെ ചേർത്തിട്ടില്ല.
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isAdmin
                ? 'മുകളിലെ ഫോം വഴി പ്രസിഡന്റ്, സെക്രട്ടറി, ട്രഷറർ തുടങ്ങിയ ഭാരവാഹികളെ ചേർക്കാം.'
                : 'ഭാരവാഹികളെ ചേർക്കാൻ മുകളിലെ അഡ്മിൻ ലോഗിൻ ബട്ടൺ അമർത്തുക.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {sortedCommittee.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {c.role}
                  </div>
                  <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                    {c.name}
                  </div>
                  {c.phone && (
                    <a
                      href={`tel:${c.phone}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-emerald-600 mt-1"
                    >
                      <Phone className="w-3 h-3" />
                      {c.phone}
                    </a>
                  )}
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => onDeleteCommittee(c.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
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
    );
  }

  if (tab === 'members') {
    const bloodGroups = ['All', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
    const filtered = state.members.filter(
      (m) => bloodFilter === 'All' || m.bloodGroup === bloodFilter
    );
    return (
      <div className="space-y-6">
        <div className="pb-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              ക്ലബ്ബ് അംഗങ്ങൾ &amp; രക്തഗ്രൂപ്പ് ഡയറക്ടറി
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {isAdmin
                ? 'രക്തഗ്രൂപ്പ് തിരയലും പേര് ഇരട്ടിപ്പ് (Duplicate Name) മുന്നറിയിപ്പ് പരിശോധനയും ലഭ്യമാണ്.'
                : 'അംഗങ്ങളുടെ പട്ടികയും രക്തഗ്രൂപ്പ് തിരയലും ഇവിടെ കാണാം. പുതിയ അംഗങ്ങളെ ചേർക്കാൻ അഡ്മിൻ ലോഗിൻ ആവശ്യമാണ്.'}
            </p>
          </div>
          {!isAdmin && onRequireAdmin && (
            <button
              type="button"
              onClick={onRequireAdmin}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-emerald-600 text-white shrink-0 cursor-pointer self-start"
            >
              <Shield className="w-3.5 h-3.5" />
              അഡ്മിൻ ലോഗിൻ (ചേർക്കാൻ)
            </button>
          )}
        </div>

        {isAdmin && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!mName.trim()) return;
            onAddMemberWithDupCheck({
              id: `local-mem-${Date.now()}`,
              name: mName.trim(),
              memberNo: `JHK-${String(state.members.length + 1).padStart(3, '0')}`,
              bloodGroup: mBlood,
              phone: mPhone.trim(),
              place: mPlace.trim(),
              createdAt: Date.now(),
            });
            setMName('');
            setMPhone('');
          }}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid grid-cols-1 sm:grid-cols-6 gap-3"
        >
          <input
            type="text"
            required
            value={mName}
            onChange={(e) => setMName(e.target.value)}
            placeholder="പുതിയ അംഗത്തിന്റെ പേര് *"
            className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <select
            value={mBlood}
            onChange={(e) => setMBlood(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          >
            {bloodGroups
              .filter((b) => b !== 'All')
              .map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
          </select>
          <input
            type="tel"
            value={mPhone}
            onChange={(e) => setMPhone(e.target.value)}
            placeholder="ഫോൺ നമ്പർ"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={mPlace}
            onChange={(e) => setMPlace(e.target.value)}
            placeholder="സ്ഥലം"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white cursor-pointer"
          >
            + ചേർക്കുക
          </button>
        </form>
        )}

        <div className="flex flex-wrap gap-1.5">
          {bloodGroups.map((bg) => (
            <button
              key={bg}
              type="button"
              onClick={() => setBloodFilter(bg)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                bloodFilter === bg
                  ? 'bg-slate-900 text-white dark:bg-emerald-600'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {bg === 'All' ? `എല്ലാ രക്തഗ്രൂപ്പും (${state.members.length})` : bg}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            ഇതുവരെ അംഗങ്ങളെ ചേർത്തിട്ടില്ല — അഡ്മിൻ ലോഗിൻ ചെയ്ത് പുതിയ അംഗങ്ങളെ ചേർക്കാം.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filtered.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {m.memberNo || 'JHK'} · Blood: {m.bloodGroup || 'N/A'}
                  </div>
                  <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{m.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {m.place} {m.phone ? `· ${m.phone}` : ''}
                  </div>
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => onDeleteMember(m.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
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
    );
  }

  if (tab === 'library') {
    const availableCount = state.books.filter((b) => b.status === 'available').length;
    const issuedCount = state.books.filter((b) => b.status === 'issued').length;
    const filteredBooks = state.books.filter((bk) => {
      if (libStatusFilter === 'available' && bk.status !== 'available') return false;
      if (libStatusFilter === 'issued' && bk.status !== 'issued') return false;
      if (libSearch.trim()) {
        const q = libSearch.trim().toLowerCase();
        if (!`${bk.title} ${bk.author} ${bk.bookNo} ${bk.category}`.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">ജനഹൃദയ വായനശാല & ലൈബ്രറി</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              പുസ്തകങ്ങളുടെ വിവരങ്ങൾ, ബൾക്ക് അപ്‌ലോഡ്, വിതരണം (Issue), തിരികെ വാങ്ങൽ, വായനാ ചരിത്രം.
            </p>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setLibBulkMode((b) => !b)}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer self-start"
            >
              {libBulkMode ? 'ഒറ്റ പുസ്തകം ചേർക്കാൻ' : 'ഒന്നിച്ച് ചേർക്കാൻ (Bulk Add)'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="text-xs text-slate-500">ആകെ പുസ്തകങ്ങൾ</div>
            <div className="text-2xl font-bold font-mono-num mt-1">{state.books.length}</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="text-xs text-slate-500">കയ്യിലുള്ളവ (Available)</div>
            <div className="text-2xl font-bold font-mono-num text-emerald-600 mt-1">{availableCount}</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="text-xs text-slate-500">വായനയിൽ (Issued)</div>
            <div className="text-2xl font-bold font-mono-num text-amber-600 mt-1">{issuedCount}</div>
          </div>
        </div>

        {isAdmin && (libBulkMode ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const lines = libBulkText
                .split('\n')
                .map((l) => l.trim())
                .filter(Boolean);
              if (!lines.length) return;
              const created: LibraryBook[] = lines.map((line, idx) => {
                const parts = line.split('-').map((p) => p.trim());
                return {
                  id: `local-bk-${Date.now()}-${idx}`,
                  bookNo: `L-${100 + state.books.length + idx + 1}`,
                  title: parts[0] || line,
                  author: parts[1] || 'അജ്ഞാതൻ',
                  category: bCategory,
                  status: 'available',
                  createdAt: Date.now() + idx,
                };
              });
              onAddBulkBooks(created);
              setLibBulkText('');
              setLibBulkMode(false);
            }}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
          >
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              ഓരോ വരിയിലും `പുസ്തകത്തിന്റെ പേര് - എഴുത്തുകാരൻ` എന്ന രീതിയിൽ നൽകുക:
            </div>
            <textarea
              rows={4}
              required
              value={libBulkText}
              onChange={(e) => setLibBulkText(e.target.value)}
              placeholder={'ആടുജീവിതം - ബെന്യാമിൻ\nരണ്ടാമൂഴം - എം.ടി. വാസുദേവൻ നായർ'}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white cursor-pointer"
            >
              + എല്ലാം ഒന്നിച്ച് ചേർക്കുക
            </button>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!bTitle.trim()) return;
              onAddBook({
                id: `local-bk-${Date.now()}`,
                bookNo: bNo.trim() || `L-${100 + state.books.length + 1}`,
                title: bTitle.trim(),
                author: bAuthor.trim() || 'അജ്ഞാതൻ',
                category: bCategory,
                status: 'available',
                createdAt: Date.now(),
              });
              setBTitle('');
              setBAuthor('');
              setBNo('');
            }}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid grid-cols-1 sm:grid-cols-5 gap-3"
          >
            <input
              type="text"
              value={bNo}
              onChange={(e) => setBNo(e.target.value)}
              placeholder="നമ്പർ (L-104)"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              value={bTitle}
              onChange={(e) => setBTitle(e.target.value)}
              placeholder="പുസ്തകത്തിന്റെ പേര് *"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={bAuthor}
              onChange={(e) => setBAuthor(e.target.value)}
              placeholder="എഴുത്തുകാരൻ"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <select
              value={bCategory}
              onChange={(e) => setBCategory(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              {['നോവൽ', 'കഥ', 'കവിത', 'ചരിത്രം', 'ആത്മകഥ', 'ശാസ്ത്രം / പഠനം', 'ബാലസാഹിത്യം'].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white cursor-pointer"
            >
              + ചേർക്കുക
            </button>
          </form>
        ))}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', `എല്ലാം (${state.books.length})`],
                ['available', `കയ്യിലുള്ളവ (${availableCount})`],
                ['issued', `വായനയിൽ (${issuedCount})`],
                ['history', `വായിച്ചവരുടെ ചരിത്രം (${state.bookHistory.length})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setLibStatusFilter(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  libStatusFilter === id
                    ? 'bg-slate-900 text-white dark:bg-emerald-600'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={libSearch}
            onChange={(e) => setLibSearch(e.target.value)}
            placeholder="പുസ്തകം / എഴുത്തുകാരൻ തിരയുക..."
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
          />
        </div>

        {libStatusFilter === 'history' ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
            {state.bookHistory.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">വായനാ ചരിത്രങ്ങൾ ലഭ്യമല്ല.</div>
            ) : (
              state.bookHistory.map((h) => (
                <div key={h.id} className="p-4 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-sm text-slate-900 dark:text-white">{h.bookTitle}</div>
                    <div className="text-slate-500 mt-0.5">
                      വായനക്കാരൻ: {h.borrowerName} · തീയതി: {h.issueDate}
                    </div>
                  </div>
                  <span
                    className={`font-semibold ${
                      h.action === 'issued' ? 'text-amber-600' : 'text-emerald-600'
                    }`}
                  >
                    {h.action === 'issued' ? 'നൽകിയത്' : `തിരികെ ലഭിച്ചു (${h.returnDate || ''})`}
                  </span>
                </div>
              ))
            )}
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            ഇതുവരെ പുസ്തകങ്ങൾ ചേർത്തിട്ടില്ല — അഡ്മിൻ ലോഗിൻ ചെയ്ത് പുസ്തകങ്ങൾ ചേർക്കാം.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBooks.map((bk) => (
              <div
                key={bk.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-num text-slate-500">
                      {bk.bookNo} · {bk.category}
                    </span>
                    <span
                      className={`font-semibold ${
                        bk.status === 'available' ? 'text-emerald-600' : 'text-amber-600'
                      }`}
                    >
                      {bk.status === 'available' ? 'ലഭ്യമാണ്' : `വായനയിൽ: ${bk.borrowerName}`}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-emerald-500 shrink-0" />
                    {bk.title}
                  </h3>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{bk.author}</div>
                </div>
                {isAdmin && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                    {bk.status === 'available' ? (
                      <>
                        <input
                          type="text"
                          value={borrowerInput[bk.id] || ''}
                          onChange={(e) =>
                            setBorrowerInput((prev) => ({ ...prev, [bk.id]: e.target.value }))
                          }
                          placeholder="വായനക്കാരന്റെ പേര്"
                          className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            onToggleIssueBook(bk.id, borrowerInput[bk.id] || 'അംഗം');
                            setBorrowerInput((prev) => ({ ...prev, [bk.id]: '' }));
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white cursor-pointer"
                        >
                          നൽകുക
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onToggleIssueBook(bk.id)}
                        className="w-full py-1.5 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-slate-800 text-white cursor-pointer"
                      >
                        തിരികെ ലഭിച്ചു (Return)
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (tab === 'sports') {
    const sportsAcademy = state.academy.filter((a) => a.domain === 'sports');
    return (
      <div className="space-y-6">
        <div className="pb-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              സ്പോർട്സ് ടൂർണമെന്റ്, ലൈവ് സ്കോറിംഗ് & അക്കാദമിക്
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              ക്രിക്കറ്റ്, ഫുട്ബോൾ, വോളിബോൾ, ബാഡ്മിന്റൺ, ചെസ്സ്, ക്യാരംസ് ലൈവ് സ്കോറർ, പോയിന്റ് പട്ടിക & കോച്ചിംഗ്.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['matches', `മത്സരങ്ങൾ (${state.tournaments.length})`],
                ['points', 'പോയിന്റ് പട്ടിക'],
                ['academic', `അക്കാദമിക് (${sportsAcademy.length})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSportsSubTab(id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                  sportsSubTab === id
                    ? 'bg-slate-900 text-white dark:bg-emerald-600'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {sportsSubTab === 'academic' ? (
          <div className="space-y-4">
            {isAdmin && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!spAcdTitle.trim()) return;
                onAddAcademy({
                  id: `local-acd-sp-${Date.now()}`,
                  domain: 'sports',
                  category: 'സ്പോർട്സ് കോച്ചിംഗ് & ഫിറ്റ്നസ്',
                  title: spAcdTitle.trim(),
                  coachName: spAcdCoach.trim() || undefined,
                  schedule: spAcdSchedule.trim() || undefined,
                  createdAt: Date.now(),
                });
                setSpAcdTitle('');
                setSpAcdCoach('');
                setSpAcdSchedule('');
              }}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3"
            >
              <input
                type="text"
                required
                value={spAcdTitle}
                onChange={(e) => setSpAcdTitle(e.target.value)}
                placeholder="കോച്ചിംഗ് / ഫിറ്റ്നസ് ക്യാമ്പ് പേര് *"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={spAcdCoach}
                onChange={(e) => setSpAcdCoach(e.target.value)}
                placeholder="പരിശീലകൻ (Coach)"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={spAcdSchedule}
                onChange={(e) => setSpAcdSchedule(e.target.value)}
                placeholder="സമയം & ഗ്രൗണ്ട്"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <button type="submit" className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white cursor-pointer">
                + കോച്ചിംഗ് ചേർക്കുക
              </button>
            </form>
            )}
            {sportsAcademy.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
                ഇതുവരെ സ്പോർട്സ് കോച്ചിംഗ് വിവരങ്ങൾ ചേർത്തിട്ടില്ല.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sportsAcademy.map((a) => (
                  <div key={a.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-emerald-600">{a.category}</div>
                      <h4 className="text-base font-bold mt-0.5">{a.title}</h4>
                      <div className="text-xs text-slate-500 mt-1">
                        {a.coachName ? `കോച്ച്: ${a.coachName}` : ''} {a.schedule ? `· ${a.schedule}` : ''}
                      </div>
                      {a.details && <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{a.details}</p>}
                    </div>
                    {isAdmin && (
                      <button type="button" onClick={() => onDeleteAcademy(a.id)} className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer self-start">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : sportsSubTab === 'points' ? (
          pointTable.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
              പോയിന്റ് പട്ടികയ്ക്കായി ടൂർണമെന്റ് മത്സരങ്ങൾ ചേർക്കുക.
            </div>
          ) : (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3">ടീം (Team)</th>
                  <th className="p-3 text-center">കളികൾ (P)</th>
                  <th className="p-3 text-center">ജയം (W)</th>
                  <th className="p-3 text-right">പോയിന്റ് (Pts)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {pointTable.map((row) => (
                  <tr key={row.team}>
                    <td className="p-3 font-bold text-slate-900 dark:text-white">{row.team}</td>
                    <td className="p-3 text-center font-mono-num">{row.played}</td>
                    <td className="p-3 text-center font-mono-num text-emerald-600 font-bold">{row.won}</td>
                    <td className="p-3 text-right font-mono-num font-bold text-base">{row.pts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )
        ) : (
          <>
            {isAdmin && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!tName.trim() || !teamA.trim() || !teamB.trim()) return;
                onAddMatch({
                  id: `local-trn-${Date.now()}`,
                  tournamentName: tName.trim(),
                  sport: tSport,
                  teamA: teamA.trim(),
                  teamB: teamB.trim(),
                  status: 'live',
                  createdAt: Date.now(),
                  cricket: { overs: 6, bat: 'A', inn: 1, target: 0, a: { r: 0, w: 0, b: 0 }, b: { r: 0, w: 0, b: 0 } },
                  fb: { ga: 0, gb: 0, sec: 0, period: '1st Half' },
                  rk: { ca: 0, cb: 0, sa: 0, sb: 0 },
                  ch: { ws: 600, bs: 600, res: '' },
                  ot: { a: 0, b: 0 },
                });
                setTName('');
                setTeamA('');
                setTeamB('');
              }}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid grid-cols-1 sm:grid-cols-5 gap-3"
            >
              <select
                value={tSport}
                onChange={(e) => setTSport(e.target.value as TournamentMatch['sport'])}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              >
                {Object.entries(SPORT_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={tName}
                onChange={(e) => setTName(e.target.value)}
                placeholder="ടൂർണമെന്റ് പേര് *"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                value={teamA}
                onChange={(e) => setTeamA(e.target.value)}
                placeholder="ടീം A *"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                value={teamB}
                onChange={(e) => setTeamB(e.target.value)}
                placeholder="ടീം B *"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white cursor-pointer"
              >
                <Trophy className="w-4 h-4 inline mr-1" />
                തുടങ്ങുക
              </button>
            </form>
            )}

            {state.tournaments.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500">
                ഇതുവരെ ടൂർണമെന്റ് മത്സരങ്ങൾ ചേർത്തിട്ടില്ല — അഡ്മിൻ ലോഗിൻ ചെയ്ത് പുതിയ മത്സരം തുടങ്ങാം.
              </div>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {state.tournaments.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {SPORT_LABELS[m.sport]} · {m.tournamentName}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{m.status.toUpperCase()}</span>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => onDeleteMatch(m.id)}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                          aria-label="Delete match"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="text-lg font-bold text-slate-900 dark:text-white">
                    {m.teamA} vs {m.teamB}
                  </div>

                  {m.sport === 'cricket' ? (
                    <>
                      {(() => {
                        const cur = m.cricket.bat === 'A' ? m.cricket.a : m.cricket.b;
                        return (
                          <div className="text-2xl font-bold font-mono-num text-emerald-600 dark:text-emerald-400">
                            {m.cricket.bat === 'A' ? m.teamA : m.teamB}: {cur.r}/{cur.w} ({Math.floor(cur.b / 6)}.
                            {cur.b % 6} Ov)
                            {m.cricket.inn === 2 && m.cricket.target > 0 && (
                              <span className="block text-xs text-amber-500 mt-0.5">Target: {m.cricket.target}</span>
                            )}
                          </div>
                        );
                      })()}
                      {isAdmin && (
                      <div className="flex flex-wrap gap-1.5">
                        {[0, 1, 2, 3, 4, 6].map((runs) => (
                          <button
                            key={runs}
                            type="button"
                            onClick={() => {
                              const copy = structuredClone(m);
                              const inn = copy.cricket.bat === 'A' ? copy.cricket.a : copy.cricket.b;
                              inn.r += runs;
                              inn.b += 1;
                              onUpdateMatch(copy);
                            }}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white cursor-pointer"
                          >
                            +{runs}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            const copy = structuredClone(m);
                            const inn = copy.cricket.bat === 'A' ? copy.cricket.a : copy.cricket.b;
                            inn.r += 1;
                            onUpdateMatch(copy);
                          }}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 cursor-pointer"
                        >
                          WD/NB
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const copy = structuredClone(m);
                            const inn = copy.cricket.bat === 'A' ? copy.cricket.a : copy.cricket.b;
                            inn.w = Math.min(10, inn.w + 1);
                            inn.b += 1;
                            onUpdateMatch(copy);
                          }}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-100 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 cursor-pointer"
                        >
                          +Wicket
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const copy = structuredClone(m);
                            copy.cricket.target = (copy.cricket.bat === 'A' ? copy.cricket.a.r : copy.cricket.b.r) + 1;
                            copy.cricket.bat = copy.cricket.bat === 'A' ? 'B' : 'A';
                            copy.cricket.inn = 2;
                            onUpdateMatch(copy);
                          }}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-100 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 cursor-pointer"
                        >
                          2nd Inn
                        </button>
                      </div>
                      )}
                    </>
                  ) : m.sport === 'football' ? (
                    <>
                      <div className="text-2xl font-bold font-mono-num text-emerald-600">
                        {m.fb.ga} — {m.fb.gb} ({m.fb.period})
                      </div>
                      {isAdmin && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const copy = structuredClone(m);
                            copy.fb.ga += 1;
                            onUpdateMatch(copy);
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white cursor-pointer"
                        >
                          +1 Goal {m.teamA}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const copy = structuredClone(m);
                            copy.fb.gb += 1;
                            onUpdateMatch(copy);
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 text-white cursor-pointer"
                        >
                          +1 Goal {m.teamB}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const copy = structuredClone(m);
                            copy.fb.period = copy.fb.period === '1st Half' ? '2nd Half' : 'Full Time';
                            if (copy.fb.period === 'Full Time') {
                              copy.status = 'completed';
                              copy.winner = copy.fb.ga > copy.fb.gb ? copy.teamA : copy.fb.gb > copy.fb.ga ? copy.teamB : 'Draw';
                            }
                            onUpdateMatch(copy);
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-200 dark:bg-slate-800 cursor-pointer"
                        >
                          Next Half
                        </button>
                      </div>
                      )}
                    </>
                  ) : m.sport === 'volleyball' || m.sport === 'badminton' ? (
                    <>
                      <div className="text-xl font-bold font-mono-num text-emerald-600">
                        Points: {m.rk.ca} — {m.rk.cb} · Sets: {m.rk.sa} — {m.rk.sb}
                      </div>
                      {isAdmin && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const copy = structuredClone(m);
                            copy.rk.ca += 1;
                            onUpdateMatch(copy);
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white cursor-pointer"
                        >
                          +1 Pt {m.teamA}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const copy = structuredClone(m);
                            copy.rk.cb += 1;
                            onUpdateMatch(copy);
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 text-white cursor-pointer"
                        >
                          +1 Pt {m.teamB}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const copy = structuredClone(m);
                            if (copy.rk.ca >= copy.rk.cb) copy.rk.sa += 1;
                            else copy.rk.sb += 1;
                            copy.rk.ca = 0;
                            copy.rk.cb = 0;
                            onUpdateMatch(copy);
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-200 dark:bg-slate-800 cursor-pointer"
                        >
                          Finish Set
                        </button>
                      </div>
                      )}
                    </>
                  ) : m.sport === 'chess' ? (
                    <div className="flex flex-wrap gap-2">
                      <span className="w-full text-sm font-bold text-amber-600">{m.ch.res || 'മത്സരം നടക്കുന്നു'}</span>
                      {isAdmin && [
                        [`White Wins (${m.teamA})`, m.teamA],
                        [`Black Wins (${m.teamB})`, m.teamB],
                        ['Draw (½ - ½)', 'Draw'],
                      ].map(([lbl, win]) => (
                        <button
                          key={lbl}
                          type="button"
                          onClick={() => {
                            const copy = structuredClone(m);
                            copy.ch.res = lbl;
                            copy.winner = win;
                            copy.status = 'completed';
                            onUpdateMatch(copy);
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 cursor-pointer"
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <>
                      <div className="text-2xl font-bold font-mono-num text-emerald-600">
                        {m.ot.a} — {m.ot.b}
                      </div>
                      {isAdmin && (
                      <div className="flex flex-wrap gap-2">
                        {[1, 3, 5].map((pts) => (
                          <button
                            key={`a-${pts}`}
                            type="button"
                            onClick={() => {
                              const copy = structuredClone(m);
                              copy.ot.a += pts;
                              onUpdateMatch(copy);
                            }}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white cursor-pointer"
                          >
                            +{pts} {m.teamA}
                          </button>
                        ))}
                        {[1, 3, 5].map((pts) => (
                          <button
                            key={`b-${pts}`}
                            type="button"
                            onClick={() => {
                              const copy = structuredClone(m);
                              copy.ot.b += pts;
                              onUpdateMatch(copy);
                            }}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 text-white cursor-pointer"
                          >
                            +{pts} {m.teamB}
                          </button>
                        ))}
                      </div>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
            )}
          </>
        )}
      </div>
    );
  }

  if (tab === 'notices') {
    return (
      <div className="space-y-6">
        <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">അറിയിപ്പുകളും പരിപാടികളും</h2>
        </div>
        {isAdmin && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!nTitle.trim()) return;
            onAddNotice({
              id: `local-not-${Date.now()}`,
              type: nType,
              title: nTitle.trim(),
              date: nDate,
              venue: nVenue.trim() || undefined,
              details: nDetails.trim(),
              createdAt: Date.now(),
            });
            setNTitle('');
            setNVenue('');
            setNDetails('');
          }}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select
              value={nType}
              onChange={(e) => setNType(e.target.value as 'notice' | 'event')}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="notice">അറിയിപ്പ് (Notice)</option>
              <option value="event">പരിപാടി (Event)</option>
            </select>
            <input
              type="date"
              value={nDate}
              onChange={(e) => setNDate(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={nVenue}
              onChange={(e) => setNVenue(e.target.value)}
              placeholder="വേദി / സ്ഥലം"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              value={nTitle}
              onChange={(e) => setNTitle(e.target.value)}
              placeholder="അറിയിപ്പിന്റെ തലക്കെട്ട് *"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={nDetails}
              onChange={(e) => setNDetails(e.target.value)}
              placeholder="വിശദാംശങ്ങൾ..."
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white cursor-pointer"
            >
              പ്രസിദ്ധീകരിക്കുക
            </button>
          </div>
        </form>
        )}

        {state.notices.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500">
            ഇതുവരെ അറിയിപ്പുകളോ പരിപാടികളോ ചേർത്തിട്ടില്ല.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.notices.map((n) => (
              <div
                key={n.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {n.type === 'event' ? 'പരിപാടി' : 'അറിയിപ്പ്'} · {n.date} {n.venue ? `· ${n.venue}` : ''}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">{n.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">{n.details}</p>
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => onDeleteNotice(n.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 self-start cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (tab === 'ashrayam') {
    const allHelplines = [...state.helplines, ...DEFAULT_HELPLINES];
    return (
      <div className="space-y-6">
        <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">ആശ്രയം — 24×7 അടിയന്തര ഹെൽപ്പ്‌ലൈൻ</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            അടിയന്തര നമ്പറുകളും പ്രാദേശിക ആംബുലൻസ്, ബ്ലഡ് ഡോണർ, പഞ്ചായത്ത്/ഇലക്ട്രിസിറ്റി ഹെൽപ്പ്‌ലൈനുകളും ചേർക്കാം.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {[
            ['112', 'പോലീസ് / SOS'],
            ['108', 'ആംബുലൻസ്'],
            ['101', 'ഫയർ ഫോഴ്സ്'],
          ].map(([num, label]) => (
            <a
              key={num}
              href={`tel:${num}`}
              className="rounded-xl border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/30 p-4 text-center hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors"
            >
              <div className="text-2xl font-bold font-mono-num text-rose-600 dark:text-rose-400">{num}</div>
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-1">{label}</div>
            </a>
          ))}
        </div>

        {isAdmin && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!hlName.trim() || !hlPhone.trim()) return;
            onAddHelpline({
              id: `local-hl-${Date.now()}`,
              name: hlName.trim(),
              cat: hlCat.trim(),
              phone: hlPhone.trim(),
              details: hlDetails.trim() || 'പ്രാദേശിക അടിയന്തര സഹായം',
            });
            setHlName('');
            setHlPhone('');
            setHlDetails('');
          }}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid grid-cols-1 sm:grid-cols-5 gap-3"
        >
          <input
            type="text"
            required
            value={hlName}
            onChange={(e) => setHlName(e.target.value)}
            placeholder="സേവനം / വ്യക്തി പേര് *"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={hlCat}
            onChange={(e) => setHlCat(e.target.value)}
            placeholder="വിഭാഗം"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            type="tel"
            required
            value={hlPhone}
            onChange={(e) => setHlPhone(e.target.value)}
            placeholder="ഫോൺ നമ്പർ *"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono-num"
          />
          <input
            type="text"
            value={hlDetails}
            onChange={(e) => setHlDetails(e.target.value)}
            placeholder="വിവരണം"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white cursor-pointer"
          >
            + നമ്പർ ചേർക്കുക
          </button>
        </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allHelplines.map((h) => (
            <div
              key={h.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-3"
            >
              <div>
                <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">{h.cat}</div>
                <div className="text-base font-bold text-slate-900 dark:text-white">{h.name}</div>
                <div className="text-xs text-slate-500 mt-1">{h.details}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={`tel:${h.phone}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {h.phone}
                </a>
                {isAdmin && !h.isDefault && (
                  <button
                    type="button"
                    onClick={() => onDeleteHelpline(h.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'quotes') {
    const allQuotes = [...state.customQuotes, ...FAMOUS_QUOTES];
    return (
      <div className="space-y-6">
        <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">മഹദ്‌വചനങ്ങളും പ്രചോദന വാക്യങ്ങളും</h2>
        </div>
        {isAdmin && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!qText.trim()) return;
            onAddQuote({
              id: `local-q-${Date.now()}`,
              text: qText.trim(),
              author: qAuthor.trim() || 'ജനഹൃദയ',
              category: 'സന്ദേശം',
              isCustom: true,
            });
            setQText('');
            setQAuthor('');
          }}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            required
            value={qText}
            onChange={(e) => setQText(e.target.value)}
            placeholder="പുതിയ സന്ദേശം / ഉദ്ധരണി *"
            className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={qAuthor}
            onChange={(e) => setQAuthor(e.target.value)}
            placeholder="രചയിതാവ് / മഹാൻ"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white cursor-pointer"
          >
            + ചേർക്കുക
          </button>
        </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allQuotes.map((q) => (
            <div
              key={q.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
            >
              <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">{q.category}</div>
              <p className="text-base font-semibold text-slate-900 dark:text-white mt-2">“{q.text}”</p>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">— {q.author}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'sponsors') {
    return (
      <div className="space-y-6">
        <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            സ്പോൺസർമാരും അഭ്യുദയകാംക്ഷികളും
          </h2>
        </div>

        {isAdmin && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!spName.trim()) return;
            onAddSponsorWithDupCheck({
              id: `local-sp-${Date.now()}`,
              name: spName.trim(),
              tier: spTier,
              order: state.sponsors.length + 1,
            });
            setSpName('');
          }}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap gap-3"
        >
          <input
            type="text"
            required
            value={spName}
            onChange={(e) => setSpName(e.target.value)}
            placeholder="സ്പോൺസർ പേര് / സ്ഥാപനം *"
            className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <select
            value={spTier}
            onChange={(e) => setSpTier(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          >
            <option value="Main Sponsor">Main Sponsor</option>
            <option value="Gold Sponsor">Gold Sponsor</option>
            <option value="Supporter">Supporter</option>
          </select>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white cursor-pointer"
          >
            <Plus className="w-4 h-4 inline mr-1" />
            സ്പോൺസറെ ചേർക്കുക
          </button>
        </form>
        )}

        {state.sponsors.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
            ഇതുവരെ സ്പോൺസർമാരെ ചേർത്തിട്ടില്ല.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.sponsors.map((sp) => (
              <div
                key={sp.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
              >
                <div className="text-xs font-semibold text-amber-600 dark:text-amber-400">{sp.tier}</div>
                <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{sp.name}</div>
                {sp.details && <div className="text-xs text-slate-500 mt-1">{sp.details}</div>}
              </div>
            ))}
          </div>
        )}

        <h3 className="text-lg font-bold text-slate-900 dark:text-white pt-2">
          സംയുക്ത ക്ലബ്ബ് സഹകരണങ്ങൾ ({state.collaborations.length})
        </h3>
        {state.collaborations.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
            ഇതുവരെ സംയുക്ത ക്ലബ്ബ് സഹകരണങ്ങൾ ചേർത്തിട്ടില്ല.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.collaborations.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
              >
                <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                  {c.partnerClubName} · {c.status}
                </div>
                <div className="text-base font-bold text-slate-900 dark:text-white mt-1">{c.projectTitle}</div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{c.details}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (tab === 'themes') {
    return (
      <div className="space-y-6">
        <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">തീമുകൾ, നിറങ്ങൾ & ക്രമീകരണങ്ങൾ</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PRESET_THEMES.map((th) => (
            <button
              key={th.id}
              type="button"
              onClick={() => onSelectTheme(th.id)}
              className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                state.settings.themeId === th.id
                  ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-500/10'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="w-5 h-5 rounded-full" style={{ backgroundColor: th.primary }} />
                <span className="w-5 h-5 rounded-full" style={{ backgroundColor: th.navy }} />
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">{th.name}</div>
              <div className="text-xs text-slate-500 mt-0.5">{th.dark ? 'Dark Mode' : 'Light Mode'}</div>
            </button>
          ))}
        </div>

        {/* Security PIN & Cloudinary Media Storage Settings */}
        {isAdmin ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onUpdateSettings({
              securityPin: pinInput.trim(),
              cloudinaryCloud: cloudNameInput.trim(),
              cloudinaryPreset: cloudPresetInput.trim(),
            });
            setSettingsSaved(true);
            setTimeout(() => setSettingsSaved(false), 2500);
          }}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 max-w-2xl"
        >
          <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <Shield className="w-4 h-4 text-emerald-500" />
            അഡ്മിൻ സുരക്ഷ (PIN Lock) &amp; Cloudinary മീഡിയ ക്രമീകരണങ്ങൾ
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                അഡ്മിൻ PIN (ഓപ്ഷണൽ)
              </label>
              <input
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="4-6 അക്ക PIN"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Cloudinary Cloud Name
              </label>
              <input
                type="text"
                value={cloudNameInput}
                onChange={(e) => setCloudNameInput(e.target.value)}
                placeholder="cloud-name"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Upload Preset
              </label>
              <input
                type="text"
                value={cloudPresetInput}
                onChange={(e) => setCloudPresetInput(e.target.value)}
                placeholder="unsigned-preset"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white cursor-pointer"
            >
              സേവ് ചെയ്യുക
            </button>
            {settingsSaved && (
              <span className="text-xs font-semibold text-emerald-600">ക്രമീകരണങ്ങൾ സേവ് ചെയ്തു!</span>
            )}
          </div>
        </form>
        ) : (
          onRequireAdmin && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex items-center justify-between gap-4 max-w-2xl">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
                <Shield className="w-4 h-4 text-emerald-500 shrink-0" />
                അഡ്മിൻ സുരക്ഷ &amp; ക്ലബ്ബ് വിവരങ്ങൾ തിരുത്താൻ അഡ്മിൻ ലോഗിൻ ചെയ്യുക.
              </div>
              <button
                type="button"
                onClick={onRequireAdmin}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white shrink-0 cursor-pointer"
              >
                അഡ്മിൻ ലോഗിൻ
              </button>
            </div>
          )
        )}
      </div>
    );
  }

  if (tab === 'gallery') {
    const filteredGallery = state.gallery.filter(
      (g) => galFilter === 'all' || g.mediaType === galFilter
    );
    return (
      <div className="space-y-6">
        <div className="pb-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">ക്ലബ്ബ് മീഡിയ ഗാലറി</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              ഫോട്ടോകൾ, YouTube / വീഡിയോകൾ, ഓഡിയോകൾ എന്നിവ ചേർക്കുകയും കാണുകയും ചെയ്യാം.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', `എല്ലാം (${state.gallery.length})`],
                ['photo', 'ഫോട്ടോകൾ'],
                ['video', 'വീഡിയോകൾ'],
                ['audio', 'ഓഡിയോകൾ'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setGalFilter(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  galFilter === id
                    ? 'bg-slate-900 text-white dark:bg-emerald-600'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {isAdmin && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!galTitle.trim()) return;
            onAddGalleryItem({
              id: `local-gal-${Date.now()}`,
              mediaType: galType,
              title: galTitle.trim(),
              date: new Date().toISOString().slice(0, 10),
              image: galType === 'photo' ? galImage || CLUB_IMAGES.celebrationStage : undefined,
              videoUrl: galType === 'video' ? galMediaUrl.trim() : undefined,
              audioUrl: galType === 'audio' ? galMediaUrl.trim() : undefined,
              createdAt: Date.now(),
            });
            setGalTitle('');
            setGalMediaUrl('');
            setGalImage('');
          }}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select
              value={galType}
              onChange={(e) => setGalType(e.target.value as 'photo' | 'video' | 'audio')}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="photo">ഫോട്ടോ</option>
              <option value="video">വീഡിയോ (YouTube / MP4)</option>
              <option value="audio">ഓഡിയോ (MP3 URL)</option>
            </select>
            <input
              type="text"
              required
              value={galTitle}
              onChange={(e) => setGalTitle(e.target.value)}
              placeholder="തലക്കെട്ട് *"
              className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            {galType === 'photo' ? (
              <label className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer">
                <Upload className="w-4 h-4" />
                ഫോട്ടോ തിരഞ്ഞെടുക്കുക
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const dataUrl = await compressImageFile(f, 900, 0.78);
                    setGalImage(dataUrl);
                  }}
                  className="hidden"
                />
              </label>
            ) : (
              <input
                type="url"
                required
                value={galMediaUrl}
                onChange={(e) => setGalMediaUrl(e.target.value)}
                placeholder={galType === 'video' ? 'YouTube അല്ലെങ്കിൽ MP4 URL' : 'Audio MP3 URL'}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            )}
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white cursor-pointer"
          >
            + ഗാലറിയിൽ ചേർക്കുക
          </button>
        </form>
        )}

        {filteredGallery.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500">
            ഇതുവരെ ഗാലറിയിൽ ഫോട്ടോകളോ വീഡിയോകളോ ചേർത്തിട്ടില്ല.
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {filteredGallery.map((g) => {
            const ytId = g.videoUrl ? extractYouTubeId(g.videoUrl) : '';
            return (
              <div
                key={g.id}
                className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between"
              >
                {g.mediaType === 'video' && ytId ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${ytId}`}
                    title={g.title}
                    className="w-full h-48"
                    allowFullScreen
                  />
                ) : g.mediaType === 'video' && g.videoUrl ? (
                  <video src={g.videoUrl} controls className="w-full h-48 bg-black" />
                ) : g.mediaType === 'audio' && g.audioUrl ? (
                  <div className="p-6 bg-slate-100 dark:bg-slate-950 flex flex-col items-center gap-3">
                    <Music className="w-8 h-8 text-emerald-500" />
                    <audio src={g.audioUrl} controls className="w-full" />
                  </div>
                ) : (
                  <ResilientImage
                    src={g.image || CLUB_IMAGES.celebrationStage}
                    alt={g.title}
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-4 flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      {g.mediaType === 'video' ? <Film className="w-3 h-3" /> : g.mediaType === 'audio' ? <Music className="w-3 h-3" /> : <ImageIcon className="w-3 h-3" />}
                      {g.date}
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">{g.title}</div>
                  </div>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => onDeleteGalleryItem(g.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        )}
      </div>
    );
  }

  if (tab === 'social') {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 shrink-0">
              <ResilientImage
                src={state.settings.logo || CLUB_IMAGES.logo}
                alt="Club Social"
                className="w-full h-full rounded-full object-cover border-2 border-white dark:border-slate-900"
              />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {state.settings.instagramHandle} · സോഷ്യൽ ഫീഡ്
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Instagram &amp; Facebook പേജുകളുമായി ബന്ധിപ്പിച്ച കമ്മ്യൂണിറ്റി പോസ്റ്റുകൾ
              </p>
              <div className="flex flex-wrap gap-2 mt-2">
                <a
                  href={state.settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-pink-50 dark:bg-pink-500/15 text-pink-700 dark:text-pink-300"
                >
                  Instagram <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={state.settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300"
                >
                  Facebook <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSocialView('feed')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                socialView === 'feed'
                  ? 'bg-slate-900 text-white dark:bg-emerald-600'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <LayoutList className="w-3.5 h-3.5" /> Feed
            </button>
            <button
              type="button"
              onClick={() => setSocialView('grid')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                socialView === 'grid'
                  ? 'bg-slate-900 text-white dark:bg-emerald-600'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5" /> 3-Grid
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setShowSocialConnect((s) => !s)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5" /> അക്കൗണ്ട് കണക്ട്
              </button>
            )}
          </div>
        </div>

        {isAdmin && showSocialConnect && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateSettings({
                instagramHandle: igHandleEdit.trim(),
                instagramUrl: igUrlEdit.trim(),
                facebookName: fbNameEdit.trim(),
                facebookUrl: fbUrlEdit.trim(),
              });
              setShowSocialConnect(false);
            }}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid grid-cols-1 sm:grid-cols-5 gap-3"
          >
            <input
              type="text"
              value={igHandleEdit}
              onChange={(e) => setIgHandleEdit(e.target.value)}
              placeholder="IG Handle (@club)"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <input
              type="url"
              value={igUrlEdit}
              onChange={(e) => setIgUrlEdit(e.target.value)}
              placeholder="IG Profile URL"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={fbNameEdit}
              onChange={(e) => setFbNameEdit(e.target.value)}
              placeholder="Facebook Page Name"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <input
              type="url"
              value={fbUrlEdit}
              onChange={(e) => setFbUrlEdit(e.target.value)}
              placeholder="Facebook Page URL"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white cursor-pointer"
            >
              കണക്ട് സേവ്
            </button>
          </form>
        )}

        {isAdmin && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!postCaption.trim()) return;
            onAddSocialPost({
              id: `local-spost-${Date.now()}`,
              caption: postCaption.trim(),
              location: postLocation.trim() || undefined,
              date: new Date().toISOString().slice(0, 10),
              image: postImage || CLUB_IMAGES.celebrationStage,
              igPostUrl: postIgUrl.trim() || state.settings.instagramUrl,
              likes: 1,
              createdAt: Date.now(),
            });
            setPostCaption('');
            setPostImage('');
            setPostIgUrl('');
          }}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
        >
          <div className="text-sm font-bold">+ പുതിയ സോഷ്യൽ പോസ്റ്റ് ചേർക്കുക</div>
          <textarea
            rows={2}
            required
            value={postCaption}
            onChange={(e) => setPostCaption(e.target.value)}
            placeholder="പോസ്റ്റ് വിവരണം / അടിക്കുറിപ്പ് *"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={postLocation}
              onChange={(e) => setPostLocation(e.target.value)}
              placeholder="സ്ഥലം"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
            />
            <input
              type="url"
              value={postIgUrl}
              onChange={(e) => setPostIgUrl(e.target.value)}
              placeholder="Instagram/FB Post Link"
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
            />
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              ഫോട്ടോ
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const dataUrl = await compressImageFile(f, 900, 0.78);
                  setPostImage(dataUrl);
                }}
                className="hidden"
              />
            </label>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white cursor-pointer"
            >
              പോസ്റ്റ് ചെയ്യുക
            </button>
          </div>
        </form>
        )}

        {state.socialPosts.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500">
            ഇതുവരെ സോഷ്യൽ പോസ്റ്റുകൾ ചേർത്തിട്ടില്ല.
          </div>
        ) : (
        <div className={socialView === 'grid' ? 'grid grid-cols-1 sm:grid-cols-3 gap-4' : 'grid grid-cols-1 md:grid-cols-2 gap-5'}>
          {state.socialPosts.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between"
            >
              {p.image && (
                <ResilientImage
                  src={p.image}
                  alt={p.caption}
                  className={socialView === 'grid' ? 'w-full aspect-square object-cover' : 'w-full h-56 object-cover'}
                />
              )}
              <div className="p-4 space-y-2.5">
                <div className="text-xs text-slate-500 flex items-center justify-between">
                  <span>{p.location || 'പന്നിവിഴ, അടൂർ'} · {p.date}</span>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => onDeleteSocialPost(p.id)}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <p className="text-sm text-slate-800 dark:text-slate-200">{p.caption}</p>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => onLikeSocialPost(p.id)}
                    className={`inline-flex items-center gap-1.5 font-semibold cursor-pointer ${
                      p.likedByMe ? 'text-rose-600' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${p.likedByMe ? 'fill-rose-600 text-rose-600' : ''}`} />
                    {p.likes} Likes
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(p.caption);
                      setSharedPostId(p.id);
                      setTimeout(() => setSharedPostId(''), 2000);
                    }}
                    className="inline-flex items-center gap-1 text-emerald-600 font-semibold cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    {sharedPostId === p.id ? 'Copied' : 'ഷെയർ'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>
    );
  }

  // Arts or Charity complete sub-tabbed views
  if (tab === 'arts') {
    const artsAcademy = state.academy.filter((a) => a.domain === 'arts');
    const filteredArts = state.arts.filter((item) => {
      if (artsTypeFilter !== 'all' && item.competitionType !== artsTypeFilter) return false;
      if (artsSearch.trim()) {
        const q = artsSearch.trim().toLowerCase();
        if (!`${item.title} ${item.details} ${item.highlight || ''}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });

    return (
      <div className="space-y-6">
        <div className="pb-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">കല & സർഗ്ഗവേദി (Arts)</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              വ്യക്തിഗത / ഗ്രൂപ്പ് കലാമത്സരങ്ങളും കലാപഠന അക്കാദമിക് ഗൈഡൻസും.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setArtsSubTab('programs')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                artsSubTab === 'programs'
                  ? 'bg-slate-900 text-white dark:bg-emerald-600'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              മത്സരങ്ങളും പരിപാടികളും ({state.arts.length})
            </button>
            <button
              type="button"
              onClick={() => setArtsSubTab('academic')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                artsSubTab === 'academic'
                  ? 'bg-slate-900 text-white dark:bg-emerald-600'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              അക്കാദമിക് ({artsAcademy.length})
            </button>
          </div>
        </div>

        {artsSubTab === 'academic' ? (
          <div className="space-y-4">
            {isAdmin && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!artAcdTitle.trim()) return;
                onAddAcademy({
                  id: `local-acd-art-${Date.now()}`,
                  domain: 'arts',
                  category: 'കലാപഠനം & ഗൈഡൻസ്',
                  title: artAcdTitle.trim(),
                  coachName: artAcdCoach.trim() || undefined,
                  createdAt: Date.now(),
                });
                setArtAcdTitle('');
                setArtAcdCoach('');
              }}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              <input
                type="text"
                required
                value={artAcdTitle}
                onChange={(e) => setArtAcdTitle(e.target.value)}
                placeholder="സംഗീതം / നൃത്തം / ചിത്രരചന ക്ലാസ് *"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={artAcdCoach}
                onChange={(e) => setArtAcdCoach(e.target.value)}
                placeholder="ഗുരു / അധ്യാപകൻ"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <button type="submit" className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white cursor-pointer">
                + കലാപഠനം ചേർക്കുക
              </button>
            </form>
            )}
            {artsAcademy.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
                ഇതുവരെ കലാപഠന ക്ലാസ്സുകൾ ചേർത്തിട്ടില്ല.
              </div>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {artsAcademy.map((a) => (
                <div key={a.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-emerald-600">{a.category}</div>
                    <h4 className="text-base font-bold mt-0.5">{a.title}</h4>
                    {a.coachName && <div className="text-xs text-slate-500 mt-1">അധ്യാപകൻ: {a.coachName}</div>}
                    {a.details && <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{a.details}</p>}
                  </div>
                  {isAdmin && (
                    <button type="button" onClick={() => onDeleteAcademy(a.id)} className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer self-start">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            )}
          </div>
        ) : (
          <>
            {isAdmin && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!artTitle.trim()) return;
                onAddSectionActivity({
                  id: `local-art-${Date.now()}`,
                  section: 'arts',
                  category: artType === 'individual' ? 'വ്യക്തിഗത ഇനങ്ങൾ' : 'ഗ്രൂപ്പ് മത്സരങ്ങൾ',
                  competitionType: artType,
                  title: artTitle.trim(),
                  date: new Date().toISOString().slice(0, 10),
                  highlight: artHighlight.trim() || undefined,
                  details: artDetails.trim(),
                  image: artImage || undefined,
                  createdAt: Date.now(),
                });
                setArtTitle('');
                setArtHighlight('');
                setArtDetails('');
                setArtImage('');
              }}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <select
                  value={artType}
                  onChange={(e) => setArtType(e.target.value as 'individual' | 'group')}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                >
                  <option value="individual">വ്യക്തിഗത ഇനം (Individual)</option>
                  <option value="group">ഗ്രൂപ്പ് മത്സരം (Group)</option>
                </select>
                <input
                  type="text"
                  required
                  value={artTitle}
                  onChange={(e) => setArtTitle(e.target.value)}
                  placeholder="കലാ പരിപാടിയുടെ പേര് *"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={artHighlight}
                  onChange={(e) => setArtHighlight(e.target.value)}
                  placeholder="വിജയി / ഹൈലൈറ്റ്"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={artDetails}
                  onChange={(e) => setArtDetails(e.target.value)}
                  placeholder="വിവരണം"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer">
                  <Palette className="w-3.5 h-3.5" />
                  ഫോട്ടോ അപ്‌ലോഡ്
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setArtImage(await compressImageFile(f, 800, 0.76));
                    }}
                    className="hidden"
                  />
                </label>
                <button type="submit" className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white cursor-pointer">
                  + ചേർക്കുക
                </button>
              </div>
            </form>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-1.5">
                {(
                  [
                    ['all', 'എല്ലാം'],
                    ['individual', 'വ്യക്തിഗത ഇനങ്ങൾ'],
                    ['group', 'ഗ്രൂപ്പ് മത്സരങ്ങൾ'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setArtsTypeFilter(id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      artsTypeFilter === id
                        ? 'bg-slate-900 text-white dark:bg-emerald-600'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <input
                type="search"
                value={artsSearch}
                onChange={(e) => setArtsSearch(e.target.value)}
                placeholder="തിരയുക..."
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
              />
            </div>

            {filteredArts.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500">
                ഇതുവരെ കലാ പരിപാടികളൊന്നും ചേർത്തിട്ടില്ല.
              </div>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredArts.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
                >
                  {item.image && <ResilientImage src={item.image} alt={item.title} className="w-full h-44 object-cover" />}
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                        {item.category} · {item.date}
                      </span>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => onDeleteSectionActivity('arts', item.id)}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">{item.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">{item.details}</p>
                    {item.highlight && (
                      <div className="text-xs font-semibold text-amber-600 dark:text-amber-400 mt-2 flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {item.highlight}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            )}
          </>
        )}
      </div>
    );
  }

  // Charity tab (including Patient Care & Monthly Support sub-tab!)
  const patientCareList = state.wings.filter((w) => w.wing === 'patients');
  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">ജീവകാരുണ്യ പ്രവർത്തനങ്ങൾ & രോഗി പരിപാലനം</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            ഭക്ഷ്യകിറ്റ് വിതരണം, ചികിത്സാ സഹായം, പ്രതിമാസ രോഗി പരിപാലന പദ്ധതി.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setCharitySubTab('activities')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              charitySubTab === 'activities'
                ? 'bg-slate-900 text-white dark:bg-emerald-600'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            ജീവകാരുണ്യ പ്രവർത്തനങ്ങൾ ({state.charity.length})
          </button>
          <button
            type="button"
            onClick={() => setCharitySubTab('patients')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              charitySubTab === 'patients'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <HeartHandshake className="w-3.5 h-3.5" />
            രോഗി പരിപാലനം & പ്രതിമാസ സഹായം ({patientCareList.length})
          </button>
        </div>
      </div>

      {charitySubTab === 'patients' ? (
        <div className="space-y-5">
          {isAdmin && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!patName.trim()) return;
              onAddPatientRecord({
                id: `local-pat-${Date.now()}`,
                wing: 'patients',
                roleType: 'other',
                position: 'പ്രതിമാസ സഹായ ഗുണഭോക്താവ്',
                name: patName.trim(),
                category: 'പ്രതിമാസ സഹായം',
                phone: patPhone.trim() || undefined,
                details: patDetails.trim() || 'ചികിത്സാ & മരുന്ന് സഹായം',
                isMonthly: true,
                monthlyAmount: Number(patAmount) || 0,
                date: new Date().toISOString().slice(0, 10),
                createdAt: Date.now(),
              });
              setPatName('');
              setPatAmount('');
              setPatDetails('');
              setPatPhone('');
            }}
            className="rounded-xl border border-rose-200 dark:border-rose-500/30 bg-white dark:bg-slate-900 p-4 grid grid-cols-1 sm:grid-cols-5 gap-3"
          >
            <input
              type="text"
              required
              value={patName}
              onChange={(e) => setPatName(e.target.value)}
              placeholder="രോഗിയുടെ / കുടുംബത്തിന്റെ പേര് *"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              type="number"
              value={patAmount}
              onChange={(e) => setPatAmount(e.target.value)}
              placeholder="പ്രതിമാസ തുക (₹)"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono-num"
            />
            <input
              type="tel"
              value={patPhone}
              onChange={(e) => setPatPhone(e.target.value)}
              placeholder="ഫോൺ"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={patDetails}
              onChange={(e) => setPatDetails(e.target.value)}
              placeholder="ചികിത്സാ വിവരങ്ങൾ"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-rose-600 text-white cursor-pointer"
            >
              + പ്രതിമാസ സഹായം ചേർക്കുക
            </button>
          </form>
          )}

          {patientCareList.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
              പ്രതിമാസ രോഗി പരിപാലന പട്ടികയിൽ ഗുണഭോക്താക്കളെ ചേർക്കാൻ മുകളിലെ ഫോം ഉപയോഗിക്കുക.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {patientCareList.map((p) => (
                <div key={p.id} className="rounded-xl border border-rose-200 dark:border-rose-500/30 bg-white dark:bg-slate-900 p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-rose-600">പ്രതിമാസ സഹായ പദ്ധതി</span>
                    {p.monthlyAmount ? (
                      <span className="font-mono-num font-bold text-emerald-600">₹{p.monthlyAmount}/മാസം</span>
                    ) : null}
                  </div>
                  <div className="text-base font-bold">{p.name}</div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">{p.details}</p>
                  {p.phone && (
                    <a href={`tel:${p.phone}`} className="text-xs font-semibold text-emerald-600 inline-block mt-1">
                      ഫോൺ: {p.phone}
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {isAdmin && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!chrTitle.trim()) return;
              onAddSectionActivity({
                id: `local-chr-${Date.now()}`,
                section: 'charity',
                category: chrCategory,
                title: chrTitle.trim(),
                date: new Date().toISOString().slice(0, 10),
                highlight: chrHighlight.trim() || undefined,
                details: chrDetails.trim(),
                createdAt: Date.now(),
              });
              setChrTitle('');
              setChrHighlight('');
              setChrDetails('');
            }}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid grid-cols-1 sm:grid-cols-5 gap-3"
          >
            <input
              type="text"
              value={chrCategory}
              onChange={(e) => setChrCategory(e.target.value)}
              placeholder="വിഭാഗം"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              value={chrTitle}
              onChange={(e) => setChrTitle(e.target.value)}
              placeholder="പ്രവർത്തനത്തിന്റെ പേര് *"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={chrHighlight}
              onChange={(e) => setChrHighlight(e.target.value)}
              placeholder="ഗുണഭോക്താക്കൾ / ഹൈലൈറ്റ്"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={chrDetails}
              onChange={(e) => setChrDetails(e.target.value)}
              placeholder="വിവരണം"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white cursor-pointer"
            >
              + ചേർക്കുക
            </button>
          </form>
          )}

          {state.charity.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500">
              ഇതുവരെ ജീവകാരുണ്യ പ്രവർത്തനങ്ങൾ ചേർത്തിട്ടില്ല.
            </div>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.charity.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
              >
                {item.image && <ResilientImage src={item.image} alt={item.title} className="w-full h-44 object-cover" />}
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                      {item.category} · {item.date}
                    </span>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => onDeleteSectionActivity('charity', item.id)}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">{item.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">{item.details}</p>
                  {item.highlight && (
                    <div className="text-xs font-semibold text-amber-600 dark:text-amber-400 mt-2 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {item.highlight}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          )}
        </>
      )}
    </div>
  );
}

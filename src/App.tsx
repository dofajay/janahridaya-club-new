import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  Calculator,
  Camera,
  Check,
  Compass,
  Copy,
  Download,
  Feather,
  Globe,
  Handshake,
  Home,
  Landmark,
  Languages,
  Loader2,
  LogIn,
  LogOut,
  Menu,
  Monitor,
  Moon,
  Palette,
  PartyPopper,
  Smartphone,
  Sun,
  Trees,
  Users,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  AppLanguageCode,
  AppNotification,
  ClubSettings,
  ClubState,
  CommitteeMember,
  DuplicateMatch,
  MemberRecord,
  SponsorItem,
  TabId,
  WingRecord,
} from './types';
import { APP_LANGUAGES, getTranslations } from './i18n/translations';
import {
  BUILTIN_SPECIAL_DAYS,
  DEFAULT_SETTINGS,
  INITIAL_STATE,
  INITIAL_STUDY_QUIZ,
  INITIAL_STUDY_SUBJECTS,
  INITIAL_TRAVEL_PLACES,
  PRESET_THEMES,
} from './data/seedData';
import {
  CURRENT_APP_VERSION_CODE,
  CURRENT_APP_VERSION_NAME,
  DEFAULT_APK_URL,
  GH_REPO,
  deleteRemoteDoc,
  loginAdmin,
  logoutAdmin,
  saveRemoteSettings,
  subscribeAuth,
  subscribeCollection,
  subscribeSettingsDoc,
  upsertRemoteDoc,
} from './services/firebaseClient';
import {
  copyGithubIndexHtml,
  isAiStudioPreview,
} from './services/githubExport';
import { findDuplicateNames } from './services/duplicateChecker';
import { ApkUpdateModal, type ApkCheckResult } from './components/ApkUpdateModal';
import { DuplicateAlertModal } from './components/DuplicateAlertModal';
import { HomeDashboardView } from './components/HomeDashboardView';
import { SocialCommitmentView } from './components/SocialCommitmentView';
import { SpecialDaysView } from './components/SpecialDaysView';
import { WingsView } from './components/WingsView';
import { StudyHubView } from './components/StudyHubView';
import { NatureHubView } from './components/NatureHubView';
import { LanguageStudioView } from './components/LanguageStudioView';
import { ClubSectionsView } from './components/ClubSectionsView';
import { ClubUnifiedPageView, type UnifiedClubSectionId } from './components/ClubUnifiedPageView';
import { LiteratureView } from './components/LiteratureView';
import { TravelView } from './components/TravelView';

const UNIFIED_CLUB_TABS = new Set<TabId>([
  'club_all',
  'committee',
  'charity',
  'balavedi',
  'yuvajanavedi',
  'vanithavedi',
  'library',
  'sports',
  'arts',
  'members',
  'gallery',
  'social',
  'sponsors',
  'notices',
  'accounts',
  'accounting',
  'collab',
]);

const LS_STATE_KEY = 'jhk_club_state_v2';
const LS_LANG_KEY = 'jhk_app_lang';
const LS_DESKTOP_KEY = 'jhk_desktop_view_v2';
const LS_SEED_CLEANED_KEY = 'jhk_seed_cleaned_v4';

function loadSavedState(): ClubState {
  try {
    const raw = localStorage.getItem(LS_STATE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<ClubState>;

    const seedSubjectMap = new Map(INITIAL_STUDY_SUBJECTS.map((s) => [s.id, s]));
    const loadedExistingSubjects =
      Array.isArray(parsed.studySubjects) && parsed.studySubjects.length > 0
        ? parsed.studySubjects.map((sub) => {
            const seed = seedSubjectMap.get(sub.id);
            if (!seed) return sub;
            const seedTopicMap = new Map(seed.topics.map((tp) => [tp.id, tp]));
            const seedChannelKeys = new Set(
              (sub.youtubeChannels || []).map((c) => `${c.name}-${c.language || 'ml'}`)
            );
            const mergedChannels = [
              ...(sub.youtubeChannels || []),
              ...(seed.youtubeChannels || []).filter(
                (sc) => !seedChannelKeys.has(`${sc.name}-${sc.language || 'ml'}`)
              ),
            ];
            return {
              ...sub,
              youtubeChannels: mergedChannels,
              topics: sub.topics.map((tp) => {
                const seedTp = seedTopicMap.get(tp.id);
                if (!seedTp) return tp;
                const existingUrls = new Set((tp.videos || []).map((v) => v.url));
                const mergedVideos = [
                  ...(tp.videos || []),
                  ...(seedTp.videos || []).filter((sv) => !existingUrls.has(sv.url)),
                ];
                return {
                  ...tp,
                  videos: mergedVideos,
                };
              }),
            };
          })
        : INITIAL_STUDY_SUBJECTS;

    // Ensure brand-new seed subjects (e.g. Law & Constitutional Rights) are added for returning users
    const existingSubjectIds = new Set(loadedExistingSubjects.map((s) => s.id));
    const loadedSubjects = [
      ...loadedExistingSubjects,
      ...INITIAL_STUDY_SUBJECTS.filter((seedSub) => !existingSubjectIds.has(seedSub.id)),
    ];

    const existingQuizIds = new Set((parsed.studyQuiz || []).map((q) => q.id));
    const loadedStudyQuiz =
      Array.isArray(parsed.studyQuiz) && parsed.studyQuiz.length > 0
        ? [
            ...parsed.studyQuiz,
            ...INITIAL_STUDY_QUIZ.filter((sq) => !existingQuizIds.has(sq.id)),
          ]
        : INITIAL_STUDY_QUIZ;

    const seedTravelMap = new Map(INITIAL_TRAVEL_PLACES.map((p) => [p.id, p]));
    const loadedTravelPlaces =
      Array.isArray(parsed.travelPlaces) && parsed.travelPlaces.length > 0
        ? parsed.travelPlaces.map((pl) => {
            const seedPl = seedTravelMap.get(pl.id);
            if (!seedPl) return pl;
            const existingUrls = new Set((pl.videos || []).map((v) => v.url));
            const mergedVideos = [
              ...(pl.videos || []),
              ...(seedPl.videos || []).filter((sv) => !existingUrls.has(sv.url)),
            ];
            return { ...pl, videos: mergedVideos };
          })
        : INITIAL_STATE.travelPlaces;

    const shouldStripSeed = !localStorage.getItem(LS_SEED_CLEANED_KEY);
    const stripByIds = <T extends { id: string }>(arr: T[] | undefined, idsToRemove: Set<string>): T[] => {
      const list = Array.isArray(arr) ? arr : [];
      return shouldStripSeed ? list.filter((item) => !idsToRemove.has(item.id)) : list;
    };

    const parsedSettings = { ...INITIAL_STATE.settings, ...(parsed.settings || {}) };
    if (parsedSettings.updateVersionCode === 17 && parsedSettings.updateVersionName === '2.2.0') {
      parsedSettings.updateVersionCode = CURRENT_APP_VERSION_CODE;
      parsedSettings.updateVersionName = CURRENT_APP_VERSION_NAME;
    }
    if (
      parsedSettings.about &&
      parsedSettings.about.startsWith('അംബേദ്കർനഗർ, പന്നിവിഴ, അടൂർ, പത്തനംതിട്ട പ്രദേശത്തെ സാമൂഹിക-സാംസ്കാരിക')
    ) {
      parsedSettings.about = DEFAULT_SETTINGS.about;
      parsedSettings.place = DEFAULT_SETTINGS.place;
      parsedSettings.established = DEFAULT_SETTINGS.established;
    }
    if (shouldStripSeed && parsedSettings.phone === '9447001001') {
      parsedSettings.phone = '';
    }

    const cleanedState: ClubState = {
      ...INITIAL_STATE,
      ...parsed,
      committee: stripByIds(parsed.committee, new Set(['com-1', 'com-2', 'com-3'])),
      members: stripByIds(parsed.members, new Set(['mem-1', 'mem-2', 'mem-3'])),
      wings: stripByIds(
        parsed.wings,
        new Set(['wg-van-1', 'wg-van-2', 'wg-van-3', 'wg-yuva-1', 'wg-yuva-2', 'wg-bala-1', 'wg-bala-2'])
      ),
      socialCommitment: stripByIds(parsed.socialCommitment, new Set(['sc-1', 'sc-2', 'sc-3'])),
      celebrations: stripByIds(parsed.celebrations, new Set(['cel-1'])),
      accounts: stripByIds(parsed.accounts, new Set(['acc-1', 'acc-2', 'acc-3'])),
      notices: stripByIds(parsed.notices, new Set(['not-1', 'not-2'])),
      gallery: stripByIds(parsed.gallery, new Set(['gal-1', 'gal-2'])),
      books: stripByIds(parsed.books, new Set(['bk-1', 'bk-2', 'bk-3'])),
      bookHistory: stripByIds(parsed.bookHistory, new Set(['bh-1'])),
      arts: stripByIds(parsed.arts, new Set(['art-1'])),
      charity: stripByIds(parsed.charity, new Set(['chr-1'])),
      balavedi: stripByIds(parsed.balavedi, new Set(['bal-1'])),
      collaborations: stripByIds(parsed.collaborations, new Set(['col-1', 'col-2'])),
      sponsors: stripByIds(parsed.sponsors, new Set(['sp-1'])),
      tournaments: stripByIds(parsed.tournaments, new Set(['trn-1'])),
      socialPosts: stripByIds(parsed.socialPosts, new Set(['spost-1', 'spost-2', 'spost-3'])),
      academy: stripByIds(parsed.academy, new Set(['acd-sp-1', 'acd-art-1', 'acd-bal-1', 'acd-yuv-1'])),
      studySubjects: loadedSubjects,
      studyQuiz: loadedStudyQuiz,
      literatureItems:
        Array.isArray(parsed.literatureItems) && parsed.literatureItems.length > 0
          ? parsed.literatureItems
          : INITIAL_STATE.literatureItems,
      travelPlaces: loadedTravelPlaces,
      balavediQuiz:
        Array.isArray(parsed.balavediQuiz) && parsed.balavediQuiz.length > 0
          ? parsed.balavediQuiz
          : INITIAL_STATE.balavediQuiz,
      settings: parsedSettings,
    };

    if (shouldStripSeed) {
      localStorage.setItem(LS_SEED_CLEANED_KEY, '1');
    }

    return cleanedState;
  } catch {
    return INITIAL_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<ClubState>(() => loadSavedState());
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [clubJumpTarget, setClubJumpTarget] = useState<{
    section: UnifiedClubSectionId;
    ts: number;
  } | null>(null);
  const [lang, setLang] = useState<AppLanguageCode>(() => {
    const saved = localStorage.getItem(LS_LANG_KEY) as AppLanguageCode | null;
    return saved && APP_LANGUAGES.some((l) => l.code === saved) ? saved : 'ml';
  });
  const [desktopView, setDesktopView] = useState<boolean>(() => {
    return localStorage.getItem(LS_DESKTOP_KEY) === '1';
  });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState<'all' | 'special_day' | 'notice' | 'apk_update'>('all');
  const [apkModalOpen, setApkModalOpen] = useState(false);
  const [apkChecking, setApkChecking] = useState(false);
  const [copyingHtml, setCopyingHtml] = useState(false);
  const [copiedHtmlDone, setCopiedHtmlDone] = useState(false);
  const [manualCopyHtml, setManualCopyHtml] = useState<string | null>(null);

  // Admin auth modal
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [passInput, setPassInput] = useState('');
  const [authError, setAuthError] = useState('');

  // Duplicate Name Alert Modal
  const [dupPrompt, setDupPrompt] = useState<{
    name: string;
    matches: DuplicateMatch[];
    onProceed: () => void;
  } | null>(null);

  const [toastMsg, setToastMsg] = useState('');

  const t = useMemo(() => getTranslations(lang), [lang]);
  const [showGithubExport, setShowGithubExport] = useState<boolean>(() => isAiStudioPreview());

  useEffect(() => {
    const syncPreviewState = () => setShowGithubExport(isAiStudioPreview());
    syncPreviewState();
    const timer = window.setTimeout(syncPreviewState, 450);
    const mq = window.matchMedia?.('(display-mode: standalone)');
    mq?.addEventListener?.('change', syncPreviewState);
    return () => {
      window.clearTimeout(timer);
      mq?.removeEventListener?.('change', syncPreviewState);
    };
  }, []);
  const isAdmin = Boolean(adminUser);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  }, []);

  const requireAdmin = useCallback(
    (action: () => void) => {
      if (!adminUser) {
        setAuthModalOpen(true);
        showToast('ആളുകളെയും വിവരങ്ങളും ചേർക്കാൻ അഡ്മിൻ ലോഗിൻ ചെയ്യുക.');
        return;
      }
      action();
    },
    [adminUser, showToast]
  );

  const handleCopyGithubHtml = useCallback(async () => {
    setCopyingHtml(true);
    try {
      const { sizeKb, copied, html } = await copyGithubIndexHtml();
      if (copied) {
        setCopiedHtmlDone(true);
        setTimeout(() => setCopiedHtmlDone(false), 3000);
        showToast(`GitHub index.html കോപ്പി ചെയ്തു! (${sizeKb} KB)`);
      } else {
        setManualCopyHtml(html);
      }
    } catch {
      showToast('GitHub index.html കോപ്പി ചെയ്യാനായില്ല — വീണ്ടും ശ്രമിക്കുക.');
    } finally {
      setCopyingHtml(false);
    }
  }, [showToast]);

  // Persist ClubState to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(LS_STATE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota exceeded
    }
  }, [state]);

  useEffect(() => {
    localStorage.setItem(LS_LANG_KEY, lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(LS_DESKTOP_KEY, desktopView ? '1' : '0');
  }, [desktopView]);

  // Apply Dark / Light theme cleanly
  useEffect(() => {
    const theme = PRESET_THEMES.find((x) => x.id === state.settings.themeId) || PRESET_THEMES[0];
    document.documentElement.classList.toggle('dark', theme.dark);
    document.documentElement.style.setProperty('--jhk-accent', theme.primary);
    document.documentElement.style.setProperty('--jhk-navy', theme.navy);
    const meta = document.getElementById('metaThemeColor');
    if (meta) meta.setAttribute('content', theme.navy);
  }, [state.settings.themeId]);

  // Firebase Auth & Realtime Firestore Sync
  useEffect(() => {
    const unsubAuth = subscribeAuth((u) => setAdminUser(u));
    const unsubSettings = subscribeSettingsDoc((remote) => {
      const cleaned = { ...remote } as Partial<ClubSettings>;
      if (cleaned.updateVersionCode === 17 && cleaned.updateVersionName === '2.2.0') {
        delete cleaned.updateVersionCode;
        delete cleaned.updateVersionName;
      }
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...cleaned } as ClubSettings,
      }));
    });
    const unsubWings = subscribeCollection<WingRecord>('wings', (rows) => {
      if (rows.length > 0) {
        setState((prev) => ({ ...prev, wings: rows }));
      }
    });
    const unsubMembers = subscribeCollection<MemberRecord>('members', (rows) => {
      if (rows.length > 0) {
        setState((prev) => ({ ...prev, members: rows }));
      }
    });
    return () => {
      unsubAuth();
      unsubSettings();
      unsubWings();
      unsubMembers();
    };
  }, []);

  // Combine Built-in + Custom Special Days and detect today's events
  const allSpecialDays = useMemo(
    () => [...state.customSpecialDays, ...BUILTIN_SPECIAL_DAYS],
    [state.customSpecialDays]
  );

  const todaySpecialDays = useMemo(() => {
    const now = new Date();
    const m = now.getMonth() + 1;
    const d = now.getDate();
    return allSpecialDays.filter((item) => item.month === m && item.day === d);
  }, [allSpecialDays]);

  // APK Update Checker (GitHub Releases + Settings Broadcast)
  const [apkCheck, setApkCheck] = useState<ApkCheckResult>(() => {
    const isLegacyV2 =
      state.settings.updateVersionCode === 17 && state.settings.updateVersionName === '2.2.0';
    const settingsCode = isLegacyV2 ? CURRENT_APP_VERSION_CODE : state.settings.updateVersionCode || 0;
    const settingsName = isLegacyV2
      ? CURRENT_APP_VERSION_NAME
      : state.settings.updateVersionName || CURRENT_APP_VERSION_NAME;
    return {
      hasUpdate:
        settingsCode > CURRENT_APP_VERSION_CODE || (state.settings.updateNotifiedAt || 0) > 0,
      latestCode: Math.max(CURRENT_APP_VERSION_CODE, settingsCode),
      latestName: settingsName,
      apkUrl: state.settings.updateApkUrl || DEFAULT_APK_URL,
      notes: state.settings.updateNotes || '',
      sha256: state.settings.updateSha256 || '',
      requiresUninstall: Boolean(state.settings.updateRequiresUninstall),
      forceUpdate: Boolean(state.settings.forceUpdate),
    };
  });

  const runApkCheck = useCallback(async () => {
    setApkChecking(true);
    const isLegacyV2 =
      state.settings.updateVersionCode === 17 && state.settings.updateVersionName === '2.2.0';
    let ghCode = 0;
    let ghName = isLegacyV2
      ? CURRENT_APP_VERSION_NAME
      : state.settings.updateVersionName || CURRENT_APP_VERSION_NAME;
    let ghUrl = state.settings.updateApkUrl || DEFAULT_APK_URL;
    let ghNotes = state.settings.updateNotes || '';

    try {
      const res = await fetch(`https://api.github.com/repos/${GH_REPO}/releases/latest`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const data = (await res.json()) as {
          tag_name?: string;
          body?: string;
          assets?: { name: string; browser_download_url: string }[];
        };
        const tag = String(data.tag_name || '').replace(/^v/i, '');
        if (tag) ghName = tag;
        const m = tag.match(/(\d+)/g);
        if (m && m.length) ghCode = Number(m[m.length - 1]) || 0;
        const apkAsset = data.assets?.find((a) => a.name.toLowerCase().endsWith('.apk'));
        if (apkAsset?.browser_download_url) ghUrl = apkAsset.browser_download_url;
        if (data.body) ghNotes = data.body;
      }
    } catch {
      // Offline / network restricted fallback uses settings doc
    }

    const settingsCode = isLegacyV2 ? CURRENT_APP_VERSION_CODE : Number(state.settings.updateVersionCode) || 0;
    const remoteCode = Math.max(ghCode, settingsCode);
    const hasUpdate =
      remoteCode > CURRENT_APP_VERSION_CODE || (state.settings.updateNotifiedAt || 0) > 0;

    setApkCheck({
      hasUpdate,
      latestCode: remoteCode || CURRENT_APP_VERSION_CODE,
      latestName: ghName,
      apkUrl: ghUrl,
      notes: ghNotes,
      sha256: state.settings.updateSha256 || '',
      requiresUninstall: Boolean(state.settings.updateRequiresUninstall),
      forceUpdate: Boolean(state.settings.forceUpdate),
    });
    setApkChecking(false);
  }, [state.settings]);

  // Populate ALL Notifications (Today's Special Days, Upcoming Special Days, Celebrations, Club Notices & APK Updates)
  useEffect(() => {
    const autoNotifs: AppNotification[] = [];
    const nowTs = Date.now();
    const todayIds = new Set(todaySpecialDays.map((s) => s.id));

    todaySpecialDays.forEach((sd) => {
      autoNotifs.push({
        id: `notif-sd-${sd.id}`,
        title: `ഇന്നത്തെ വിശേഷ ദിനം: ${sd.title}`,
        body: sd.description,
        kind: 'special_day',
        tabTarget: 'special_days',
        timestamp: nowTs,
        read: false,
      });
    });

    // Include ALL upcoming/builtin special days & personalities so every special day notification is visible
    allSpecialDays.forEach((sd) => {
      if (todayIds.has(sd.id)) return;
      autoNotifs.push({
        id: `notif-sd-cal-${sd.id}`,
        title: `വിശേഷ ദിനം (${String(sd.day).padStart(2, '0')}/${String(sd.month).padStart(2, '0')}): ${sd.title}`,
        body: sd.description,
        kind: 'special_day',
        tabTarget: 'special_days',
        timestamp: nowTs - 1000,
        read: false,
      });
    });

    // Include ALL Celebration Programs
    state.celebrations.forEach((cel) => {
      autoNotifs.push({
        id: `notif-cel-${cel.id}`,
        title: `ആഘോഷ പരിപാടി: ${cel.programTitle}`,
        body: `${cel.specialDayTitle} · തീയതി: ${cel.date}${cel.venue ? ` · സ്ഥലം: ${cel.venue}` : ''}`,
        kind: 'special_day',
        tabTarget: 'special_days',
        timestamp: cel.createdAt || nowTs - 2000,
        read: false,
      });
    });

    // Include ALL Club Notices & Events
    state.notices.forEach((nt) => {
      autoNotifs.push({
        id: `notif-notice-${nt.id}`,
        title: `${nt.type === 'event' ? 'പരിപാടി' : 'അറിയിപ്പ്'}: ${nt.title}`,
        body: `${nt.date}${nt.venue ? ` · ${nt.venue}` : ''} — ${nt.details}`,
        kind: 'notice',
        tabTarget: 'notices',
        timestamp: nt.createdAt || nowTs - 3000,
        read: false,
      });
    });

    if (apkCheck.hasUpdate) {
      autoNotifs.push({
        id: `notif-apk-${apkCheck.latestCode}`,
        title: t.apkUpdateAvailable,
        body: `v${apkCheck.latestName} (Build #${apkCheck.latestCode}) ഡൗൺലോഡ് ചെയ്യാൻ തയ്യാറാണ്.`,
        kind: 'apk_update',
        timestamp: nowTs,
        read: false,
      });
    } else {
      autoNotifs.push({
        id: `notif-apk-status-${CURRENT_APP_VERSION_CODE}`,
        title: `ആപ്പ് അപ്‌ഡേറ്റ് വിവരം (Version ${CURRENT_APP_VERSION_CODE} · v${CURRENT_APP_VERSION_NAME})`,
        body:
          state.settings.updateNotes ||
          `ജനഹൃദയ ഏറ്റവും പുതിയ പതിപ്പ് Version ${CURRENT_APP_VERSION_CODE} (v${CURRENT_APP_VERSION_NAME}) സജ്ജമാണ്.`,
        kind: 'apk_update',
        timestamp: nowTs - 5000,
        read: false,
      });
    }

    setState((prev) => {
      const existingIds = new Set(prev.notifications.map((n) => n.id));
      const fresh = autoNotifs.filter((n) => !existingIds.has(n.id));
      if (fresh.length === 0) return prev;
      return { ...prev, notifications: [...fresh, ...prev.notifications] };
    });
  }, [
    todaySpecialDays,
    allSpecialDays,
    state.celebrations,
    state.notices,
    state.settings.updateNotes,
    apkCheck.hasUpdate,
    apkCheck.latestCode,
    apkCheck.latestName,
    t.apkUpdateAvailable,
  ]);

  useEffect(() => {
    void runApkCheck();
  }, [runApkCheck]);

  // Helper to check duplicates before adding ANY person/member/office bearer
  const withDuplicateCheck = (candidateName: string, onProceed: () => void) => {
    const matches = findDuplicateNames(candidateName, state);
    if (matches.length > 0) {
      setDupPrompt({ name: candidateName, matches, onProceed });
    } else {
      onProceed();
    }
  };

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const navItems: { id: TabId; label: string; icon: typeof Home }[] = [
    { id: 'home', label: t.home, icon: Home },
    { id: 'club_all', label: t.clubAll, icon: Landmark },
    { id: 'committee', label: t.mainPanelCommittee, icon: Award },
    { id: 'social_commitment', label: t.socialCommitment, icon: Camera },
    { id: 'special_days', label: t.specialDays, icon: PartyPopper },
    { id: 'vanithavedi', label: t.vanithaVedi, icon: Users },
    { id: 'yuvajanavedi', label: t.yuvajanaVedi, icon: Users },
    { id: 'balavedi', label: t.balaVedi, icon: Users },
    { id: 'literature', label: t.literatureHub, icon: Feather },
    { id: 'travel', label: t.travelHub, icon: Compass },
    { id: 'collab', label: t.collab, icon: Handshake },
    { id: 'study', label: t.studyHub, icon: BookOpen },
    { id: 'nature', label: t.natureHub, icon: Trees },
    { id: 'language_studio', label: t.languageStudio, icon: Languages },
    { id: 'accounts', label: t.accounts, icon: Calculator },
    { id: 'accounting', label: t.accounting, icon: Calculator },
    { id: 'library', label: t.library, icon: BookOpen },
    { id: 'sports', label: t.sports, icon: Globe },
    { id: 'arts', label: t.arts, icon: Palette },
    { id: 'charity', label: t.charity, icon: Users },
    { id: 'vayojana', label: t.vayojana, icon: Users },
    { id: 'ashrayam', label: t.ashrayam, icon: Bell },
    { id: 'members', label: t.members, icon: Users },
    { id: 'notices', label: t.notices, icon: Bell },
    { id: 'sponsors', label: t.sponsors, icon: Globe },
    { id: 'quotes', label: t.quotes, icon: BookOpen },
    { id: 'gallery', label: t.gallery, icon: Camera },
    { id: 'social', label: t.social, icon: Globe },
    { id: 'themes', label: 'തീമുകൾ', icon: Palette },
  ];

  const handleSelectTab = (tab: TabId) => {
    setDrawerOpen(false);
    if (UNIFIED_CLUB_TABS.has(tab)) {
      const section: UnifiedClubSectionId =
        tab === 'club_all' ? 'club_info' : (tab as UnifiedClubSectionId);
      setActiveTab('club_all');
      setClubJumpTarget({ section, ts: Date.now() });
      return;
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      await loginAdmin(emailInput.trim(), passInput);
      setAuthModalOpen(false);
      showToast('അഡ്മിൻ ലോഗിൻ വിജയകരം');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'ലോഗിൻ പരാജയപ്പെട്ടു');
    }
  };

  return (
    <div
      className={`min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col ${
        desktopView ? 'desktop-view-canvas' : ''
      }`}
    >
      {/* Top Bar Contract: 3 clean zones — [Brand Title] — [4-5 single-line nav links] — [1 Primary Action] */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => handleSelectTab('home')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.clubName}
          </button>

          {/* Zone 2: 5 Concise Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            {(
              [
                ['home', t.home],
                ['club_all', t.clubAll],
                ['study', t.studyHub],
                ['nature', t.natureHub],
                ['language_studio', t.languageStudio],
              ] as [TabId, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectTab(id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  activeTab === id
                    ? 'border-emerald-600 text-slate-900 dark:text-white font-semibold'
                    : 'border-transparent hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action Button */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-700 text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
              മെനു
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Control Toolbar (Desktop/Mobile View Switch, 22+ Indian Language Selector, Notifications, APK Alert, Theme, Admin) */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* App Language Switcher (Malayalam, English, Hindi, Tamil + All Indian Languages) */}
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1">
              <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <select
                aria-label="Select App Language"
                value={lang}
                onChange={(e) => setLang(e.target.value as AppLanguageCode)}
                className="bg-transparent text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
              >
                {APP_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="bg-white dark:bg-slate-900">
                    {l.nativeName} ({l.englishName})
                  </option>
                ))}
              </select>
            </div>

            {/* Optional Second Control: Desktop View Switch (OFF by default, ON only when toggled) */}
            <button
              type="button"
              onClick={() => setDesktopView((v) => !v)}
              aria-pressed={desktopView}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                desktopView
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              {desktopView ? <Monitor className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
              {t.desktopView}: {desktopView ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* GitHub Standalone index.html Download & Copy Buttons (AI Studio Preview Only) */}
            {showGithubExport && (
              <>
                <a
                  href="/github-index.html"
                  download="index.html"
                  onClick={() => showToast('GitHub index.html ഡൗൺലോഡ് ആരംഭിച്ചു...')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.downloadGithubHtml}</span>
                </a>

                <button
                  type="button"
                  disabled={copyingHtml}
                  onClick={() => void handleCopyGithubHtml()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-sky-500/40 bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-500/25 cursor-pointer whitespace-nowrap disabled:opacity-60"
                >
                  {copyingHtml ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : copiedHtmlDone ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedHtmlDone ? 'കോപ്പി ചെയ്തു!' : 'GitHub index കോപ്പി'}</span>
                </button>
              </>
            )}

            {/* APK Update Notification Button */}
            <button
              type="button"
              onClick={() => setApkModalOpen(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap ${
                apkCheck.hasUpdate
                  ? 'border-emerald-500 bg-emerald-600 text-white'
                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              {apkCheck.hasUpdate ? t.apkUpdateAvailable : t.apkCheckUpdate}
            </button>

            {/* All Notifications Center Button */}
            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-amber-400/50 bg-amber-50/70 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-500/25 cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>{t.notifications}</span>
              <span className="font-mono-num font-bold">
                ({unreadCount > 0 ? `${unreadCount}/${state.notifications.length}` : state.notifications.length})
              </span>
            </button>

            {/* Dark / Light Switch */}
            <button
              type="button"
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  settings: {
                    ...prev.settings,
                    themeId: prev.settings.themeId === 'default' ? 'dark' : 'default',
                  },
                }))
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              aria-label="Toggle Dark/Light Theme"
            >
              {state.settings.themeId === 'default' ? (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  {t.darkMode}
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  {t.lightMode}
                </>
              )}
            </button>

            {/* Admin Auth Button */}
            {adminUser ? (
              <button
                type="button"
                onClick={() => {
                  void logoutAdmin();
                  showToast('ലോഗൗട്ട് ചെയ്തു');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-rose-600 dark:text-rose-400 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                {t.adminLogout}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                {t.adminLogin}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Layout: Desktop View shows Persistent Sidebar; Mobile View hides sidebar for full single-column */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 flex gap-6">
        {desktopView && (
          <aside className="w-64 shrink-0 hidden sm:block">
            <div className="sticky top-20 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-1 max-h-[calc(100vh-6rem)] overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  activeTab === item.id ||
                  (activeTab === 'club_all' && clubJumpTarget?.section === item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white dark:bg-emerald-600 font-semibold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </aside>
        )}

        <main className="flex-1 min-w-0 pb-20 sm:pb-6">
          {activeTab === 'home' && (
            <HomeDashboardView
              state={state}
              t={t}
              todaySpecialDays={todaySpecialDays}
              onNavigate={handleSelectTab}
              onOpenNotifications={() => setNotifOpen(true)}
            />
          )}

          {activeTab === 'club_all' && (
            <ClubUnifiedPageView
              state={state}
              t={t}
              isAdmin={isAdmin}
              jumpTarget={clubJumpTarget}
              onRequireAdmin={() => setAuthModalOpen(true)}
              onAddMemberWithDupCheck={(member) =>
                requireAdmin(() => {
                  withDuplicateCheck(member.name, () => {
                    setState((prev) => ({ ...prev, members: [member, ...prev.members] }));
                    void upsertRemoteDoc('members', undefined, { ...member });
                    showToast(`${member.name} അംഗമായി ചേർത്തു!`);
                  });
                })
              }
              onDeleteMember={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    members: prev.members.filter((m) => m.id !== id),
                  }));
                })
              }
              onAddCommitteeWithDupCheck={(c: CommitteeMember) =>
                requireAdmin(() => {
                  withDuplicateCheck(c.name, () => {
                    setState((prev) => ({ ...prev, committee: [...prev.committee, c] }));
                    showToast(`${c.name} ഭരണസമിതിയിൽ ചേർത്തു!`);
                  });
                })
              }
              onDeleteCommittee={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    committee: prev.committee.filter((c) => c.id !== id),
                  }));
                })
              }
              onAddSponsorWithDupCheck={(s: SponsorItem) =>
                requireAdmin(() => {
                  withDuplicateCheck(s.name, () => {
                    setState((prev) => ({ ...prev, sponsors: [...prev.sponsors, s] }));
                    showToast(`${s.name} സ്പോൺസറായി ചേർത്തു!`);
                  });
                })
              }
              onAddBook={(book) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, books: [book, ...prev.books] }));
                  showToast('പുസ്തകം ലൈബ്രറിയിൽ ചേർത്തു!');
                })
              }
              onAddBulkBooks={(books) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, books: [...books, ...prev.books] }));
                  showToast(`${books.length} പുസ്തകങ്ങൾ ഒന്നിച്ച് ചേർത്തു!`);
                })
              }
              onToggleIssueBook={(id, borrower) =>
                requireAdmin(() => {
                  setState((prev) => {
                    const target = prev.books.find((bk) => bk.id === id);
                    if (!target) return prev;
                    const today = new Date().toISOString().slice(0, 10);
                    const isIssuing = target.status === 'available';
                    const borrowerName = isIssuing ? borrower || 'അംഗം' : target.borrowerName || 'അംഗം';
                    const newHistoryEntry = {
                      id: `bh-${Date.now()}`,
                      bookId: target.id,
                      bookTitle: target.title,
                      borrowerName,
                      issueDate: target.issueDate || today,
                      returnDate: isIssuing ? undefined : today,
                      action: isIssuing ? ('issued' as const) : ('returned' as const),
                    };
                    return {
                      ...prev,
                      books: prev.books.map((bk) => {
                        if (bk.id !== id) return bk;
                        if (isIssuing) {
                          return {
                            ...bk,
                            status: 'issued',
                            borrowerName,
                            issueDate: today,
                            readersHistory: [{ name: borrowerName, date: today }, ...(bk.readersHistory || [])],
                          };
                        }
                        return { ...bk, status: 'available', borrowerName: undefined };
                      }),
                      bookHistory: [newHistoryEntry, ...prev.bookHistory],
                    };
                  });
                })
              }
              onAddNotice={(notice) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, notices: [notice, ...prev.notices] }));
                  showToast('അറിയിപ്പ് പ്രസിദ്ധീകരിച്ചു!');
                })
              }
              onDeleteNotice={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    notices: prev.notices.filter((n) => n.id !== id),
                  }));
                })
              }
              onAddQuote={(quote) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    customQuotes: [quote, ...prev.customQuotes],
                  }));
                  showToast('വാക്യം ചേർത്തു!');
                })
              }
              onAddMatch={(match) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, tournaments: [match, ...prev.tournaments] }));
                })
              }
              onUpdateMatch={(match) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    tournaments: prev.tournaments.map((m) => (m.id === match.id ? match : m)),
                  }));
                })
              }
              onDeleteMatch={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    tournaments: prev.tournaments.filter((m) => m.id !== id),
                  }));
                })
              }
              onAddSectionActivity={(item) =>
                requireAdmin(() => {
                  if (item.section === 'arts') {
                    setState((prev) => ({ ...prev, arts: [item, ...prev.arts] }));
                    showToast('കലാ പരിപാടി ചേർത്തു!');
                  } else {
                    setState((prev) => ({ ...prev, charity: [item, ...prev.charity] }));
                    showToast('ജീവകാരുണ്യ പ്രവർത്തനം ചേർത്തു!');
                  }
                })
              }
              onDeleteSectionActivity={(section, id) =>
                requireAdmin(() => {
                  if (section === 'arts') {
                    setState((prev) => ({ ...prev, arts: prev.arts.filter((x) => x.id !== id) }));
                  } else {
                    setState((prev) => ({ ...prev, charity: prev.charity.filter((x) => x.id !== id) }));
                  }
                })
              }
              onAddPatientRecord={(rec) =>
                requireAdmin(() => {
                  withDuplicateCheck(rec.name, () => {
                    setState((prev) => ({ ...prev, wings: [rec, ...prev.wings] }));
                    showToast(`${rec.name} പ്രതിമാസ രോഗി സഹായത്തിൽ ചേർത്തു!`);
                  });
                })
              }
              onAddGalleryItem={(item) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, gallery: [item, ...prev.gallery] }));
                  showToast('ഗാലറിയിലേക്ക് ചേർത്തു!');
                })
              }
              onDeleteGalleryItem={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    gallery: prev.gallery.filter((g) => g.id !== id),
                  }));
                })
              }
              onAddSocialPost={(post) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, socialPosts: [post, ...prev.socialPosts] }));
                  showToast('സോഷ്യൽ പോസ്റ്റ് പ്രസിദ്ധീകരിച്ചു!');
                })
              }
              onLikeSocialPost={(id) => {
                setState((prev) => ({
                  ...prev,
                  socialPosts: prev.socialPosts.map((p) =>
                    p.id === id
                      ? {
                          ...p,
                          likes: p.likedByMe ? Math.max(0, p.likes - 1) : p.likes + 1,
                          likedByMe: !p.likedByMe,
                        }
                      : p
                  ),
                }));
              }}
              onDeleteSocialPost={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    socialPosts: prev.socialPosts.filter((p) => p.id !== id),
                  }));
                })
              }
              onAddHelpline={(h) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, helplines: [h, ...prev.helplines] }));
                  showToast('ഹെൽപ്പ്‌ലൈൻ നമ്പർ ചേർത്തു!');
                })
              }
              onDeleteHelpline={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    helplines: prev.helplines.filter((h) => h.id !== id),
                  }));
                })
              }
              onAddAcademy={(a) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, academy: [a, ...prev.academy] }));
                  showToast('അക്കാദമി വിവരം ചേർത്തു!');
                })
              }
              onDeleteAcademy={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    academy: prev.academy.filter((a) => a.id !== id),
                  }));
                })
              }
              onUpdateSettings={(updates) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, ...updates },
                  }));
                  showToast('സെറ്റിംഗ്സ് സേവ് ചെയ്തു!');
                })
              }
              onSelectTheme={(themeId) => {
                setState((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, themeId },
                }));
                showToast('തീം മാറ്റി!');
              }}
              onAddWingRecord={(rec) =>
                requireAdmin(() => {
                  withDuplicateCheck(rec.name, () => {
                    setState((prev) => ({ ...prev, wings: [rec, ...prev.wings] }));
                    void upsertRemoteDoc('wings', undefined, { ...rec });
                    showToast(`${rec.name} ചേർത്തു!`);
                  });
                })
              }
              onUpdateWingRecord={(rec) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    wings: prev.wings.map((w) => (w.id === rec.id ? rec : w)),
                  }));
                  void upsertRemoteDoc('wings', rec.id, { ...rec });
                  showToast('വിവരങ്ങൾ അപ്‌ഡേറ്റ് ചെയ്തു!');
                })
              }
              onDeleteWingRecord={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    wings: prev.wings.filter((w) => w.id !== id),
                  }));
                  void deleteRemoteDoc('wings', id);
                })
              }
              onAddBalavediActivity={(item) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, balavedi: [item, ...prev.balavedi] }));
                  showToast('ബാലവേദി സൃഷ്ടി ചേർത്തു!');
                })
              }
              onAddLiteratureItem={(item) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    literatureItems: [item, ...prev.literatureItems],
                  }));
                  showToast('കഥ / കവിത / കാർട്ടൂൺ ചേർത്തു!');
                })
              }
              onAddBalavediQuiz={(q) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, balavediQuiz: [q, ...prev.balavediQuiz] }));
                  showToast('ബാലവേദി ക്വിസ് ചോദ്യം ചേർത്തു!');
                })
              }
              onAddCollaboration={(item) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    collaborations: [item, ...prev.collaborations],
                  }));
                  showToast('സംയുക്ത ക്ലബ്ബ് പരിപാടി ചേർത്തു!');
                })
              }
              onUpdateCollabStatus={(id, status) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    collaborations: prev.collaborations.map((c) =>
                      c.id === id ? { ...c, status } : c
                    ),
                  }));
                  showToast('സ്റ്റാറ്റസ് അപ്‌ഡേറ്റ് ചെയ്തു!');
                })
              }
              onDeleteCollaboration={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    collaborations: prev.collaborations.filter((c) => c.id !== id),
                  }));
                })
              }
              onAddAccountEntry={(entry) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, accounts: [entry, ...prev.accounts] }));
                  void upsertRemoteDoc('accounts', undefined, { ...entry });
                  showToast('വരവ്/ചെലവ് ചേർത്തു! അക്കൗണ്ടിംഗിലും ഓട്ടോമാറ്റിക്കായി അപ്‌ഡേറ്റായി.');
                })
              }
              onDeleteAccountEntry={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    accounts: prev.accounts.filter((a) => a.id !== id),
                  }));
                  void deleteRemoteDoc('accounts', id);
                })
              }
            />
          )}

          {activeTab === 'social_commitment' && (
            <SocialCommitmentView
              items={state.socialCommitment}
              isAdmin={isAdmin}
              onAdd={(item) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    socialCommitment: [item, ...prev.socialCommitment],
                  }));
                  void upsertRemoteDoc('social_commitment', undefined, { ...item });
                  showToast('സാമൂഹിക പ്രതിബദ്ധത ചിത്രം ചേർത്തു!');
                })
              }
              onLike={(id) => {
                setState((prev) => ({
                  ...prev,
                  socialCommitment: prev.socialCommitment.map((x) =>
                    x.id === id ? { ...x, likes: (x.likes || 0) + 1 } : x
                  ),
                }));
              }}
              onDelete={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    socialCommitment: prev.socialCommitment.filter((x) => x.id !== id),
                  }));
                  void deleteRemoteDoc('social_commitment', id);
                })
              }
            />
          )}

          {activeTab === 'special_days' && (
            <SpecialDaysView
              specialDays={allSpecialDays}
              celebrations={state.celebrations}
              isAdmin={isAdmin}
              onAddSpecialDay={(sd) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    customSpecialDays: [sd, ...prev.customSpecialDays],
                  }));
                  showToast('പുതിയ വിശേഷ ദിനം ചേർത്തു!');
                })
              }
              onAddCelebration={(prog) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    celebrations: [prog, ...prev.celebrations],
                  }));
                  showToast('ആഘോഷ പരിപാടി ഷെഡ്യൂൾ ചെയ്തു!');
                })
              }
              onUpdateCelebrationStatus={(id, status) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    celebrations: prev.celebrations.map((c) =>
                      c.id === id ? { ...c, status } : c
                    ),
                  }));
                })
              }
              onDeleteCelebration={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    celebrations: prev.celebrations.filter((c) => c.id !== id),
                  }));
                })
              }
            />
          )}

          {(activeTab === 'vanithavedi' ||
            activeTab === 'yuvajanavedi' ||
            activeTab === 'balavedi' ||
            activeTab === 'vayojana') && (
            <WingsView
              activeWing={activeTab}
              wings={state.wings}
              balavediActivities={state.balavedi}
              literatureItems={state.literatureItems}
              academy={state.academy}
              balavediQuiz={state.balavediQuiz}
              t={t}
              isAdmin={isAdmin}
              onAddWingRecord={(rec) =>
                requireAdmin(() => {
                  withDuplicateCheck(rec.name, () => {
                    setState((prev) => ({ ...prev, wings: [rec, ...prev.wings] }));
                    void upsertRemoteDoc('wings', undefined, { ...rec });
                    showToast(`${rec.name} ചേർത്തു!`);
                  });
                })
              }
              onUpdateWingRecord={(rec) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    wings: prev.wings.map((w) => (w.id === rec.id ? rec : w)),
                  }));
                  void upsertRemoteDoc('wings', rec.id, { ...rec });
                  showToast('വിവരങ്ങൾ അപ്‌ഡേറ്റ് ചെയ്തു!');
                })
              }
              onDeleteWingRecord={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    wings: prev.wings.filter((w) => w.id !== id),
                  }));
                  void deleteRemoteDoc('wings', id);
                })
              }
              onAddBalavediActivity={(item) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, balavedi: [item, ...prev.balavedi] }));
                  showToast('ബാലവേദി സൃഷ്ടി ചേർത്തു!');
                })
              }
              onAddLiteratureItem={(item) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    literatureItems: [item, ...prev.literatureItems],
                  }));
                  showToast('കഥ / കവിത / കാർട്ടൂൺ ചേർത്തു!');
                })
              }
              onAddAcademy={(item) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, academy: [item, ...prev.academy] }));
                  showToast('അക്കാദമി വിവരം ചേർത്തു!');
                })
              }
              onDeleteAcademy={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    academy: prev.academy.filter((a) => a.id !== id),
                  }));
                })
              }
              onAddBalavediQuiz={(q) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, balavediQuiz: [q, ...prev.balavediQuiz] }));
                  showToast('ബാലവേദി ക്വിസ് ചോദ്യം ചേർത്തു!');
                })
              }
            />
          )}

          {activeTab === 'literature' && (
            <LiteratureView
              items={state.literatureItems}
              isAdmin={isAdmin}
              onAddItem={(item) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    literatureItems: [item, ...prev.literatureItems],
                  }));
                  showToast('പുതിയ രചന / ചിത്രം ചേർത്തു!');
                })
              }
              onDeleteItem={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    literatureItems: prev.literatureItems.filter((x) => x.id !== id),
                  }));
                })
              }
            />
          )}

          {activeTab === 'travel' && (
            <TravelView
              places={state.travelPlaces}
              isAdmin={isAdmin}
              onAddPlace={(place) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    travelPlaces: [place, ...prev.travelPlaces],
                  }));
                  showToast(`"${place.name}" യാത്രാ പട്ടികയിൽ ചേർത്തു!`);
                })
              }
              onAddVideoToPlace={(placeId, video) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    travelPlaces: prev.travelPlaces.map((pl) =>
                      pl.id === placeId
                        ? { ...pl, videos: [...(pl.videos || []), video] }
                        : pl
                    ),
                  }));
                  showToast('യാത്രാ YouTube വീഡിയോ ലിങ്ക് ചേർത്തു!');
                })
              }
              onDeletePlace={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    travelPlaces: prev.travelPlaces.filter((x) => x.id !== id),
                  }));
                })
              }
            />
          )}

          {activeTab === 'study' && (
            <StudyHubView
              subjects={state.studySubjects}
              quizQuestions={state.studyQuiz}
              isAdmin={isAdmin}
              onAddSubject={(sub) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    studySubjects: [sub, ...prev.studySubjects],
                  }));
                  showToast(`പഠന വിഷയം "${sub.name}" ചേർത്തു!`);
                })
              }
              onAddTopic={(subjectId, topic) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    studySubjects: prev.studySubjects.map((s) =>
                      s.id === subjectId ? { ...s, topics: [topic, ...s.topics] } : s
                    ),
                  }));
                  showToast('പുതിയ പാഠം ചേർത്തു!');
                })
              }
              onAddVideoToTopic={(subjectId, topicId, video) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    studySubjects: prev.studySubjects.map((s) =>
                      s.id === subjectId
                        ? {
                            ...s,
                            topics: s.topics.map((tp) =>
                              tp.id === topicId ? { ...tp, videos: [...tp.videos, video] } : tp
                            ),
                          }
                        : s
                    ),
                  }));
                  showToast('മലയാളം YouTube വീഡിയോ ലിങ്ക് ചേർത്തു!');
                })
              }
              onAddQuizQuestion={(q) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, studyQuiz: [q, ...prev.studyQuiz] }));
                  showToast('ക്വിസ് ചോദ്യം ചേർത്തു!');
                })
              }
            />
          )}

          {activeTab === 'nature' && (
            <NatureHubView
              subjects={state.natureSubjects}
              items={state.natureItems}
              isAdmin={isAdmin}
              onAddSubject={(sub) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    natureSubjects: [...prev.natureSubjects, sub],
                  }));
                  showToast(`പ്രകൃതി വിഷയം "${sub.name}" ചേർത്തു!`);
                })
              }
              onSaveItem={(item) =>
                requireAdmin(() => {
                  setState((prev) => {
                    const exists = prev.natureItems.some((x) => x.id === item.id);
                    return {
                      ...prev,
                      natureItems: exists
                        ? prev.natureItems.map((x) => (x.id === item.id ? item : x))
                        : [item, ...prev.natureItems],
                    };
                  });
                  showToast('പ്രകൃതി വിവരം അപ്‌ഡേറ്റ് ചെയ്തു!');
                })
              }
              onDeleteItem={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    natureItems: prev.natureItems.filter((x) => x.id !== id),
                  }));
                })
              }
            />
          )}

          {activeTab === 'language_studio' && (
            <LanguageStudioView
              customPhrases={state.customPhrases}
              isAdmin={isAdmin}
              onAddCustomPhrase={(phrase) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    customPhrases: [phrase, ...prev.customPhrases],
                  }));
                  showToast('പുതിയ ഭാഷാ വാചകം ചേർത്തു!');
                })
              }
            />
          )}

          {![
            'home',
            'club_all',
            'social_commitment',
            'special_days',
            'vanithavedi',
            'yuvajanavedi',
            'balavedi',
            'vayojana',
            'literature',
            'travel',
            'collab',
            'study',
            'nature',
            'language_studio',
            'accounts',
            'accounting',
          ].includes(activeTab) && (
            <ClubSectionsView
              tab={activeTab}
              state={state}
              isAdmin={isAdmin}
              onRequireAdmin={() => setAuthModalOpen(true)}
              onAddMemberWithDupCheck={(member) =>
                requireAdmin(() => {
                  withDuplicateCheck(member.name, () => {
                    setState((prev) => ({ ...prev, members: [member, ...prev.members] }));
                    void upsertRemoteDoc('members', undefined, { ...member });
                    showToast(`${member.name} അംഗമായി ചേർത്തു!`);
                  });
                })
              }
              onDeleteMember={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    members: prev.members.filter((m) => m.id !== id),
                  }));
                })
              }
              onAddCommitteeWithDupCheck={(c: CommitteeMember) =>
                requireAdmin(() => {
                  withDuplicateCheck(c.name, () => {
                    setState((prev) => ({ ...prev, committee: [...prev.committee, c] }));
                    showToast(`${c.name} ഭരണസമിതിയിൽ ചേർത്തു!`);
                  });
                })
              }
              onDeleteCommittee={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    committee: prev.committee.filter((c) => c.id !== id),
                  }));
                })
              }
              onAddSponsorWithDupCheck={(s: SponsorItem) =>
                requireAdmin(() => {
                  withDuplicateCheck(s.name, () => {
                    setState((prev) => ({ ...prev, sponsors: [...prev.sponsors, s] }));
                    showToast(`${s.name} സ്പോൺസറായി ചേർത്തു!`);
                  });
                })
              }
              onAddBook={(book) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, books: [book, ...prev.books] }));
                  showToast('പുസ്തകം ലൈബ്രറിയിൽ ചേർത്തു!');
                })
              }
              onAddBulkBooks={(books) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, books: [...books, ...prev.books] }));
                  showToast(`${books.length} പുസ്തകങ്ങൾ ഒന്നിച്ച് ചേർത്തു!`);
                })
              }
              onToggleIssueBook={(id, borrower) =>
                requireAdmin(() => {
                  setState((prev) => {
                    const target = prev.books.find((bk) => bk.id === id);
                    if (!target) return prev;
                    const today = new Date().toISOString().slice(0, 10);
                    const isIssuing = target.status === 'available';
                    const borrowerName = isIssuing ? borrower || 'അംഗം' : target.borrowerName || 'അംഗം';
                    const newHistoryEntry = {
                      id: `bh-${Date.now()}`,
                      bookId: target.id,
                      bookTitle: target.title,
                      borrowerName,
                      issueDate: target.issueDate || today,
                      returnDate: isIssuing ? undefined : today,
                      action: isIssuing ? ('issued' as const) : ('returned' as const),
                    };
                    return {
                      ...prev,
                      books: prev.books.map((bk) => {
                        if (bk.id !== id) return bk;
                        if (isIssuing) {
                          return {
                            ...bk,
                            status: 'issued',
                            borrowerName,
                            issueDate: today,
                            readersHistory: [{ name: borrowerName, date: today }, ...(bk.readersHistory || [])],
                          };
                        }
                        return { ...bk, status: 'available', borrowerName: undefined };
                      }),
                      bookHistory: [newHistoryEntry, ...prev.bookHistory],
                    };
                  });
                })
              }
              onAddNotice={(notice) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, notices: [notice, ...prev.notices] }));
                  showToast('അറിയിപ്പ് പ്രസിദ്ധീകരിച്ചു!');
                })
              }
              onDeleteNotice={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    notices: prev.notices.filter((n) => n.id !== id),
                  }));
                })
              }
              onAddQuote={(quote) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    customQuotes: [quote, ...prev.customQuotes],
                  }));
                  showToast('വാക്യം ചേർത്തു!');
                })
              }
              onAddMatch={(match) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, tournaments: [match, ...prev.tournaments] }));
                })
              }
              onUpdateMatch={(match) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    tournaments: prev.tournaments.map((m) => (m.id === match.id ? match : m)),
                  }));
                })
              }
              onDeleteMatch={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    tournaments: prev.tournaments.filter((m) => m.id !== id),
                  }));
                })
              }
              onAddSectionActivity={(item) =>
                requireAdmin(() => {
                  if (item.section === 'arts') {
                    setState((prev) => ({ ...prev, arts: [item, ...prev.arts] }));
                    showToast('കലാ പരിപാടി ചേർത്തു!');
                  } else {
                    setState((prev) => ({ ...prev, charity: [item, ...prev.charity] }));
                    showToast('ജീവകാരുണ്യ പ്രവർത്തനം ചേർത്തു!');
                  }
                })
              }
              onDeleteSectionActivity={(section, id) =>
                requireAdmin(() => {
                  if (section === 'arts') {
                    setState((prev) => ({ ...prev, arts: prev.arts.filter((x) => x.id !== id) }));
                  } else {
                    setState((prev) => ({ ...prev, charity: prev.charity.filter((x) => x.id !== id) }));
                  }
                })
              }
              onAddGalleryItem={(item) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, gallery: [item, ...prev.gallery] }));
                  showToast('ഗാലറിയിലേക്ക് ചേർത്തു!');
                })
              }
              onDeleteGalleryItem={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    gallery: prev.gallery.filter((g) => g.id !== id),
                  }));
                })
              }
              onAddSocialPost={(post) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, socialPosts: [post, ...prev.socialPosts] }));
                  showToast('സോഷ്യൽ പോസ്റ്റ് പ്രസിദ്ധീകരിച്ചു!');
                })
              }
              onLikeSocialPost={(id) => {
                setState((prev) => ({
                  ...prev,
                  socialPosts: prev.socialPosts.map((p) =>
                    p.id === id
                      ? {
                          ...p,
                          likes: p.likedByMe ? Math.max(0, p.likes - 1) : p.likes + 1,
                          likedByMe: !p.likedByMe,
                        }
                      : p
                  ),
                }));
              }}
              onDeleteSocialPost={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    socialPosts: prev.socialPosts.filter((p) => p.id !== id),
                  }));
                })
              }
              onAddHelpline={(h) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, helplines: [h, ...prev.helplines] }));
                  showToast('ഹെൽപ്പ്‌ലൈൻ നമ്പർ ചേർത്തു!');
                })
              }
              onDeleteHelpline={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    helplines: prev.helplines.filter((h) => h.id !== id),
                  }));
                })
              }
              onAddAcademy={(a) =>
                requireAdmin(() => {
                  setState((prev) => ({ ...prev, academy: [a, ...prev.academy] }));
                  showToast('അക്കാദമി വിവരം ചേർത്തു!');
                })
              }
              onDeleteAcademy={(id) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    academy: prev.academy.filter((a) => a.id !== id),
                  }));
                })
              }
              onAddPatientRecord={(rec) =>
                requireAdmin(() => {
                  withDuplicateCheck(rec.name, () => {
                    setState((prev) => ({ ...prev, wings: [rec, ...prev.wings] }));
                    showToast(`${rec.name} പ്രതിമാസ രോഗി സഹായത്തിൽ ചേർത്തു!`);
                  });
                })
              }
              onUpdateSettings={(updates) =>
                requireAdmin(() => {
                  setState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, ...updates },
                  }));
                  showToast('സെറ്റിംഗ്സ് സേവ് ചെയ്തു!');
                })
              }
              onSelectTheme={(themeId) => {
                setState((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, themeId },
                }));
                showToast('തീം മാറ്റി!');
              }}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Nav when Mobile View is active */}
      {!desktopView && (
        <nav className="fixed bottom-0 inset-x-0 z-40 h-14 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md flex items-center justify-around px-2">
          {(
            [
              ['home', t.home, Home],
              ['club_all', t.clubAll, Landmark],
              ['study', t.studyHub, BookOpen],
              ['nature', t.natureHub, Trees],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => handleSelectTab(id)}
              className={`flex flex-col items-center justify-center text-[11px] font-medium px-2 py-1 cursor-pointer ${
                activeTab === id ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-500'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="truncate max-w-[70px]">{label}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex flex-col items-center justify-center text-[11px] font-medium px-2 py-1 text-slate-500 cursor-pointer"
          >
            <Menu className="w-4 h-4 mb-0.5" />
            <span>കൂടുതൽ</span>
          </button>
        </nav>
      )}

      {/* Slide-out Navigation Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-80 max-w-[85vw] bg-white dark:bg-slate-900 h-full overflow-y-auto p-5 space-y-4 border-r border-slate-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="font-bold text-slate-900 dark:text-white">{t.clubName}</div>
                <div className="text-xs text-slate-500">
                  Version {CURRENT_APP_VERSION_CODE} (v{CURRENT_APP_VERSION_NAME})
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setDesktopView((v) => !v)}
              aria-pressed={desktopView}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                desktopView
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                {desktopView ? <Monitor className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
                {t.desktopView}
              </span>
              <span>{desktopView ? 'ON' : 'OFF'}</span>
            </button>

            {showGithubExport && (
              <>
                <a
                  href="/github-index.html"
                  download="index.html"
                  onClick={() => showToast('GitHub index.html ഡൗൺലോഡ് ആരംഭിച്ചു...')}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-500/25"
                >
                  <span className="inline-flex items-center gap-2">
                    <Download className="w-4 h-4" />
                    {t.downloadGithubHtml}
                  </span>
                  <span className="text-[11px] font-mono">HTML</span>
                </a>

                <button
                  type="button"
                  disabled={copyingHtml}
                  onClick={() => void handleCopyGithubHtml()}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold border border-sky-500/40 bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-500/25 cursor-pointer disabled:opacity-60"
                >
                  <span className="inline-flex items-center gap-2">
                    {copyingHtml ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : copiedHtmlDone ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    {copiedHtmlDone ? 'GitHub index.html കോപ്പി ചെയ്തു!' : 'GitHub index.html കോപ്പി ചെയ്യുക'}
                  </span>
                  <span className="text-[11px] font-mono">COPY</span>
                </button>
              </>
            )}

            <div className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-left cursor-pointer ${
                      activeTab === item.id
                        ? 'bg-slate-900 text-white dark:bg-emerald-600'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* All Notifications Center Modal (Shows EVERY Notification across Special Days, Celebrations, Notices, APK Updates) */}
      {notifOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 overflow-y-auto"
          onClick={() => setNotifOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl my-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Bell className="w-5 h-5 text-amber-500" />
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    എല്ലാ നോട്ടിഫിക്കേഷനുകളും ({state.notifications.length})
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    വായിക്കാത്തത്: {unreadCount} · വിശേഷ ദിനങ്ങൾ, ആഘോഷങ്ങൾ, അറിയിപ്പുകൾ, APK അപ്‌ഡേറ്റുകൾ
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setState((prev) => ({
                      ...prev,
                      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
                    }));
                    showToast('എല്ലാ നോട്ടിഫിക്കേഷനും വായിച്ചതായി അടയാളപ്പെടുത്തി.');
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 cursor-pointer"
                >
                  എല്ലാം വായിച്ചു
                </button>
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  aria-label="Close notifications"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="px-5 pt-3 pb-2 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', `എല്ലാം (${state.notifications.length})`],
                    [
                      'special_day',
                      `വിശേഷ ദിനങ്ങൾ (${state.notifications.filter((n) => n.kind === 'special_day').length})`,
                    ],
                    [
                      'notice',
                      `അറിയിപ്പുകൾ (${state.notifications.filter((n) => n.kind === 'notice').length})`,
                    ],
                    [
                      'apk_update',
                      `APK അപ്‌ഡേറ്റ് (${state.notifications.filter((n) => n.kind === 'apk_update').length})`,
                    ],
                  ] as const
                ).map(([fKey, fLabel]) => (
                  <button
                    key={fKey}
                    type="button"
                    onClick={() => setNotifFilter(fKey)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      notifFilter === fKey
                        ? 'bg-slate-900 text-white dark:bg-emerald-600'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {fLabel}
                  </button>
                ))}
              </div>

              {'Notification' in window && Notification.permission !== 'granted' && (
                <button
                  type="button"
                  onClick={() => {
                    void Notification.requestPermission().then((perm) => {
                      if (perm === 'granted') {
                        showToast('സിസ്റ്റം നോട്ടിഫിക്കേഷൻ ഓൺ ചെയ്തു!');
                      }
                    });
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-400/40 cursor-pointer"
                >
                  സിസ്റ്റം നോട്ടിഫിക്കേഷൻ ഓൺ ചെയ്യുക
                </button>
              )}
            </div>

            <div className="p-5 max-h-[65vh] overflow-y-auto space-y-2.5">
              {state.notifications
                .filter((n) => (notifFilter === 'all' ? true : n.kind === notifFilter))
                .map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-xl border p-3.5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      n.read
                        ? 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60'
                        : 'border-emerald-300 dark:border-emerald-600/50 bg-emerald-50/50 dark:bg-emerald-950/20'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            n.kind === 'apk_update'
                              ? 'bg-emerald-600 text-white'
                              : n.kind === 'special_day'
                                ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300'
                                : 'bg-sky-500/20 text-sky-800 dark:text-sky-300'
                          }`}
                        >
                          {n.kind === 'apk_update'
                            ? 'APK UPDATE'
                            : n.kind === 'special_day'
                              ? 'വിശേഷ ദിനം / ആഘോഷം'
                              : n.kind === 'notice'
                                ? 'അറിയിപ്പ് / പരിപാടി'
                                : 'പൊതു അറിയിപ്പ്'}
                        </span>
                        {!n.read && (
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            ● പുതിയത്
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {n.title}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                        {n.body}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setState((prev) => ({
                          ...prev,
                          notifications: prev.notifications.map((item) =>
                            item.id === n.id ? { ...item, read: true } : item
                          ),
                        }));
                        setNotifOpen(false);
                        if (n.kind === 'apk_update') setApkModalOpen(true);
                        else if (n.tabTarget) handleSelectTab(n.tabTarget);
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-emerald-600 text-white shrink-0 cursor-pointer"
                    >
                      തുറക്കുക →
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Duplicate Name Confirmation Alert Modal */}
      {dupPrompt && (
        <DuplicateAlertModal
          candidateName={dupPrompt.name}
          matches={dupPrompt.matches}
          t={t}
          onConfirmAdd={() => {
            dupPrompt.onProceed();
            setDupPrompt(null);
          }}
          onCancel={() => setDupPrompt(null)}
        />
      )}

      {/* APK Update Notification Modal */}
      {apkModalOpen && (
        <ApkUpdateModal
          settings={state.settings}
          isAdmin={isAdmin}
          latestCheck={apkCheck}
          checking={apkChecking}
          onRefreshCheck={() => void runApkCheck()}
          onSaveBroadcast={(updates) =>
            requireAdmin(() => {
              setState((prev) => ({
                ...prev,
                settings: { ...prev.settings, ...updates },
              }));
              void saveRemoteSettings(updates as Record<string, unknown>);
              setApkCheck({
                hasUpdate: true,
                latestCode: updates.updateVersionCode || CURRENT_APP_VERSION_CODE + 1,
                latestName: updates.updateVersionName || '4.1',
                apkUrl: updates.updateApkUrl || DEFAULT_APK_URL,
                notes: updates.updateNotes || '',
                sha256: updates.updateSha256 || '',
                requiresUninstall: Boolean(updates.updateRequiresUninstall),
                forceUpdate: Boolean(updates.forceUpdate),
              });
              showToast('പുതിയ APK അപ്‌ഡേറ്റ് നോട്ടിഫിക്കേഷൻ എല്ലാവർക്കും അയച്ചു!');
            })
          }
          onClose={() => setApkModalOpen(false)}
        />
      )}

      {/* Admin Login Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">അഡ്മിൻ ലോഗിൻ</h3>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAdminSignIn} className="mt-4 space-y-3">
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Email"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                type="password"
                required
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                placeholder="Password"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              {authError && <p className="text-xs text-rose-500">{authError}</p>}
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg text-sm font-semibold bg-emerald-600 text-white cursor-pointer"
              >
                സൈൻ ഇൻ ചെയ്യുക
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Manual GitHub index.html Copy Modal Fallback (AI Studio Preview Only) */}
      {showGithubExport && manualCopyHtml !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
          onClick={() => setManualCopyHtml(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                GitHub Standalone index.html കോഡ് കോപ്പി ചെയ്യുക
              </h3>
              <button
                type="button"
                onClick={() => setManualCopyHtml(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              മൊബൈൽ ഫോണുകളിൽ വലിയ HTML കോഡ് (~{Math.round(manualCopyHtml.length / 1024)} KB) ക്ലിപ്പ്‌ബോർഡിലേക്ക് കോപ്പി ചെയ്യാൻ പരിമിതി ഉണ്ടാകാം. അങ്ങനെയെങ്കിൽ താഴെയുള്ള <strong>ഡൗൺലോഡ് ചെയ്യുക</strong> ബട്ടൺ അമർത്തി <code>index.html</code> ഫയലായി GitHub-ൽ അപ്‌ലോഡ് ചെയ്യാം.
            </p>
            <textarea
              readOnly
              value={manualCopyHtml}
              onFocus={(e) => e.currentTarget.select()}
              rows={8}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-xs font-mono"
            />
            <div className="flex flex-wrap justify-end gap-2">
              <a
                href={`https://github.com/${GH_REPO}/upload/main`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200"
              >
                GitHub Upload
              </a>
              <a
                href="/github-index.html"
                download="index.html"
                className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-emerald-500 text-emerald-700 dark:text-emerald-300"
              >
                ഡൗൺലോഡ് ചെയ്യുക
              </a>
              <button
                type="button"
                onClick={async () => {
                  try {
                    if (navigator.clipboard?.writeText) {
                      await navigator.clipboard.writeText(manualCopyHtml);
                      showToast('GitHub index.html കോപ്പി ചെയ്തു!');
                      setManualCopyHtml(null);
                      return;
                    }
                  } catch {
                    // fall back to execCommand below
                  }
                  showToast('ഈ ഫോണിൽ വലിയ കോഡ് കോപ്പി ചെയ്യാൻ കഴിഞ്ഞില്ല — ഡൗൺലോഡ് ചെയ്യുക ഉപയോഗിക്കുക.');
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white cursor-pointer"
              >
                കോപ്പി ചെയ്യുക
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast */}
      {toastMsg && (
        <div className="fixed bottom-16 sm:bottom-6 right-6 z-50 rounded-lg bg-slate-900 dark:bg-emerald-600 text-white px-4 py-2.5 text-xs font-semibold shadow-xl">
          {toastMsg}
        </div>
      )}
    </div>
  );
}

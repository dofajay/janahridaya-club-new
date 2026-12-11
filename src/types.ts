export type TabId =
  | 'home'
  | 'club_all'
  | 'committee'
  | 'social_commitment'
  | 'special_days'
  | 'vanithavedi'
  | 'yuvajanavedi'
  | 'balavedi'
  | 'study'
  | 'nature'
  | 'language_studio'
  | 'accounts'
  | 'accounting'
  | 'library'
  | 'sports'
  | 'arts'
  | 'charity'
  | 'ashrayam'
  | 'vayojana'
  | 'collab'
  | 'sponsors'
  | 'members'
  | 'notices'
  | 'gallery'
  | 'quotes'
  | 'literature'
  | 'travel'
  | 'social'
  | 'themes';

export type AppLanguageCode =
  | 'ml'
  | 'en'
  | 'hi'
  | 'ta'
  | 'kn'
  | 'te'
  | 'bn'
  | 'mr'
  | 'gu'
  | 'pa'
  | 'or'
  | 'as'
  | 'ur'
  | 'sa'
  | 'kok'
  | 'mni'
  | 'ne'
  | 'ks'
  | 'sd'
  | 'mai'
  | 'doi'
  | 'brx'
  | 'sat';

export interface LanguageMeta {
  code: AppLanguageCode;
  nativeName: string;
  englishName: string;
  bcp47: string;
  isPrimary?: boolean;
}

export interface ClubSettings {
  about: string;
  logo: string;
  upiName: string;
  upiId: string;
  qrImage: string;
  instagramUrl: string;
  instagramHandle: string;
  facebookUrl: string;
  facebookName: string;
  youtubeUrl: string;
  themeId: string;
  customPrimary?: string;
  customNavy?: string;
  updateVersionCode: number;
  updateVersionName: string;
  updateApkUrl: string;
  updateSha256: string;
  updateNotes: string;
  forceUpdate: boolean;
  updateRequiresUninstall: boolean;
  updateNotifiedAt: number;
  place?: string;
  established?: string;
  phone?: string;
  securityPin?: string;
  autoLockMinutes?: number;
  cloudinaryCloud?: string;
  cloudinaryPreset?: string;
}

export interface CommitteeMember {
  id: string;
  name: string;
  role: string;
  phone: string;
  order: number;
  photo?: string;
  createdAt?: number;
}

export interface MemberRecord {
  id: string;
  name: string;
  memberNo?: string;
  bloodGroup?: string;
  phone?: string;
  place?: string;
  wing?: string;
  photo?: string;
  createdAt?: number;
}

export type WingId = 'balavedi' | 'vanithavedi' | 'yuvajanavedi' | 'vayojana' | 'patients';
export type WingRoleType = 'office_bearer' | 'other';

export interface WingRecord {
  id: string;
  wing: WingId;
  roleType: WingRoleType; // 'office_bearer' (ഭാരവാഹികൾ) | 'other' (മറ്റുള്ളവ)
  position?: string; // e.g., President, Secretary, Treasurer, Coordinator, Member, Volunteer
  name: string;
  details: string;
  category: string;
  phone?: string;
  place?: string;
  date?: string;
  image?: string;
  isMonthly?: boolean;
  monthlyAmount?: number;
  supportMonth?: string;
  createdAt: number;
}

export interface SocialCommitmentItem {
  id: string;
  title: string;
  category: string;
  caption: string;
  date: string;
  place?: string;
  contributor?: string;
  image: string;
  likes?: number;
  createdAt: number;
}

export interface SpecialDayItem {
  id: string;
  title: string;
  personName?: string;
  month: number; // 1-12
  day: number; // 1-31
  type: 'personality' | 'special_day' | 'cultural';
  description: string;
  quote?: string;
  image?: string;
  isCustom?: boolean;
}

export interface CelebrationProgram {
  id: string;
  specialDayId?: string;
  specialDayTitle: string;
  programTitle: string;
  date: string;
  time?: string;
  venue: string;
  coordinator: string;
  phone?: string;
  activities: string[];
  budget?: number;
  status: 'planned' | 'ongoing' | 'completed';
  notes?: string;
  createdAt: number;
}

export interface StudyTopicItem {
  id: string;
  title: string;
  summary: string;
  details: string;
  photos: string[];
  videos: { title: string; url: string; language?: 'ml' | 'en' }[];
  date?: string;
  createdAt: number;
}

export interface StudyQuizQuestion {
  id: string;
  subjectId: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation?: string;
}

export interface StudyYoutubeChannel {
  name: string;
  handle: string;
  url: string;
  searchUrl: string;
  focus: string;
  language?: 'ml' | 'en';
}

export interface StudySubject {
  id: string;
  name: string;
  englishName: string;
  category: string;
  description: string;
  coverImage?: string;
  accentColor: string;
  youtubeChannels?: StudyYoutubeChannel[];
  topics: StudyTopicItem[];
  isCustom?: boolean;
}

export interface NatureItem {
  id: string;
  subjectId: string; // 'extinct_animals' | 'animals' | 'trees' | custom
  name: string;
  scientificName?: string;
  statusLabel: string; // e.g. 'വംശനാശം സംഭവിച്ചത് (Extinct)', 'സംരക്ഷിതം', 'വനം / സസ്യജാലം'
  eraOrHabitat: string;
  description: string;
  facts: string[];
  photos: string[];
  videos: { title: string; url: string }[];
  updatedAt: number;
}

export interface NatureSubject {
  id: string;
  name: string;
  englishName: string;
  description: string;
  coverImage?: string;
  isCustom?: boolean;
}

export interface CustomLanguagePhrase {
  id: string;
  sourceLang: string;
  targetLang: string;
  sourceText: string;
  targetText: string;
  pronunciation: string;
  category: string;
  createdAt: number;
}

export interface AccountEntry {
  id: string;
  type: 'income' | 'expense';
  entryNature: 'operating' | 'asset' | 'liability' | 'capital';
  title: string;
  amount: number;
  date: string;
  accountHead: string;
  paymentMode: 'cash' | 'bank' | 'credit';
  voucherNo?: string;
  party?: string;
  createdAt: number;
}

export interface NoticeItem {
  id: string;
  type: 'notice' | 'event';
  title: string;
  date: string;
  venue?: string;
  details: string;
  image?: string;
  createdAt: number;
}

export interface GalleryItem {
  id: string;
  mediaType: 'photo' | 'video' | 'audio';
  title: string;
  date: string;
  image?: string;
  videoUrl?: string;
  audioUrl?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  createdAt: number;
}

export interface LibraryBook {
  id: string;
  bookNo: string;
  title: string;
  author: string;
  category: string;
  status: 'available' | 'issued';
  borrowerName?: string;
  borrowerPhone?: string;
  issueDate?: string;
  dueDate?: string;
  readersHistory?: { name: string; date: string }[];
  createdAt: number;
}

export interface LibraryHistoryEntry {
  id: string;
  bookId: string;
  bookTitle: string;
  borrowerName: string;
  borrowerPhone?: string;
  issueDate: string;
  returnDate?: string;
  action: 'issued' | 'returned';
}

export interface SectionActivityItem {
  id: string;
  section: 'arts' | 'charity' | 'balavedi';
  category: string;
  competitionType?: 'individual' | 'group';
  title: string;
  date: string;
  venue?: string;
  highlight?: string;
  details: string;
  image?: string;
  createdAt: number;
}

export interface CollaborationItem {
  id: string;
  partnerClubName: string;
  participatingClubs?: string[];
  projectTitle: string;
  category: string;
  status: string;
  place?: string;
  date?: string;
  coordinator?: string;
  phone?: string;
  budget?: number;
  instagram?: string;
  facebook?: string;
  details?: string;
  image?: string;
  createdAt: number;
}

export type LiteratureKind = 'poem' | 'story' | 'cartoon' | 'picture';
export type LiteratureAudience = 'kids' | 'famous' | 'all';

export interface LiteratureItem {
  id: string;
  kind: LiteratureKind;
  audience: LiteratureAudience;
  title: string;
  authorName: string;
  authorId?: string;
  authorSubtitle?: string;
  content: string;
  moralOrSummary?: string;
  image?: string;
  cartoonSceneId?: string;
  videoUrl?: string;
  isCustom?: boolean;
  createdAt: number;
}

export interface TravelDestination {
  id: string;
  name: string;
  region: 'Kerala' | 'India' | 'World';
  location: string;
  bestSeason: string;
  highlights: string[];
  description: string;
  image: string;
  tips?: string;
  videos?: { title: string; url: string; language?: 'ml' | 'en' }[];
  createdAt: number;
}

export interface SponsorItem {
  id: string;
  name: string;
  tier: string;
  phone?: string;
  link?: string;
  details?: string;
  image?: string;
  order: number;
}

export interface HelplineItem {
  id: string;
  name: string;
  cat: string;
  phone: string;
  details: string;
  isDefault?: boolean;
}

export interface QuoteItem {
  id: string;
  text: string;
  author: string;
  category: string;
  source?: string;
  isCustom?: boolean;
}

export interface TournamentMatch {
  id: string;
  tournamentName: string;
  sport: 'cricket' | 'football' | 'volleyball' | 'badminton' | 'chess' | 'carrom' | 'other';
  customSport?: string;
  teamA: string;
  teamB: string;
  status: 'live' | 'completed';
  winner?: string;
  createdAt: number;
  cricket: {
    overs: number;
    bat: 'A' | 'B';
    inn: 1 | 2;
    target: number;
    a: { r: number; w: number; b: number };
    b: { r: number; w: number; b: number };
  };
  fb: { ga: number; gb: number; sec: number; period: string };
  rk: { ca: number; cb: number; sa: number; sb: number };
  ch: { ws: number; bs: number; res: string };
  ot: { a: number; b: number };
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  kind: 'special_day' | 'apk_update' | 'notice' | 'general';
  tabTarget?: TabId;
  timestamp: number;
  read: boolean;
}

export interface DuplicateMatch {
  source: string;
  name: string;
  extra?: string;
}

export interface SocialPostItem {
  id: string;
  caption: string;
  location?: string;
  date?: string;
  image?: string;
  igPostUrl?: string;
  fbPostUrl?: string;
  likes: number;
  likedByMe?: boolean;
  createdAt: number;
}

export interface AcademyItem {
  id: string;
  domain: 'sports' | 'arts' | 'balavedi' | 'yuvajanavedi';
  category: string;
  title: string;
  coachName?: string;
  schedule?: string;
  venue?: string;
  phone?: string;
  details?: string;
  createdAt: number;
}

export interface ClubState {
  settings: ClubSettings;
  committee: CommitteeMember[];
  members: MemberRecord[];
  wings: WingRecord[];
  socialCommitment: SocialCommitmentItem[];
  customSpecialDays: SpecialDayItem[];
  celebrations: CelebrationProgram[];
  studySubjects: StudySubject[];
  studyQuiz: StudyQuizQuestion[];
  natureSubjects: NatureSubject[];
  natureItems: NatureItem[];
  customPhrases: CustomLanguagePhrase[];
  accounts: AccountEntry[];
  notices: NoticeItem[];
  gallery: GalleryItem[];
  books: LibraryBook[];
  bookHistory: LibraryHistoryEntry[];
  arts: SectionActivityItem[];
  charity: SectionActivityItem[];
  balavedi: SectionActivityItem[];
  collaborations: CollaborationItem[];
  literatureItems: LiteratureItem[];
  travelPlaces: TravelDestination[];
  sponsors: SponsorItem[];
  helplines: HelplineItem[];
  customQuotes: QuoteItem[];
  tournaments: TournamentMatch[];
  socialPosts: SocialPostItem[];
  academy: AcademyItem[];
  balavediQuiz: StudyQuizQuestion[];
  notifications: AppNotification[];
}

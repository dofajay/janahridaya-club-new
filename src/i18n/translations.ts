import type { AppLanguageCode, LanguageMeta } from '../types';

export const APP_LANGUAGES: LanguageMeta[] = [
  { code: 'ml', nativeName: 'മലയാളം', englishName: 'Malayalam', bcp47: 'ml-IN', isPrimary: true },
  { code: 'en', nativeName: 'English', englishName: 'English', bcp47: 'en-IN', isPrimary: true },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', bcp47: 'hi-IN', isPrimary: true },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil', bcp47: 'ta-IN', isPrimary: true },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada', bcp47: 'kn-IN' },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu', bcp47: 'te-IN' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali', bcp47: 'bn-IN' },
  { code: 'mr', nativeName: 'मराठी', englishName: 'Marathi', bcp47: 'mr-IN' },
  { code: 'gu', nativeName: 'ગુજરાતી', englishName: 'Gujarati', bcp47: 'gu-IN' },
  { code: 'pa', nativeName: 'ਪੰਜਾਬੀ', englishName: 'Punjabi', bcp47: 'pa-IN' },
  { code: 'or', nativeName: 'ଓଡ଼ିଆ', englishName: 'Odia', bcp47: 'or-IN' },
  { code: 'as', nativeName: 'অসমীয়া', englishName: 'Assamese', bcp47: 'as-IN' },
  { code: 'ur', nativeName: 'اردو', englishName: 'Urdu', bcp47: 'ur-IN' },
  { code: 'sa', nativeName: 'संस्कृतम्', englishName: 'Sanskrit', bcp47: 'sa-IN' },
  { code: 'kok', nativeName: 'कोंकणी', englishName: 'Konkani', bcp47: 'kok-IN' },
  { code: 'mni', nativeName: 'মৈতৈলোন্', englishName: 'Manipuri (Meitei)', bcp47: 'mni-IN' },
  { code: 'ne', nativeName: 'नेपाली', englishName: 'Nepali', bcp47: 'ne-IN' },
  { code: 'ks', nativeName: 'कॉशुर / کٲشُر', englishName: 'Kashmiri', bcp47: 'ks-IN' },
  { code: 'sd', nativeName: 'सिंधी / سنڌي', englishName: 'Sindhi', bcp47: 'sd-IN' },
  { code: 'mai', nativeName: 'मैथिली', englishName: 'Maithili', bcp47: 'mai-IN' },
  { code: 'doi', nativeName: 'डोगरी', englishName: 'Dogri', bcp47: 'doi-IN' },
  { code: 'brx', nativeName: 'बरʼ', englishName: 'Bodo', bcp47: 'brx-IN' },
  { code: 'sat', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ', englishName: 'Santali', bcp47: 'sat-IN' },
];

export interface TranslationStrings {
  clubName: string;
  clubLocation: string;
  desktopView: string;
  mobileView: string;
  home: string;
  clubAll: string;
  mainPanelCommittee: string;
  socialCommitment: string;
  specialDays: string;
  vanithaVedi: string;
  yuvajanaVedi: string;
  balaVedi: string;
  studyHub: string;
  natureHub: string;
  languageStudio: string;
  accounts: string;
  accounting: string;
  library: string;
  sports: string;
  arts: string;
  charity: string;
  ashrayam: string;
  vayojana: string;
  collab: string;
  sponsors: string;
  members: string;
  notices: string;
  gallery: string;
  quotes: string;
  social: string;
  officeBearers: string;
  otherMembers: string;
  addOfficeBearer: string;
  addOtherMember: string;
  duplicateTitle: string;
  duplicateDesc: string;
  addAnyway: string;
  cancel: string;
  save: string;
  edit: string;
  delete: string;
  apkUpdateAvailable: string;
  apkCheckUpdate: string;
  autoShowcasePlaying: string;
  autoShowcasePaused: string;
  darkMode: string;
  lightMode: string;
  notifications: string;
  adminLogin: string;
  adminLogout: string;
  searchPlaceholder: string;
  totalIncome: string;
  totalExpense: string;
  netBalance: string;
  planCelebration: string;
  addNewSubject: string;
  learnLanguageTitle: string;
  literatureHub: string;
  kidsCorner: string;
  travelHub: string;
  downloadGithubHtml: string;
}

const ML: TranslationStrings = {
  clubName: 'ജനഹൃദയ സൗഹൃദ കൂട്ടായ്മ',
  clubLocation: 'അംബേദ്കർനഗർ, പന്നിവിഴ, അടൂർ, പത്തനംതിട്ട',
  desktopView: 'ഡെസ്ക്ടോപ്പ് വ്യൂ',
  mobileView: 'മൊബൈൽ വ്യൂ',
  home: 'ഹോം',
  clubAll: 'ക്ലബ്ബ് (All-in-One)',
  mainPanelCommittee: 'മെയിൻ പാനൽ (ഭാരവാഹികൾ)',
  socialCommitment: 'സാമൂഹിക പ്രതിബദ്ധത ചിത്രങ്ങൾ',
  specialDays: 'വിശേഷ ദിവസങ്ങളും ആഘോഷങ്ങളും',
  vanithaVedi: 'വനിതാ വേദി',
  yuvajanaVedi: 'യുവജന വേദി',
  balaVedi: 'ബാലവേദി',
  studyHub: 'പഠനം',
  natureHub: 'പ്രകൃതി',
  languageStudio: 'ലോക ഭാഷാ പഠനം',
  accounts: 'വരവ് & ചെലവ്',
  accounting: 'അക്കൗണ്ടിംഗ് (Auto)',
  library: 'ലൈബ്രറി',
  sports: 'സ്പോർട്സ്',
  arts: 'ആർട്സ്',
  charity: 'ജീവകാരുണ്യം',
  ashrayam: 'ആശ്രയം ഹെൽപ്പ്‌ലൈൻ',
  vayojana: 'വയോജന പരിപാലനം',
  collab: 'ക്ലബ്ബ് സഹകരണം',
  sponsors: 'സ്പോൺസർമാർ',
  members: 'അംഗങ്ങൾ',
  notices: 'അറിയിപ്പുകൾ',
  gallery: 'ഗാലറി',
  quotes: 'പ്രചോദന വാക്യങ്ങൾ',
  social: 'സോഷ്യൽ കണക്ട്',
  officeBearers: 'ഭാരവാഹികൾ',
  otherMembers: 'മറ്റുള്ളവ',
  addOfficeBearer: '+ ഭാരവാഹിയെ ചേർക്കുക',
  addOtherMember: '+ മറ്റുള്ളവരെ ചേർക്കുക',
  duplicateTitle: 'ഈ പേര് ആൾറെഡി ഉണ്ട്!',
  duplicateDesc: 'ഈ പേര് ഇതിനകം രജിസ്റ്റർ ചെയ്തിട്ടുണ്ട്. വീണ്ടും ചേർക്കണോ വേണ്ടയോ?',
  addAnyway: 'അതെ, വീണ്ടും ചേർക്കുക',
  cancel: 'വേണ്ട (റദ്ദാക്കുക)',
  save: 'സേവ് ചെയ്യുക',
  edit: 'തിരുത്തുക',
  delete: 'നീക്കം ചെയ്യുക',
  apkUpdateAvailable: 'APK പുതിയ അപ്‌ഡേറ്റ് ലഭ്യമാണ്!',
  apkCheckUpdate: 'APK അപ്‌ഡേറ്റ്',
  autoShowcasePlaying: 'ഓട്ടോ അപ്‌ഡേറ്റ് ഷോകേസ് പ്രവർത്തിക്കുന്നു',
  autoShowcasePaused: 'താൽക്കാലികമായി നിർത്തി',
  darkMode: 'ഡാർക്ക്',
  lightMode: 'ലൈറ്റ്',
  notifications: 'നോട്ടിഫിക്കേഷനുകൾ',
  adminLogin: 'അഡ്മിൻ',
  adminLogout: 'ലോഗൗട്ട്',
  searchPlaceholder: 'തിരയുക...',
  totalIncome: 'ആകെ വരവ്',
  totalExpense: 'ആകെ ചെലവ്',
  netBalance: 'ബാക്കി / മിച്ചം',
  planCelebration: 'ആഘോഷവും പരിപാടിയും ഒരുക്കുക',
  addNewSubject: '+ പുതിയ വിഷയം ചേർക്കുക',
  learnLanguageTitle: 'ഏത് ഭാഷയിൽ നിന്നും ഏത് ഭാഷയും പഠിക്കാം',
  literatureHub: 'സാഹിത്യം, കവിത, കഥ & കാർട്ടൂൺ',
  kidsCorner: 'കുട്ടികളുടെ കഥ, കവിത & കാർട്ടൂൺ',
  travelHub: 'ട്രാവലിങ് & പ്രശസ്ത സ്ഥലങ്ങൾ',
  downloadGithubHtml: 'GitHub index.html ഡൗൺലോഡ്',
};

const EN: TranslationStrings = {
  clubName: 'Janahridaya Souhrida Koottayma',
  clubLocation: 'Ambedkarnagar, Pannivizha, Adoor, Pathanamthitta',
  desktopView: 'Desktop View',
  mobileView: 'Mobile View',
  home: 'Home',
  clubAll: 'Club (All-in-One)',
  mainPanelCommittee: 'Main Panel (Office Bearers)',
  socialCommitment: 'Social Commitment Gallery',
  specialDays: 'Special Days & Celebrations',
  vanithaVedi: 'Vanitha Vedi (Women)',
  yuvajanaVedi: 'Yuvajana Vedi (Youth)',
  balaVedi: 'Bala Vedi (Children)',
  studyHub: 'Study Hub',
  natureHub: 'Nature & Wildlife',
  languageStudio: 'Global Language Studio',
  accounts: 'Income & Expense',
  accounting: 'Auto Accounting',
  library: 'Library',
  sports: 'Sports',
  arts: 'Arts',
  charity: 'Charity & Care',
  ashrayam: 'Ashrayam Helpline',
  vayojana: 'Senior Care',
  collab: 'Club Collaborations',
  sponsors: 'Sponsors',
  members: 'Members',
  notices: 'Notices & Events',
  gallery: 'Media Gallery',
  quotes: 'Quotes',
  social: 'Social Connect',
  officeBearers: 'Office Bearers',
  otherMembers: 'Other Members',
  addOfficeBearer: '+ Add Office Bearer',
  addOtherMember: '+ Add Other Member',
  duplicateTitle: 'Name Already Exists',
  duplicateDesc: 'This name is already registered. Do you want to add it anyway or cancel?',
  addAnyway: 'Yes, Add Anyway',
  cancel: 'No, Cancel',
  save: 'Save',
  edit: 'Edit',
  delete: 'Delete',
  apkUpdateAvailable: 'New APK Update Available!',
  apkCheckUpdate: 'APK Update',
  autoShowcasePlaying: 'Auto-Rotating Showcase Active',
  autoShowcasePaused: 'Paused',
  darkMode: 'Dark',
  lightMode: 'Light',
  notifications: 'Notifications',
  adminLogin: 'Admin',
  adminLogout: 'Sign Out',
  searchPlaceholder: 'Search...',
  totalIncome: 'Total Income',
  totalExpense: 'Total Expense',
  netBalance: 'Net Balance',
  planCelebration: 'Plan Celebration & Program',
  addNewSubject: '+ Add New Subject',
  learnLanguageTitle: 'Learn Any Language From Any Language',
  literatureHub: 'Poems, Stories, Art & Cartoons',
  kidsCorner: 'Kids Stories, Poems & Cartoons',
  travelHub: 'Travel & Famous Places',
  downloadGithubHtml: 'Download GitHub index.html',
};

const HI: TranslationStrings = {
  ...EN,
  clubName: 'जनहृदय सौहृद कूट्टाय्मा',
  clubLocation: 'अंबेडकरनगर, पन्निविझा, अडूर, पतनमथिट्टा',
  desktopView: 'डेस्कटॉप व्यू',
  mobileView: 'मोबाइल व्यू',
  home: 'होम',
  clubAll: 'क्लब (All-in-One)',
  mainPanelCommittee: 'मुख्य पैनल (पदाधिकारी)',
  socialCommitment: 'सामाजिक प्रतिबद्धता चित्र',
  specialDays: 'विशेष दिवस एवं समारोह',
  vanithaVedi: 'वनिता वेदी (महिला मंच)',
  yuvajanaVedi: 'युवजन वेदी (युवा मंच)',
  balaVedi: 'बाल वेदी (बाल मंच)',
  studyHub: 'अध्ययन (Study)',
  natureHub: 'प्रकृति (Nature)',
  languageStudio: 'विश्व भाषा अध्ययन',
  accounts: 'आय एवं व्यय',
  accounting: 'ऑटो अकाउंटिंग',
  library: 'पुस्तकालय',
  sports: 'खेल',
  arts: 'कला',
  charity: 'परोपकार',
  ashrayam: 'आश्रयम हेल्पलाइन',
  vayojana: 'वरिष्ठ सेवा',
  collab: 'क्लब सहयोग',
  sponsors: 'प्रायोजक',
  members: 'सदस्य',
  notices: 'सूचनाएँ',
  gallery: 'गैलरी',
  quotes: 'प्रेरक विचार',
  social: 'सोशल कनेक्ट',
  officeBearers: 'पदाधिकारी',
  otherMembers: 'अन्य सदस्य',
  addOfficeBearer: '+ पदाधिकारी जोड़ें',
  addOtherMember: '+ अन्य सदस्य जोड़ें',
  duplicateTitle: 'यह नाम पहले से मौजूद है!',
  duplicateDesc: 'यह नाम पहले ही दर्ज है। क्या आप फिर भी जोड़ना चाहते हैं?',
  addAnyway: 'हाँ, फिर भी जोड़ें',
  cancel: 'नहीं, रद्द करें',
  save: 'सहेजें',
  edit: 'संपादित करें',
  delete: 'हटाएँ',
  apkUpdateAvailable: 'नया APK अपडेट उपलब्ध है!',
  apkCheckUpdate: 'APK अपडेट',
  autoShowcasePlaying: 'ऑटो-रोटेटिंग शोकेस चालू है',
  autoShowcasePaused: 'रुका हुआ',
  notifications: 'सूचनाएँ',
  totalIncome: 'कुल आय',
  totalExpense: 'कुल व्यय',
  netBalance: 'शेष राशि',
  planCelebration: 'समारोह एवं कार्यक्रम तय करें',
  addNewSubject: '+ नया विषय जोड़ें',
  learnLanguageTitle: 'किसी भी भाषा से कोई भी भाषा सीखें',
  literatureHub: 'साहित्य, कविता, कहानी और कार्टून',
  kidsCorner: 'बच्चों की कहानियाँ, कविता और कार्टून',
  travelHub: 'यात्रा एवं प्रसिद्ध स्थान',
  downloadGithubHtml: 'GitHub index.html डाउनलोड',
};

const TA: TranslationStrings = {
  ...EN,
  clubName: 'ஜனஹ்ருதய சௌஹ்ருத கூட்டாய்மா',
  clubLocation: 'அம்பேத்கர்நகர், பன்னிவிழா, அடூர், பத்தனம்திட்டா',
  desktopView: 'டெஸ்க்டாப் காட்சி',
  mobileView: 'மொபைல் காட்சி',
  home: 'முகப்பு',
  clubAll: 'கிளப் (All-in-One)',
  mainPanelCommittee: 'முதன்மை குழு (நிர்வாகிகள்)',
  socialCommitment: 'சமூகப் பொறுப்பு படங்கள்',
  specialDays: 'சிறப்பு நாட்கள் & கொண்டாட்டங்கள்',
  vanithaVedi: 'வனிதா வேதி (மகளிர்)',
  yuvajanaVedi: 'யுவஜன வேதி (இளைஞர்)',
  balaVedi: 'பாலவேதி (சிறார்)',
  studyHub: 'கல்வி (Study)',
  natureHub: 'இயற்கை (Nature)',
  languageStudio: 'உலக மொழி கற்றல்',
  accounts: 'வரவு & செலவு',
  accounting: 'தானியங்கி கணக்கியல்',
  library: 'நூலகம்',
  sports: 'விளையாட்டு',
  arts: 'கலை',
  charity: 'நற்பணி',
  ashrayam: 'ஆஷ்ரயம் உதவி எண்',
  vayojana: 'முதியோர் நலன்',
  collab: 'சங்க கூட்டுறவு',
  sponsors: 'புரவலர்கள்',
  members: 'உறுப்பினர்கள்',
  notices: 'அறிவிப்புகள்',
  gallery: 'படத்தொகுப்பு',
  quotes: 'பொன்மொழிகள்',
  social: 'சமூக வலைத்தளம்',
  officeBearers: 'நிர்வாகிகள்',
  otherMembers: 'மற்ற உறுப்பினர்கள்',
  addOfficeBearer: '+ நிர்வாகியை சேர்க்க',
  addOtherMember: '+ மற்றவர்களை சேர்க்க',
  duplicateTitle: 'இந்த பெயர் ஏற்கனவே உள்ளது!',
  duplicateDesc: 'இந்த பெயர் ஏற்கனவே பதிவில் உள்ளது. மீண்டும் சேர்க்கலாமா?',
  addAnyway: 'ஆம், சேர்க்கவும்',
  cancel: 'வேண்டாம், ரத்து செய்',
  save: 'சேமிக்க',
  edit: 'திருத்து',
  delete: 'நீக்கு',
  apkUpdateAvailable: 'புதிய APK அப்டேட் உள்ளது!',
  apkCheckUpdate: 'APK அப்டேட்',
  autoShowcasePlaying: 'தானியங்கி காட்சி இயங்குகிறது',
  autoShowcasePaused: 'நிறுத்தப்பட்டது',
  notifications: 'அறிவிப்புகள்',
  totalIncome: 'மொத்த வரவு',
  totalExpense: 'மொத்த செலவு',
  netBalance: 'மீதி இருப்பு',
  planCelebration: 'கொண்டாட்டம் & நிகழ்ச்சி ஏற்பாடு',
  addNewSubject: '+ புதிய பாடம் சேர்க்க',
  learnLanguageTitle: 'எந்த மொழியிலிருந்தும் எந்த மொழியையும் கற்க',
  literatureHub: 'இலக்கியம், கவிதை, கதை & கார்ட்டூன்',
  kidsCorner: 'சிறார் கதைகள், கவிதை & கார்ட்டூன்',
  travelHub: 'சுற்றுலா & புகழ்பெற்ற இடங்கள்',
  downloadGithubHtml: 'GitHub index.html பதிவிறக்கு',
};

const PARTIAL_INDIAN: Partial<Record<AppLanguageCode, Partial<TranslationStrings>>> = {
  kn: {
    clubName: 'ಜನಹೃದಯ ಸೌಹೃದ ಕೂಟ್ಟಾಯ್ಮ',
    home: 'ಮುಖಪುಟ',
    studyHub: 'ಅಧ್ಯಯನ',
    natureHub: 'ಪ್ರಕೃತಿ',
    languageStudio: 'ಭಾಷಾ ಕಲಿಕೆ',
    officeBearers: 'ಪದಾಧಿಕಾರಿಗಳು',
    otherMembers: 'ಇತರ ಸದಸ್ಯರು',
    save: 'ಉಳಿಸಿ',
    cancel: 'ರದ್ದುಮಾಡಿ',
    duplicateTitle: 'ಈ ಹೆಸರು ಈಗಾಗಲೇ ಇದೆ!',
    apkUpdateAvailable: 'ಹೊಸ APK ಅಪ್‌ಡೇಟ್ ಲಭ್ಯವಿದೆ!',
  },
  te: {
    clubName: 'జనహృదయ సౌహృద కూట్టాయ్మ',
    home: 'హోమ్',
    studyHub: 'అధ్యయనం',
    natureHub: 'ప్రకృతి',
    languageStudio: 'భాషా అభ్యాసం',
    officeBearers: 'పదాధికారులు',
    otherMembers: 'ఇతర సభ్యులు',
    save: 'సేవ్ చేయండి',
    cancel: 'రద్దు చేయండి',
    duplicateTitle: 'ఈ పేరు ఇప్పటికే ఉంది!',
    apkUpdateAvailable: 'కొత్త APK అప్‌డేట్ అందుబాటులో ఉంది!',
  },
  bn: {
    clubName: 'জনহৃদয় সৌহৃদ কুট্টায়মা',
    home: 'হোম',
    studyHub: 'অধ্যয়ন',
    natureHub: 'প্রকৃতি',
    languageStudio: 'ভাষা শিক্ষা',
    officeBearers: 'কর্মকর্তা',
    otherMembers: 'অন্যান্য সদস্য',
    save: 'সংরক্ষণ করুন',
    cancel: 'বাতিল করুন',
    duplicateTitle: 'এই নামটি ইতিমধ্যেই আছে!',
    apkUpdateAvailable: 'নতুন APK আপডেট উপলব্ধ!',
  },
  mr: {
    clubName: 'जनहृदय सौहृद कुट्टाय्मा',
    home: 'मुख्यपृष्ठ',
    studyHub: 'अभ्यास',
    natureHub: 'निसर्ग',
    languageStudio: 'भाषा शिक्षण',
    officeBearers: 'पदाधिकारी',
    otherMembers: 'इतर सदस्य',
    save: 'जतन करा',
    cancel: 'रद्द करा',
    duplicateTitle: 'हे नाव आधीच अस्तित्वात आहे!',
    apkUpdateAvailable: 'नवीन APK अपडेट उपलब्ध आहे!',
  },
  gu: {
    clubName: 'જનહૃદય સૌહૃદ કૂટ્ટાય્મા',
    home: 'હોમ',
    studyHub: 'અભ્યાસ',
    natureHub: 'પ્રકૃતિ',
    languageStudio: 'ભાષા શિક્ષણ',
    save: 'સાચવો',
    cancel: 'રદ કરો',
    duplicateTitle: 'આ નામ પહેલેથી જ છે!',
    apkUpdateAvailable: 'નવું APK અપડેટ ઉપલબ્ધ છે!',
  },
  pa: {
    clubName: 'ਜਨਹ੍ਰਿਦਯ ਸੌਹ੍ਰਿਦ ਕੁੱਟਾਇਮਾ',
    home: 'ਘਰ',
    studyHub: 'ਪੜ੍ਹਾਈ',
    natureHub: 'ਕੁਦਰਤ',
    languageStudio: 'ਭਾਸ਼ਾ ਸਿੱਖਿਆ',
    save: 'ਸੇਵ ਕਰੋ',
    cancel: 'ਰੱਦ ਕਰੋ',
    duplicateTitle: 'ਇਹ ਨਾਮ ਪਹਿਲਾਂ ਹੀ ਮੌਜੂদ ਹੈ!',
    apkUpdateAvailable: 'ਨਵਾਂ APK ਅੱਪਡੇਟ ਉਪਲਬਧ ਹੈ!',
  },
  or: {
    clubName: 'ଜନହୃଦୟ ସୌହୃଦ କୁଟ୍ଟାୟ୍ମା',
    home: 'ମୂଳ ପୃଷ୍ଠା',
    studyHub: 'ଅଧ୍ୟୟନ',
    natureHub: 'ପ୍ରକୃତି',
    save: 'ସଂରକ୍ଷଣ କରନ୍ତୁ',
    cancel: 'ବାତିଲ୍ କରନ୍ତୁ',
  },
  as: {
    clubName: 'জনহৃদয় সৌহৃদ কুট্টায়মা',
    home: 'গৃহ',
    studyHub: 'অধ্যয়ন',
    natureHub: 'প্ৰকৃতি',
    save: 'সংৰক্ষণ কৰক',
    cancel: 'বাতিল কৰক',
  },
  ur: {
    clubName: 'جن ہردیہ سوہردہ کوٹائما',
    home: 'ہوم',
    studyHub: 'مطالعہ',
    natureHub: 'قدرت',
    languageStudio: 'زبان سیکھنا',
    save: 'محفوظ کریں',
    cancel: 'منسوخ کریں',
    duplicateTitle: 'یہ نام پہلے سے موجود ہے!',
  },
  sa: {
    clubName: 'जनहृदय सौहृद कूट्टाय्मा',
    home: 'मुख्यपृष्ठम्',
    studyHub: 'अध्ययनम्',
    natureHub: 'प्रकृतिः',
    languageStudio: 'भाषाभ्यासः',
    save: 'रक्षतु',
    cancel: 'निरस्यतु',
  },
};

export function getTranslations(lang: AppLanguageCode): TranslationStrings {
  if (lang === 'ml') return ML;
  if (lang === 'en') return EN;
  if (lang === 'hi') return HI;
  if (lang === 'ta') return TA;
  const override = PARTIAL_INDIAN[lang];
  if (override) {
    return { ...EN, ...override };
  }
  return EN;
}

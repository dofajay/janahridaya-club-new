import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  HelpCircle,
  Languages,
  Loader2,
  Pause,
  Play,
  Plus,
  Sparkles,
  Upload,
  Video,
  Wand2,
  X,
  Youtube,
} from 'lucide-react';
import type { StudyQuizQuestion, StudySubject, StudyTopicItem } from '../types';
import { APP_LANGUAGES } from '../i18n/translations';
import { compressImageFile, extractYouTubeId } from '../services/firebaseClient';
import { ResilientImage } from './ResilientImage';
import { CLUB_IMAGES } from '../assets/clubImages';

const WORLD_EXTRA_LANGUAGES = [
  { code: 'ar', label: 'العربية (Arabic)' },
  { code: 'es', label: 'Español (Spanish)' },
  { code: 'fr', label: 'Français (French)' },
  { code: 'de', label: 'Deutsch (German)' },
  { code: 'ja', label: '日本語 (Japanese)' },
  { code: 'ko', label: '한국어 (Korean)' },
  { code: 'zh', label: '中文 (Chinese)' },
  { code: 'pt', label: 'Português (Portuguese)' },
  { code: 'ru', label: 'Русский (Russian)' },
  { code: 'it', label: 'Italiano (Italian)' },
  { code: 'tr', label: 'Türkçe (Turkish)' },
  { code: 'id', label: 'Bahasa Indonesia' },
  { code: 'sw', label: 'Kiswahili (Swahili)' },
];

const STUDY_LANGUAGE_OPTIONS = [
  ...APP_LANGUAGES.map((l) => ({
    code: l.code,
    label: `${l.nativeName} (${l.englishName})`,
    searchTag: l.englishName,
  })),
  ...WORLD_EXTRA_LANGUAGES.map((w) => ({
    code: w.code,
    label: w.label,
    searchTag: w.label.replace(/^.*\((.*)\)$/, '$1'),
  })),
];

interface TranslatedTopicState {
  langLabel: string;
  title: string;
  summary: string;
  details: string;
  youtubeQuery: string;
  showTranslated: boolean;
}

interface StudyHubViewProps {
  subjects: StudySubject[];
  quizQuestions: StudyQuizQuestion[];
  onAddSubject: (subject: StudySubject) => void;
  onAddTopic: (subjectId: string, topic: StudyTopicItem) => void;
  onAddVideoToTopic?: (
    subjectId: string,
    topicId: string,
    video: { title: string; url: string; language?: 'ml' | 'en' }
  ) => void;
  onAddQuizQuestion: (q: StudyQuizQuestion) => void;
  isAdmin: boolean;
}

interface AiStudyLessonResult {
  title: string;
  summary: string;
  details: string;
  youtubeQueriesMl: string[];
  youtubeQueriesEn: string[];
  quizQuestion: {
    question: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  };
}

export function StudyHubView({
  subjects,
  quizQuestions,
  onAddSubject,
  onAddTopic,
  onAddVideoToTopic,
  onAddQuizQuestion,
  isAdmin,
}: StudyHubViewProps) {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(subjects[0]?.id || '');
  const [mode, setMode] = useState<'learn' | 'quiz'>('learn');
  const [autoPlay, setAutoPlay] = useState(true);
  const [rotIndex, setRotIndex] = useState(0);

  // Add Subject Modal
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [subName, setSubName] = useState('');
  const [subEng, setSubEng] = useState('');
  const [subCat, setSubCat] = useState('പുതിയ പഠന വിഷയം');
  const [subDesc, setSubDesc] = useState('');
  const [firstTopicTitle, setFirstTopicTitle] = useState('');
  const [firstTopicDetails, setFirstTopicDetails] = useState('');
  const [firstTopicPhoto, setFirstTopicPhoto] = useState('');
  const [firstTopicVideo, setFirstTopicVideo] = useState('');

  // Add Topic Modal
  const [showAddTopic, setShowAddTopic] = useState(false);
  const [topTitle, setTopTitle] = useState('');
  const [topSummary, setTopSummary] = useState('');
  const [topDetails, setTopDetails] = useState('');
  const [topPhoto, setTopPhoto] = useState('');
  const [topVideoTitle, setTopVideoTitle] = useState('');
  const [topVideoUrl, setTopVideoUrl] = useState('');

  // Quick Add Video to existing Topic
  const [quickVideoTopicId, setQuickVideoTopicId] = useState<string | null>(null);
  const [quickVideoTitle, setQuickVideoTitle] = useState('');
  const [quickVideoUrl, setQuickVideoUrl] = useState('');
  const [quickVideoLang, setQuickVideoLang] = useState<'ml' | 'en'>('ml');

  // Video language filter ('all' | 'ml' | 'en')
  const [videoLangFilter, setVideoLangFilter] = useState<'all' | 'ml' | 'en'>('all');

  // Any-Language Study Mode
  const [studyLangCode, setStudyLangCode] = useState<string>('ml');
  const [customStudyLang, setCustomStudyLang] = useState<string>('');
  const [translatingTopicIds, setTranslatingTopicIds] = useState<Record<string, boolean>>({});
  const [translatedTopics, setTranslatedTopics] = useState<Record<string, TranslatedTopicState>>({});
  const [translateError, setTranslateError] = useState<string>('');

  // AI Study Lesson & Quiz Generator state
  const [showAiPanel, setShowAiPanel] = useState(false);
  const [aiTopicInput, setAiTopicInput] = useState('');
  const [aiOutputLang, setAiOutputLang] = useState<'bilingual' | 'ml' | 'en' | 'selected'>('selected');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiLesson, setAiLesson] = useState<AiStudyLessonResult | null>(null);
  const [aiSavedTopic, setAiSavedTopic] = useState(false);
  const [aiSavedQuiz, setAiSavedQuiz] = useState(false);

  // Quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [newQText, setNewQText] = useState('');
  const [newQOpts, setNewQOpts] = useState(['', '', '', '']);
  const [newQCorrect, setNewQCorrect] = useState(0);

  // Flatten all topics across subjects for the live auto-rotating showcase
  const showcaseSlides = useMemo(() => {
    const slides: {
      subjectId: string;
      subjectName: string;
      topic: StudyTopicItem;
      photo: string;
    }[] = [];
    for (const sub of subjects) {
      for (const top of sub.topics) {
        slides.push({
          subjectId: sub.id,
          subjectName: sub.name,
          topic: top,
          photo: top.photos[0] || sub.coverImage || CLUB_IMAGES.studyCosmos,
        });
      }
    }
    return slides;
  }, [subjects]);

  useEffect(() => {
    if (!autoPlay || showcaseSlides.length <= 1) return;
    const timer = setInterval(() => {
      setRotIndex((prev) => (prev + 1) % showcaseSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [autoPlay, showcaseSlides.length]);

  const currentSlide = showcaseSlides[rotIndex % Math.max(1, showcaseSlides.length)];
  const activeSubject = subjects.find((s) => s.id === selectedSubjectId) || subjects[0];

  const activeStudyLanguage = useMemo(() => {
    if (studyLangCode === 'custom') {
      const cleaned = customStudyLang.trim() || 'English';
      return { code: 'custom', label: cleaned, searchTag: cleaned };
    }
    return (
      STUDY_LANGUAGE_OPTIONS.find((l) => l.code === studyLangCode) || STUDY_LANGUAGE_OPTIONS[0]
    );
  }, [studyLangCode, customStudyLang]);

  const handleTranslateTopic = async (topic: StudyTopicItem, targetLangLabel: string) => {
    if (!targetLangLabel.trim()) return;
    setTranslateError('');
    setTranslatingTopicIds((prev) => ({ ...prev, [topic.id]: true }));
    try {
      const res = await fetch('/api/ai/study-translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectName: activeSubject?.englishName || activeSubject?.name || 'Study',
          title: topic.title,
          summary: topic.summary,
          details: topic.details,
          targetLanguage: targetLangLabel,
        }),
      });
      const data = (await res.json()) as {
        title?: string;
        summary?: string;
        details?: string;
        youtubeQuery?: string;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setTranslatedTopics((prev) => ({
        ...prev,
        [topic.id]: {
          langLabel: targetLangLabel,
          title: data.title || topic.title,
          summary: data.summary || topic.summary,
          details: data.details || topic.details,
          youtubeQuery:
            data.youtubeQuery || `${activeSubject?.englishName || topic.title} ${targetLangLabel}`,
          showTranslated: true,
        },
      }));
    } catch (err) {
      setTranslateError(
        err instanceof Error ? err.message : 'പാഠം ഈ ഭാഷയിലേക്ക് മാറ്റാനായില്ല — വീണ്ടും ശ്രമിക്കുക.'
      );
    } finally {
      setTranslatingTopicIds((prev) => ({ ...prev, [topic.id]: false }));
    }
  };

  const handleTranslateActiveSubject = async () => {
    if (!activeSubject) return;
    for (const tp of activeSubject.topics) {
      await handleTranslateTopic(tp, activeStudyLanguage.label);
    }
  };

  const handlePhotoPick = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void
  ) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const compressed = await compressImageFile(f, 900, 0.78);
      setter(compressed);
    } catch {
      // ignore
    }
  };

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName.trim()) return;
    const newId = `local-sub-${Date.now()}`;
    const initialTopics: StudyTopicItem[] = firstTopicTitle.trim()
      ? [
          {
            id: `local-top-${Date.now()}`,
            title: firstTopicTitle.trim(),
            summary: subDesc.trim(),
            details: firstTopicDetails.trim() || subDesc.trim(),
            photos: [firstTopicPhoto.trim() || CLUB_IMAGES.studyCosmos],
            videos: firstTopicVideo.trim()
              ? [{ title: `${subName.trim()} Video`, url: firstTopicVideo.trim() }]
              : [],
            date: new Date().toISOString().slice(0, 10),
            createdAt: Date.now(),
          },
        ]
      : [];

    onAddSubject({
      id: newId,
      name: subName.trim(),
      englishName: subEng.trim() || subName.trim(),
      category: subCat.trim(),
      description: subDesc.trim(),
      coverImage: firstTopicPhoto.trim() || CLUB_IMAGES.studyCosmos,
      accentColor: '#10b981',
      topics: initialTopics,
      isCustom: true,
    });
    setSelectedSubjectId(newId);
    setSubName('');
    setSubEng('');
    setSubDesc('');
    setFirstTopicTitle('');
    setFirstTopicDetails('');
    setFirstTopicPhoto('');
    setFirstTopicVideo('');
    setShowAddSubject(false);
    // Jump auto-rotating carousel right to newest slide
    if (initialTopics.length > 0) {
      setRotIndex(showcaseSlides.length);
    }
  };

  const handleCreateTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSubject || !topTitle.trim()) return;
    const newTopic: StudyTopicItem = {
      id: `local-top-${Date.now()}`,
      title: topTitle.trim(),
      summary: topSummary.trim() || topDetails.slice(0, 120),
      details: topDetails.trim(),
      photos: topPhoto.trim() ? [topPhoto.trim()] : [CLUB_IMAGES.studyCosmos],
      videos: topVideoUrl.trim()
        ? [{ title: topVideoTitle.trim() || topTitle.trim(), url: topVideoUrl.trim() }]
        : [],
      date: new Date().toISOString().slice(0, 10),
      createdAt: Date.now(),
    };
    onAddTopic(activeSubject.id, newTopic);
    setTopTitle('');
    setTopSummary('');
    setTopDetails('');
    setTopPhoto('');
    setTopVideoTitle('');
    setTopVideoUrl('');
    setShowAddTopic(false);
  };

  const activeQ = quizQuestions[quizIdx % Math.max(1, quizQuestions.length)];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            പഠനം — അറിവിന്റെയും ശാസ്ത്രത്തിന്റെയും ചരിത്രത്തിന്റെയും ലോകം
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            ചരിത്രം (കേരളം, ഇന്ത്യ, ലോകം), ഫിസിക്സ്, ഗണിതം, കെമിസ്ട്രി, ആസ്ട്രോഫിസിക്സ്, നിയമം (Law), കമ്പ്യൂട്ടർ, ക്വിസ്, GK — ഏത് ഭാഷയിലും പഠിക്കാം.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMode(mode === 'learn' ? 'quiz' : 'learn')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
              mode === 'quiz'
                ? 'bg-slate-900 text-white border-slate-900 dark:bg-emerald-600 dark:border-emerald-600'
                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            {mode === 'quiz' ? 'പഠനത്തിലേക്ക് മടങ്ങുക' : `ക്വിസ് & Q&A (${quizQuestions.length})`}
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowAddSubject(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              പുതിയ വിഷയം ചേർക്കുക
            </button>
          )}
        </div>
      </div>

      {/* Dynamic Auto-Rotating Showcase */}
      {currentSlide && (
        <div className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-white">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 relative min-h-[220px]">
              <ResilientImage
                src={currentSlide.photo}
                alt={currentSlide.topic.title}
                className="w-full h-full object-cover max-h-[300px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 text-xs text-emerald-300 font-semibold">
                ഓട്ടോ-അപ്‌ഡേറ്റ് ഷോകേസ് · {currentSlide.subjectName}
              </div>
            </div>
            <div className="lg:col-span-7 p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span>
                    സ്ലൈഡ് {(rotIndex % showcaseSlides.length) + 1} / {showcaseSlides.length} ·{' '}
                    {autoPlay ? 'സ്വയമേവ മാറുന്നു' : 'നിർത്തിവച്ചു'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setRotIndex((prev) => (prev - 1 + showcaseSlides.length) % showcaseSlides.length)
                      }
                      className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 cursor-pointer"
                      aria-label="Previous"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setAutoPlay((p) => !p)}
                      className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 cursor-pointer"
                      aria-label={autoPlay ? 'Pause' : 'Play'}
                    >
                      {autoPlay ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRotIndex((prev) => (prev + 1) % showcaseSlides.length)}
                      className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 cursor-pointer"
                      aria-label="Next"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white mt-2">{currentSlide.topic.title}</h3>
                <p className="text-sm text-slate-300 mt-2 whitespace-pre-line line-clamp-4">
                  {currentSlide.topic.details || currentSlide.topic.summary}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSubjectId(currentSlide.subjectId);
                    setMode('learn');
                  }}
                  className="text-xs font-semibold text-emerald-400 hover:underline cursor-pointer"
                >
                  ഈ വിഷയം മുഴുവനായി വായിക്കുക →
                </button>
                {currentSlide.topic.videos[0] && (
                  <a
                    href={currentSlide.topic.videos[0].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 hover:underline"
                  >
                    <Video className="w-3.5 h-3.5" />
                    {currentSlide.topic.videos[0].title}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {mode === 'quiz' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className={`${isAdmin ? 'lg:col-span-7' : 'lg:col-span-12'} rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4`}>
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>
                ചോദ്യം {(quizIdx % Math.max(1, quizQuestions.length)) + 1} / {quizQuestions.length}
              </span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400 font-mono-num">
                സ്കോർ: {score}
              </span>
            </div>
            {activeQ && (
              <>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{activeQ.question}</h3>
                <div className="space-y-2.5">
                  {activeQ.options.map((opt, idx) => {
                    const answered = pickedOption !== null;
                    const isCorrect = idx === activeQ.answerIndex;
                    const isPicked = idx === pickedOption;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={answered}
                        onClick={() => {
                          setPickedOption(idx);
                          if (idx === activeQ.answerIndex) setScore((s) => s + 1);
                        }}
                        className={`w-full text-left px-4 py-3 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
                          !answered
                            ? 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
                            : isCorrect
                              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                              : isPicked
                                ? 'border-rose-500 bg-rose-50 dark:bg-rose-500/15 text-rose-800 dark:text-rose-300'
                                : 'border-slate-200 dark:border-slate-800 text-slate-400'
                        }`}
                      >
                        {idx + 1}. {opt}
                      </button>
                    );
                  })}
                </div>
                {pickedOption !== null && activeQ.explanation && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-3 rounded-lg">
                    വിശദീകരണം: {activeQ.explanation}
                  </p>
                )}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setPickedOption(null);
                      setQuizIdx((i) => (i + 1) % quizQuestions.length);
                    }}
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                  >
                    അടുത്ത ചോദ്യം →
                  </button>
                </div>
              </>
            )}
          </div>

          {isAdmin && (
          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3">
              പുതിയ ക്വിസ് ചോദ്യം ചേർക്കുക
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newQText.trim() || newQOpts.some((o) => !o.trim())) return;
                onAddQuizQuestion({
                  id: `local-sq-${Date.now()}`,
                  subjectId: selectedSubjectId || 'sub-gk',
                  question: newQText.trim(),
                  options: newQOpts.map((o) => o.trim()),
                  answerIndex: newQCorrect,
                });
                setNewQText('');
                setNewQOpts(['', '', '', '']);
              }}
              className="space-y-3"
            >
              <input
                type="text"
                required
                value={newQText}
                onChange={(e) => setNewQText(e.target.value)}
                placeholder="ചോദ്യം നൽകുക..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              {newQOpts.map((val, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correctOpt"
                    checked={newQCorrect === i}
                    onChange={() => setNewQCorrect(i)}
                  />
                  <input
                    type="text"
                    required
                    value={val}
                    onChange={(e) => {
                      const next = [...newQOpts];
                      next[i] = e.target.value;
                      setNewQOpts(next);
                    }}
                    placeholder={`ഓപ്ഷൻ ${i + 1}`}
                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm"
                  />
                </div>
              ))}
              <button
                type="submit"
                className="w-full py-2 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-emerald-600 text-white cursor-pointer"
              >
                ചോദ്യം സേവ് ചെയ്യുക
              </button>
            </form>
          </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Any-Language Study Selector Bar */}
          <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Globe className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    ഏത് ഭാഷയിലും പഠിക്കാം (Study Any Subject in Any Language)
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    ചരിത്രം (കേരളം · ഇന്ത്യ · ലോകം), നിയമം, ഫിസിക്സ്, ഗണിതം, കെമിസ്ട്രി, ആസ്ട്രോഫിസിക്സ്, GK എന്നിവയെല്ലാം നിങ്ങൾക്കിഷ്ടമുള്ള ഇന്ത്യൻ / ലോക ഭാഷയിലേക്ക് മാറ്റി പഠിക്കാം.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Study Target Language"
                  value={studyLangCode}
                  onChange={(e) => setStudyLangCode(e.target.value)}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100"
                >
                  {STUDY_LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.label}
                    </option>
                  ))}
                  <option value="custom">മറ്റൊരു ഭാഷ ടൈപ്പ് ചെയ്യുക (Custom Language)</option>
                </select>

                {studyLangCode === 'custom' && (
                  <input
                    type="text"
                    value={customStudyLang}
                    onChange={(e) => setCustomStudyLang(e.target.value)}
                    placeholder="ഭാഷയുടെ പേര് (ഉദാ: Swahili, Sanskrit, Italian)"
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs"
                  />
                )}

                {activeSubject && (
                  <button
                    type="button"
                    onClick={() => void handleTranslateActiveSubject()}
                    disabled={activeSubject.topics.some((tp) => translatingTopicIds[tp.id])}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer disabled:opacity-60"
                  >
                    <Languages className="w-3.5 h-3.5" />
                    ഈ വിഷയം {activeStudyLanguage.searchTag}-ൽ മാറ്റുക
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                ['ml', 'മലയാളം'],
                ['en', 'English'],
                ['hi', 'हिन्दी'],
                ['ta', 'தமிழ்'],
                ['kn', 'ಕನ್ನಡ'],
                ['te', 'తెలుగు'],
                ['ar', 'العربية'],
                ['es', 'Español'],
                ['fr', 'Français'],
                ['ja', '日本語'],
              ].map(([code, lbl]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setStudyLangCode(code)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    studyLangCode === code
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {lbl}
                </button>
              ))}
              {activeSubject && (
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                    `${activeSubject.englishName} lecture in ${activeStudyLanguage.searchTag}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30"
                >
                  <Youtube className="w-3 h-3" />
                  YouTube ({activeStudyLanguage.searchTag})
                </a>
              )}
            </div>

            {translateError && (
              <div className="rounded-lg border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/30 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
                {translateError}
              </div>
            )}
          </div>

          {/* Subject Pills */}
          <div className="flex flex-wrap gap-2">
            {subjects.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSelectedSubjectId(sub.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeSubject?.id === sub.id
                    ? 'bg-slate-900 text-white dark:bg-emerald-600'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {sub.name} ({sub.topics.length})
              </button>
            ))}
          </div>

          {/* Active Subject Details */}
          {activeSubject && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    {activeSubject.category} · {activeSubject.englishName}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                    {activeSubject.name}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{activeSubject.description}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAiPanel((v) => !v);
                      setAiError('');
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                      showAiPanel
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-emerald-600 dark:border-emerald-600'
                        : 'border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    <Wand2 className="w-4 h-4" />
                    AI പാഠം & ക്വിസ് ജനറേറ്റ്
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setShowAddTopic(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shrink-0 cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" />
                      + പുതിയ പാഠം / വിവരം ചേർക്കുക
                    </button>
                  )}
                </div>
              </div>

              {/* AI Study Lesson & Quiz Generator Panel */}
              {showAiPanel && (
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/40 dark:bg-emerald-950/20 p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      AI Study Generator — {activeSubject.name}
                    </h4>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          ['selected', `തിരഞ്ഞെടുത്ത ഭാഷ (${activeStudyLanguage.searchTag})`],
                          ['bilingual', 'ML + EN'],
                          ['ml', 'മലയാളം'],
                          ['en', 'English'],
                        ] as const
                      ).map(([code, label]) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => setAiOutputLang(code)}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                            aiOutputLang === code
                              ? 'bg-emerald-600 text-white'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!aiTopicInput.trim()) return;
                      setAiLoading(true);
                      setAiError('');
                      setAiSavedTopic(false);
                      setAiSavedQuiz(false);
                      try {
                        const res = await fetch('/api/ai/study-generate', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            subjectName: activeSubject.name,
                            englishName: activeSubject.englishName,
                            topicPrompt: aiTopicInput.trim(),
                            outputLang: aiOutputLang === 'selected' ? 'custom' : aiOutputLang,
                            targetLanguageName:
                              aiOutputLang === 'selected' ? activeStudyLanguage.label : undefined,
                          }),
                        });
                        const data = (await res.json()) as AiStudyLessonResult & { error?: string };
                        if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
                        setAiLesson(data);
                      } catch (err) {
                        setAiError(err instanceof Error ? err.message : 'AI പാഠം തയ്യാറാക്കാനായില്ല.');
                      } finally {
                        setAiLoading(false);
                      }
                    }}
                    className="flex flex-col sm:flex-row gap-2.5"
                  >
                    <input
                      type="text"
                      required
                      value={aiTopicInput}
                      onChange={(e) => setAiTopicInput(e.target.value)}
                      placeholder={`${activeSubject.englishName}-ൽ ഏത് ടോപ്പിക്ക് പഠിക്കണം? (ഉദാ: Covalent Bonding, Thermodynamics, Trigonometry)`}
                      className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      disabled={aiLoading}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer disabled:opacity-60 shrink-0"
                    >
                      {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                      {aiLoading ? 'തയ്യാറാക്കുന്നു...' : 'AI Generate'}
                    </button>
                  </form>

                  {aiError && (
                    <div className="rounded-lg border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/30 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
                      {aiError}
                    </div>
                  )}

                  {aiLesson && (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                      <div>
                        <h5 className="text-base font-bold text-slate-900 dark:text-white">{aiLesson.title}</h5>
                        <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">{aiLesson.summary}</p>
                        <p className="text-sm text-slate-700 dark:text-slate-300 mt-2 whitespace-pre-line">
                          {aiLesson.details}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        {aiLesson.youtubeQueriesMl?.map((q, i) => (
                          <a
                            key={`ml-${i}`}
                            href={`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30"
                          >
                            <Youtube className="w-3.5 h-3.5" />
                            ML: {q}
                          </a>
                        ))}
                        {aiLesson.youtubeQueriesEn?.map((q, i) => (
                          <a
                            key={`en-${i}`}
                            href={`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-500/30"
                          >
                            <Youtube className="w-3.5 h-3.5" />
                            EN: {q}
                          </a>
                        ))}
                      </div>

                      {isAdmin && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        <button
                          type="button"
                          disabled={aiSavedTopic}
                          onClick={() => {
                            const mlVideos = (aiLesson.youtubeQueriesMl || []).map((q) => ({
                              title: `ML: ${q}`,
                              url: `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
                              language: 'ml' as const,
                            }));
                            const enVideos = (aiLesson.youtubeQueriesEn || []).map((q) => ({
                              title: `EN: ${q}`,
                              url: `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
                              language: 'en' as const,
                            }));
                            onAddTopic(activeSubject.id, {
                              id: `ai-top-${Date.now()}`,
                              title: aiLesson.title,
                              summary: aiLesson.summary,
                              details: aiLesson.details,
                              photos: [activeSubject.coverImage || CLUB_IMAGES.studyCosmos],
                              videos: [...mlVideos, ...enVideos],
                              date: new Date().toISOString().slice(0, 10),
                              createdAt: Date.now(),
                            });
                            setAiSavedTopic(true);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white cursor-pointer disabled:opacity-60"
                        >
                          {aiSavedTopic ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                          {aiSavedTopic ? 'പാഠമായി സേവ് ചെയ്തു' : '+ ഈ വിഷയത്തിൽ പാഠമായി സേവ് ചെയ്യുക'}
                        </button>

                        {aiLesson.quizQuestion?.question && (
                          <button
                            type="button"
                            disabled={aiSavedQuiz}
                            onClick={() => {
                              onAddQuizQuestion({
                                id: `ai-sq-${Date.now()}`,
                                subjectId: activeSubject.id,
                                question: aiLesson.quizQuestion.question,
                                options: aiLesson.quizQuestion.options.slice(0, 4),
                                answerIndex: Math.min(3, Math.max(0, aiLesson.quizQuestion.answerIndex || 0)),
                                explanation: aiLesson.quizQuestion.explanation,
                              });
                              setAiSavedQuiz(true);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 cursor-pointer disabled:opacity-60"
                          >
                            {aiSavedQuiz ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <HelpCircle className="w-3.5 h-3.5" />}
                            {aiSavedQuiz ? 'ക്വിസ്സിൽ ചേർത്തു' : '+ AI ക്വിസ് ചോദ്യം സേവ് ചെയ്യുക'}
                          </button>
                        )}
                      </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Malayalam & English YouTube Channels & Academies for Selected Subject */}
              <div className="rounded-xl border border-rose-200 dark:border-rose-500/25 bg-rose-50/60 dark:bg-rose-950/15 p-5 space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Youtube className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      മലയാളം & English YouTube ചാനലുകളും ക്ലാസ്സുകളും
                    </h4>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        ['all', 'എല്ലാം (ML + EN)'],
                        ['ml', 'മലയാളം ചാനലുകൾ'],
                        ['en', 'English Channels'],
                      ] as const
                    ).map(([fId, fLabel]) => (
                      <button
                        key={fId}
                        type="button"
                        onClick={() => setVideoLangFilter(fId)}
                        className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                          videoLangFilter === fId
                            ? 'bg-rose-600 text-white'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {fLabel}
                      </button>
                    ))}
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                        activeSubject.englishName +
                          (videoLangFilter === 'en' ? ' English lecture explanation' : ' Malayalam class science explanation')
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      YouTube Search
                    </a>
                  </div>
                </div>

                {activeSubject.youtubeChannels && activeSubject.youtubeChannels.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {activeSubject.youtubeChannels
                      .filter(
                        (ch) =>
                          videoLangFilter === 'all' || (ch.language || 'ml') === videoLangFilter
                      )
                      .map((ch) => {
                        const isEn = ch.language === 'en';
                        return (
                          <div
                            key={`${activeSubject.id}-${ch.name}`}
                            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 flex flex-col justify-between gap-2.5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-bold text-slate-900 dark:text-white">
                                  {ch.name}
                                </span>
                                <span
                                  className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                                    isEn
                                      ? 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300'
                                      : 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                  }`}
                                >
                                  {isEn ? 'English' : 'മലയാളം'}
                                </span>
                              </div>
                              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{ch.focus}</p>
                            </div>
                            <div className="flex flex-wrap gap-2 pt-1">
                              <a
                                href={ch.searchUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-white ${
                                  isEn ? 'bg-sky-600 hover:bg-sky-700' : 'bg-rose-600 hover:bg-rose-700'
                                }`}
                              >
                                <Play className="w-3 h-3" />
                                {isEn ? 'Watch English Videos' : 'ഈ വിഷയത്തിലെ വീഡിയോകൾ കാണുക'}
                              </a>
                              <a
                                href={ch.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                <ExternalLink className="w-3 h-3" />
                                {isEn ? 'Open Channel' : 'ചാനൽ തുറക്കുക'}
                              </a>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {[
                      {
                        label: 'JR STUDIO (ML)',
                        url: `https://www.youtube.com/results?search_query=JR+Studio+Malayalam+${encodeURIComponent(activeSubject.englishName)}`,
                      },
                      {
                        label: 'Bright Keralite (ML)',
                        url: `https://www.youtube.com/results?search_query=Bright+Keralite+${encodeURIComponent(activeSubject.englishName)}`,
                      },
                      {
                        label: 'Nissaaram! (ML)',
                        url: `https://www.youtube.com/results?search_query=Nissaaram+${encodeURIComponent(activeSubject.englishName)}`,
                      },
                      {
                        label: 'Khan Academy / CrashCourse (EN)',
                        url: `https://www.youtube.com/results?search_query=Khan+Academy+CrashCourse+${encodeURIComponent(activeSubject.englishName)}`,
                      },
                    ].map((preset) => (
                      <a
                        key={preset.label}
                        href={preset.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-rose-500"
                      >
                        <Youtube className="w-3.5 h-3.5 text-rose-600" />
                        {preset.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {activeSubject.topics.map((top) => {
                  const visibleVideos = top.videos.filter(
                    (v) => videoLangFilter === 'all' || (v.language || 'ml') === videoLangFilter
                  );
                  const embedCandidates = visibleVideos.length > 0 ? visibleVideos : top.videos;
                  const firstEmbeddable = embedCandidates.find((v) => Boolean(extractYouTubeId(v.url)));
                  const firstYtId = firstEmbeddable ? extractYouTubeId(firstEmbeddable.url) : '';
                  const isAddingQuickVideo = quickVideoTopicId === top.id;
                  const translated = translatedTopics[top.id];
                  const isTranslating = Boolean(translatingTopicIds[top.id]);
                  const showingTranslated = Boolean(translated && translated.showTranslated);
                  return (
                    <article
                      key={top.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col"
                    >
                      {top.photos[0] && (
                        <div className="h-44 overflow-hidden">
                          <ResilientImage
                            src={top.photos[0]}
                            alt={top.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <button
                              type="button"
                              disabled={isTranslating}
                              onClick={() => void handleTranslateTopic(top, activeStudyLanguage.label)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 hover:bg-emerald-100 cursor-pointer disabled:opacity-60"
                            >
                              {isTranslating ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Languages className="w-3 h-3" />
                              )}
                              {isTranslating
                                ? 'വിവർത്തനം ചെയ്യുന്നു...'
                                : `${activeStudyLanguage.searchTag}-ൽ പഠിക്കുക`}
                            </button>
                            {translated && (
                              <button
                                type="button"
                                onClick={() =>
                                  setTranslatedTopics((prev) => ({
                                    ...prev,
                                    [top.id]: {
                                      ...prev[top.id],
                                      showTranslated: !prev[top.id].showTranslated,
                                    },
                                  }))
                                }
                                className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                              >
                                {showingTranslated
                                  ? 'യഥാർത്ഥ പാഠം കാണുക (Original)'
                                  : `${translated.langLabel} കാണുക`}
                              </button>
                            )}
                          </div>
                          <h4 className="text-base font-bold text-slate-900 dark:text-white">
                            {showingTranslated && translated ? translated.title : top.title}
                          </h4>
                          <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">
                            {showingTranslated && translated ? translated.summary : top.summary}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2.5 whitespace-pre-line">
                            {showingTranslated && translated ? translated.details : top.details}
                          </p>
                          {showingTranslated && translated?.youtubeQuery && (
                            <div className="mt-2.5">
                              <a
                                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                                  translated.youtubeQuery
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30"
                              >
                                <Youtube className="w-3.5 h-3.5" />
                                {translated.langLabel} YouTube: {translated.youtubeQuery}
                              </a>
                            </div>
                          )}
                        </div>

                        <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                          {firstYtId && firstEmbeddable && (
                            <div className="rounded-lg overflow-hidden aspect-video bg-black">
                              <iframe
                                title={firstEmbeddable.title}
                                src={`https://www.youtube.com/embed/${firstYtId}`}
                                className="w-full h-full border-0"
                                allowFullScreen
                              />
                            </div>
                          )}

                          {visibleVideos.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {visibleVideos.map((vid, vIdx) => {
                                const isEnVid = vid.language === 'en';
                                return (
                                  <a
                                    key={`${top.id}-v-${vIdx}`}
                                    href={vid.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                                      isEnVid
                                        ? 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-500/30 hover:bg-sky-100'
                                        : 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30 hover:bg-rose-100'
                                    }`}
                                  >
                                    <Youtube className="w-3.5 h-3.5 shrink-0" />
                                    <span>{vid.title}</span>
                                    <ExternalLink className="w-3 h-3 shrink-0" />
                                  </a>
                                );
                              })}
                            </div>
                          )}

                          {isAdmin && onAddVideoToTopic && (
                            <div>
                              {!isAddingQuickVideo ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setQuickVideoTopicId(top.id);
                                    setQuickVideoTitle('');
                                    setQuickVideoUrl('');
                                    setQuickVideoLang('ml');
                                  }}
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  മലയാളം / English YouTube ലിങ്ക് ചേർക്കുക
                                </button>
                              ) : (
                                <form
                                  onSubmit={(e) => {
                                    e.preventDefault();
                                    if (!quickVideoUrl.trim()) return;
                                    onAddVideoToTopic(activeSubject.id, top.id, {
                                      title:
                                        quickVideoTitle.trim() ||
                                        (quickVideoLang === 'en' ? 'English YouTube Lesson' : 'മലയാളം YouTube ക്ലാസ്'),
                                      url: quickVideoUrl.trim(),
                                      language: quickVideoLang,
                                    });
                                    setQuickVideoTopicId(null);
                                    setQuickVideoTitle('');
                                    setQuickVideoUrl('');
                                  }}
                                  className="flex flex-col sm:flex-row gap-2 pt-1"
                                >
                                  <select
                                    value={quickVideoLang}
                                    onChange={(e) => setQuickVideoLang(e.target.value as 'ml' | 'en')}
                                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs"
                                  >
                                    <option value="ml">ML</option>
                                    <option value="en">EN</option>
                                  </select>
                                  <input
                                    type="text"
                                    value={quickVideoTitle}
                                    onChange={(e) => setQuickVideoTitle(e.target.value)}
                                    placeholder="വീഡിയോ / ചാനൽ പേര്"
                                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                                  />
                                  <input
                                    type="url"
                                    required
                                    value={quickVideoUrl}
                                    onChange={(e) => setQuickVideoUrl(e.target.value)}
                                    placeholder="https://youtube.com/watch?v=..."
                                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                                  />
                                  <div className="flex gap-1.5">
                                    <button
                                      type="submit"
                                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white cursor-pointer"
                                    >
                                      ചേർക്കുക
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setQuickVideoTopicId(null)}
                                      className="px-2.5 py-1.5 rounded-lg text-xs border border-slate-300 dark:border-slate-700 cursor-pointer"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                </form>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal: Add New Subject */}
      {isAdmin && showAddSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                പഠനത്തിൽ പുതിയ വിഷയം ചേർക്കുക
              </h3>
              <button
                type="button"
                onClick={() => setShowAddSubject(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateSubject} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">വിഷയത്തിന്റെ പേര് *</label>
                  <input
                    type="text"
                    required
                    value={subName}
                    onChange={(e) => setSubName(e.target.value)}
                    placeholder="ഉദാ: ബയോളജി / റോബോട്ടിക്സ്"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">English Name</label>
                  <input
                    type="text"
                    value={subEng}
                    onChange={(e) => setSubEng(e.target.value)}
                    placeholder="Biology / Robotics"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">വിഭാഗം</label>
                <input
                  type="text"
                  value={subCat}
                  onChange={(e) => setSubCat(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">വിഷയ വിവരണം *</label>
                <textarea
                  rows={2}
                  required
                  value={subDesc}
                  onChange={(e) => setSubDesc(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  ആദ്യത്തെ പാഠം (ഓട്ടോ-റൊട്ടേറ്റിംഗ് ഷോകേസിലേക്ക് വരുന്ന വിവരങ്ങളും ഫോട്ടോ/വീഡിയോയും):
                </div>
                <input
                  type="text"
                  value={firstTopicTitle}
                  onChange={(e) => setFirstTopicTitle(e.target.value)}
                  placeholder="ആദ്യ പാഠത്തിന്റെ തലക്കെട്ട്"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  value={firstTopicDetails}
                  onChange={(e) => setFirstTopicDetails(e.target.value)}
                  placeholder="വിവരങ്ങൾ നൽകുക..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    ഫോട്ടോ
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePhotoPick(e, setFirstTopicPhoto)}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="url"
                    value={firstTopicVideo}
                    onChange={(e) => setFirstTopicVideo(e.target.value)}
                    placeholder="YouTube Video Link (ഓപ്ഷണൽ)"
                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddSubject(false)}
                  className="px-4 py-2 rounded-lg text-sm border border-slate-300 dark:border-slate-700 cursor-pointer"
                >
                  റദ്ദാക്കുക
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white cursor-pointer"
                >
                  സേവ് ചെയ്യുക
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Topic to Current Subject */}
      {isAdmin && showAddTopic && activeSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {activeSubject.name} — പുതിയ വിവരം / ഫോട്ടോ / വീഡിയോ
              </h3>
              <button
                type="button"
                onClick={() => setShowAddTopic(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateTopic} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={topTitle}
                onChange={(e) => setTopTitle(e.target.value)}
                placeholder="പാഠത്തിന്റെ തലക്കെട്ട് *"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={topSummary}
                onChange={(e) => setTopSummary(e.target.value)}
                placeholder="ചുരുക്കം"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                required
                value={topDetails}
                onChange={(e) => setTopDetails(e.target.value)}
                placeholder="പൂർണ്ണ വിവരങ്ങൾ *"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  ഫോട്ടോ അപ്‌ലോഡ്
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePhotoPick(e, setTopPhoto)}
                    className="hidden"
                  />
                </label>
                <input
                  type="url"
                  value={topPhoto.startsWith('data:') ? '' : topPhoto}
                  onChange={(e) => setTopPhoto(e.target.value)}
                  placeholder="അല്ലെങ്കിൽ ഫോട്ടോ URL"
                  className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={topVideoTitle}
                  onChange={(e) => setTopVideoTitle(e.target.value)}
                  placeholder="വീഡിയോ പേര്"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
                <input
                  type="url"
                  value={topVideoUrl}
                  onChange={(e) => setTopVideoUrl(e.target.value)}
                  placeholder="YouTube Video Link"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddTopic(false)}
                  className="px-4 py-2 rounded-lg text-sm border border-slate-300 dark:border-slate-700 cursor-pointer"
                >
                  റദ്ദാക്കുക
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white cursor-pointer"
                >
                  സേവ് ചെയ്യുക
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

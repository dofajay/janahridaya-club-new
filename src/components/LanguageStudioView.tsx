import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  CheckCircle2,
  Loader2,
  Plus,
  Sparkles,
  Volume2,
  Wand2,
} from 'lucide-react';
import { MULTILINGUAL_CONCEPTS, STUDIO_LANGUAGES } from '../data/languageStudioData';
import type { CustomLanguagePhrase } from '../types';

interface LanguageStudioViewProps {
  customPhrases: CustomLanguagePhrase[];
  onAddCustomPhrase: (phrase: CustomLanguagePhrase) => void;
  isAdmin: boolean;
}

interface AiGeneratedLangItem {
  sourceText: string;
  targetText: string;
  pronunciation: string;
  usageTip: string;
}

interface AiLanguageResult {
  summary: string;
  items: AiGeneratedLangItem[];
}

const CATEGORIES = [
  'All',
  'Greetings',
  'Everyday',
  'Numbers & Time',
  'Travel & Places',
  'Community & Values',
  'Study & Nature',
] as const;

export function LanguageStudioView({
  customPhrases,
  onAddCustomPhrase,
  isAdmin,
}: LanguageStudioViewProps) {
  const [fromLangCode, setFromLangCode] = useState('ml');
  const [toLangCode, setToLangCode] = useState('en');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [studioMode, setStudioMode] = useState<'phrases' | 'flashcards' | 'quiz' | 'ai'>('phrases');
  const [flashIdx, setFlashIdx] = useState(0);
  const [showBack, setShowBack] = useState(false);

  // Quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizPicked, setQuizPicked] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);

  // AI Language Generator state
  const [aiMode, setAiMode] = useState<'phrases' | 'translate' | 'conversation' | 'grammar'>('phrases');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiResult, setAiResult] = useState<AiLanguageResult | null>(null);
  const [savedAiIndices, setSavedAiIndices] = useState<number[]>([]);

  // Add custom phrase form
  const [showAdd, setShowAdd] = useState(false);
  const [cSourceText, setCSourceText] = useState('');
  const [cTargetText, setCTargetText] = useState('');
  const [cPron, setCPron] = useState('');

  const fromLang = STUDIO_LANGUAGES.find((l) => l.code === fromLangCode) || STUDIO_LANGUAGES[0];
  const toLang = STUDIO_LANGUAGES.find((l) => l.code === toLangCode) || STUDIO_LANGUAGES[1];

  const speakText = (text: string, bcp47: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = bcp47;
      utter.rate = 0.9;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech synthesis errors on restricted browsers
    }
  };

  const swapLanguages = () => {
    setFromLangCode(toLangCode);
    setToLangCode(fromLangCode);
    setQuizPicked(null);
  };

  const pairedEntries = useMemo(() => {
    const builtIn = MULTILINGUAL_CONCEPTS.filter(
      (c) => selectedCategory === 'All' || c.category === selectedCategory
    ).map((c) => {
      const src = c.translations[fromLangCode] || c.translations.en;
      const tgt = c.translations[toLangCode] || c.translations.en;
      return {
        id: c.id,
        category: c.category,
        sourceText: src.text,
        sourceRom: src.rom,
        targetText: tgt.text,
        targetRom: tgt.rom,
        isCustom: false,
      };
    });

    const userOnes = customPhrases
      .filter((p) => p.sourceLang === fromLangCode && p.targetLang === toLangCode)
      .map((p) => ({
        id: p.id,
        category: p.category || 'Custom',
        sourceText: p.sourceText,
        sourceRom: '',
        targetText: p.targetText,
        targetRom: p.pronunciation,
        isCustom: true,
      }));

    return [...userOnes, ...builtIn];
  }, [fromLangCode, toLangCode, selectedCategory, customPhrases]);

  const currentFlash = pairedEntries[flashIdx % Math.max(1, pairedEntries.length)];

  // Quiz question builder
  const quizItem = MULTILINGUAL_CONCEPTS[quizIdx % MULTILINGUAL_CONCEPTS.length];
  const quizOptions = useMemo(() => {
    const correct = (quizItem.translations[toLangCode] || quizItem.translations.en).text;
    const others = MULTILINGUAL_CONCEPTS.filter((c) => c.id !== quizItem.id)
      .slice(0, 3)
      .map((c) => (c.translations[toLangCode] || c.translations.en).text);
    const all = [correct, ...others];
    // Deterministic rotation based on quizIdx so order changes cleanly
    const shift = quizIdx % all.length;
    return [...all.slice(shift), ...all.slice(0, shift)];
  }, [quizItem, toLangCode, quizIdx]);

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cSourceText.trim() || !cTargetText.trim()) return;
    onAddCustomPhrase({
      id: `local-lang-${Date.now()}`,
      sourceLang: fromLangCode,
      targetLang: toLangCode,
      sourceText: cSourceText.trim(),
      targetText: cTargetText.trim(),
      pronunciation: cPron.trim(),
      category: 'Custom',
      createdAt: Date.now(),
    });
    setCSourceText('');
    setCTargetText('');
    setCPron('');
    setShowAdd(false);
  };

  const handleAiGenerate = async (e?: React.FormEvent, overridePrompt?: string) => {
    if (e) e.preventDefault();
    const promptToSend = (overridePrompt ?? aiPrompt).trim();
    if (!promptToSend) return;
    if (overridePrompt) setAiPrompt(overridePrompt);

    setAiLoading(true);
    setAiError('');
    setSavedAiIndices([]);
    try {
      const res = await fetch('/api/ai/language-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromLangName: `${fromLang.name} (${fromLang.nativeName})`,
          fromLangCode: fromLang.code,
          toLangName: `${toLang.name} (${toLang.nativeName})`,
          toLangCode: toLang.code,
          prompt: promptToSend,
          mode: aiMode,
        }),
      });
      const data = (await res.json()) as AiLanguageResult & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      setAiResult(data);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI വിവർത്തനം പരാജയപ്പെട്ടു.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            ലോക ഭാഷാ പഠന സ്റ്റുഡിയോ (Any-to-Any Language Studio)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            ലോകത്തെ ഏത് ഭാഷയിൽ നിന്നും ഏത് ഭാഷയും വാക്കുകളും ഉച്ചാരണവും ശബ്ദവും ക്വിസ്സും ഉപയോഗിച്ച് പഠിക്കാം.
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowAdd((s) => !s)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            പുതിയ വാചകം ചേർക്കുക
          </button>
        )}
      </div>

      {/* Any-to-Any Language Selector */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
        <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-end">
          <div className="md:col-span-5">
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              നിങ്ങൾക്കറിയാവുന്ന ഭാഷ (From Language)
            </label>
            <select
              value={fromLangCode}
              onChange={(e) => {
                setFromLangCode(e.target.value);
                setQuizPicked(null);
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm font-semibold text-slate-900 dark:text-white"
            >
              {STUDIO_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} — {l.name} ({l.region})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={swapLanguages}
              className="p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
              title="Swap languages"
              aria-label="Swap languages"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>

          <div className="md:col-span-5">
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              പഠിക്കേണ്ട ഭാഷ (Target Language)
            </label>
            <select
              value={toLangCode}
              onChange={(e) => {
                setToLangCode(e.target.value);
                setQuizPicked(null);
              }}
              className="w-full rounded-lg border border-emerald-400 dark:border-emerald-500/50 bg-emerald-50/40 dark:bg-emerald-950/30 px-3 py-2.5 text-sm font-semibold text-slate-900 dark:text-white"
            >
              {STUDIO_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} — {l.name} ({l.region})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Script Preview Bar */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              {toLang.nativeName} ({toLang.script} Script):
            </span>{' '}
            <span className="tracking-wider">{toLang.sampleChars}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setStudioMode('ai')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold cursor-pointer ${
                studioMode === 'ai'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 border border-emerald-500/30'
              }`}
            >
              <Wand2 className="w-3.5 h-3.5" />
              AI ഭാഷാ ജനറേറ്റർ
            </button>
            <button
              type="button"
              onClick={() => setStudioMode('phrases')}
              className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer ${
                studioMode === 'phrases'
                  ? 'bg-slate-900 text-white dark:bg-emerald-600'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              വാചകങ്ങൾ (Phrases)
            </button>
            <button
              type="button"
              onClick={() => {
                setStudioMode('flashcards');
                setShowBack(false);
              }}
              className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer ${
                studioMode === 'flashcards'
                  ? 'bg-slate-900 text-white dark:bg-emerald-600'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              ഫ്ലാഷ് കാർഡ്
            </button>
            <button
              type="button"
              onClick={() => setStudioMode('quiz')}
              className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer ${
                studioMode === 'quiz'
                  ? 'bg-slate-900 text-white dark:bg-emerald-600'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              പരിശീലന ക്വിസ്
            </button>
          </div>
        </div>
      </div>

      {isAdmin && showAdd && (
        <form
          onSubmit={handleSaveCustom}
          className="rounded-xl border border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-950/20 p-4 grid grid-cols-1 md:grid-cols-4 gap-3"
        >
          <input
            type="text"
            required
            value={cSourceText}
            onChange={(e) => setCSourceText(e.target.value)}
            placeholder={`${fromLang.nativeName} വാചകം`}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            value={cTargetText}
            onChange={(e) => setCTargetText(e.target.value)}
            placeholder={`${toLang.nativeName} വിവർത്തനം`}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={cPron}
            onChange={(e) => setCPron(e.target.value)}
            placeholder="ഉച്ചാരണം (Pronunciation)"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white cursor-pointer"
          >
            ചേർക്കുക
          </button>
        </form>
      )}

      {studioMode === 'phrases' && (
        <>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-slate-900 text-white dark:bg-emerald-600'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pairedEntries.map((row) => (
              <div
                key={row.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {row.category} · {fromLang.nativeName} → {toLang.nativeName}
                  </div>
                  <div className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                    {row.sourceText}
                  </div>
                  <div className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                    {row.targetText}
                  </div>
                  {row.targetRom && (
                    <div className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">
                      ഉച്ചാരണം: {row.targetRom}
                    </div>
                  )}
                </div>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => speakText(row.targetText, toLang.bcp47)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    കേൾക്കുക ({toLang.code.toUpperCase()})
                  </button>
                  <button
                    type="button"
                    onClick={() => speakText(row.sourceText, fromLang.bcp47)}
                    className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                  >
                    {fromLang.code.toUpperCase()} 🔊
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {studioMode === 'flashcards' && currentFlash && (
        <div className="max-w-lg mx-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            ഫ്ലാഷ് കാർഡ് {(flashIdx % pairedEntries.length) + 1} / {pairedEntries.length}
          </div>
          <div
            onClick={() => setShowBack((b) => !b)}
            className="min-h-[160px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-6 flex flex-col items-center justify-center cursor-pointer"
          >
            {!showBack ? (
              <>
                <div className="text-xs text-slate-400 mb-2">{fromLang.nativeName}</div>
                <div className="text-2xl font-bold text-slate-900 dark:text-white">
                  {currentFlash.sourceText}
                </div>
                <div className="text-xs text-emerald-600 dark:text-emerald-400 mt-4 flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5" />
                  ഉത്തരം കാണാൻ കാർഡിൽ തൊടുക
                </div>
              </>
            ) : (
              <>
                <div className="text-xs text-emerald-500 mb-2">{toLang.nativeName}</div>
                <div className="text-2xl font-bold text-slate-900 dark:text-white">
                  {currentFlash.targetText}
                </div>
                {currentFlash.targetRom && (
                  <div className="text-sm text-emerald-600 dark:text-emerald-400 mt-2">
                    {currentFlash.targetRom}
                  </div>
                )}
              </>
            )}
          </div>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => speakText(currentFlash.targetText, toLang.bcp47)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              ശബ്ദം കേൾക്കുക
            </button>
            <button
              type="button"
              onClick={() => {
                setShowBack(false);
                setFlashIdx((i) => (i + 1) % pairedEntries.length);
              }}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white cursor-pointer"
            >
              അടുത്ത കാർഡ് →
            </button>
          </div>
        </div>
      )}

      {studioMode === 'quiz' && (
        <div className="max-w-xl mx-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
              {fromLang.nativeName} → {toLang.nativeName}
            </span>
            <span className="font-mono-num font-bold text-emerald-600 dark:text-emerald-400">
              സ്കോർ: {quizScore}
            </span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            “{(quizItem.translations[fromLangCode] || quizItem.translations.en).text}” എന്നതിന്റെ {toLang.nativeName} ഏതാണ്?
          </h3>
          <div className="space-y-2">
            {quizOptions.map((opt) => {
              const correct = (quizItem.translations[toLangCode] || quizItem.translations.en).text;
              const answered = quizPicked !== null;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={answered}
                  onClick={() => {
                    setQuizPicked(opt);
                    if (opt === correct) setQuizScore((s) => s + 1);
                    speakText(opt, toLang.bcp47);
                  }}
                  className={`w-full text-left px-4 py-3 rounded-lg border text-sm font-medium cursor-pointer flex items-center justify-between ${
                    !answered
                      ? 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                      : opt === correct
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                        : opt === quizPicked
                          ? 'border-rose-500 bg-rose-50 dark:bg-rose-500/15 text-rose-800 dark:text-rose-300'
                          : 'border-slate-200 dark:border-slate-800 text-slate-400'
                  }`}
                >
                  <span>{opt}</span>
                  {answered && opt === correct && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                </button>
              );
            })}
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setQuizPicked(null);
                setQuizIdx((i) => i + 1);
              }}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white cursor-pointer"
            >
              അടുത്ത ചോദ്യം →
            </button>
          </div>
        </div>
      )}

      {studioMode === 'ai' && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                AI ഭാഷാ ജനറേറ്റർ ({fromLang.nativeName} → {toLang.nativeName})
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                ഏത് വാചകവും സാഹചര്യവും നൽകൂ — AI കൃത്യമായ വിവർത്തനവും ഉച്ചാരണവും ഉദാഹരണങ്ങളും തയ്യാറാക്കി തരും.
              </p>
            </div>
          </div>

          <form onSubmit={(e) => void handleAiGenerate(e)} className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['phrases', '5 നിത്യജീവിത വാചകങ്ങൾ'],
                  ['translate', 'കൃത്യമായ വിവർത്തനം'],
                  ['conversation', 'സംഭാഷണം (Dialogue)'],
                  ['grammar', 'വ്യാകരണം & ഉദാഹരണം'],
                ] as const
              ).map(([mId, mLabel]) => (
                <button
                  key={mId}
                  type="button"
                  onClick={() => setAiMode(mId)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    aiMode === mId
                      ? 'bg-slate-900 text-white dark:bg-emerald-600'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {mLabel}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                required
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder={`ഉദാ: "ആശുപത്രിയിൽ ഡോക്ടറോട് സംസാരിക്കാൻ" അല്ലെങ്കിൽ "How to introduce myself politely"`}
                className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                disabled={aiLoading}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer disabled:opacity-60 shrink-0"
              >
                {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                {aiLoading ? 'തയ്യാറാക്കുന്നു...' : 'AI Generate ചെയ്യുക'}
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 text-xs">
              <span className="text-slate-500 py-1">ഉദാഹരണങ്ങൾ:</span>
              {[
                'റെയിൽവേ സ്റ്റേഷനിൽ ടിക്കറ്റ് എടുക്കാൻ',
                'Job Interview Self Introduction',
                'കടയിൽ വില ചോദിക്കാൻ',
                'Basic Science & Chemistry words',
              ].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => void handleAiGenerate(undefined, sample)}
                  className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950 text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  {sample}
                </button>
              ))}
            </div>
          </form>

          {aiError && (
            <div className="rounded-lg border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/30 px-4 py-3 text-xs text-rose-700 dark:text-rose-300">
              {aiError}
            </div>
          )}

          {aiResult && (
            <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
              <p className="text-sm text-emerald-700 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30 p-3 rounded-lg">
                {aiResult.summary}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {aiResult.items.map((item, idx) => {
                  const isSaved = savedAiIndices.includes(idx);
                  return (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {fromLang.nativeName} → {toLang.nativeName}
                        </div>
                        <div className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-1">
                          {item.sourceText}
                        </div>
                        <div className="text-lg font-bold text-slate-900 dark:text-white mt-1.5">
                          {item.targetText}
                        </div>
                        <div className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
                          ഉച്ചാരണം: {item.pronunciation}
                        </div>
                        {item.usageTip && (
                          <div className="text-xs text-slate-600 dark:text-slate-400 mt-1.5">
                            💡 {item.usageTip}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() => speakText(item.targetText, toLang.bcp47)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                        >
                          <Volume2 className="w-4 h-4" />
                          കേൾക്കുക ({toLang.code.toUpperCase()})
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            disabled={isSaved}
                            onClick={() => {
                              onAddCustomPhrase({
                                id: `ai-lang-${Date.now()}-${idx}`,
                                sourceLang: fromLangCode,
                                targetLang: toLangCode,
                                sourceText: item.sourceText,
                                targetText: item.targetText,
                                pronunciation: item.pronunciation,
                                category: 'AI Generated',
                                createdAt: Date.now(),
                              });
                              setSavedAiIndices((prev) => [...prev, idx]);
                            }}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                              isSaved
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                                : 'bg-slate-900 text-white dark:bg-emerald-600'
                            }`}
                          >
                            {isSaved ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                സേവ് ചെയ്തു
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                സേവ് ചെയ്യുക
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Pause,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { LiteratureAudience, LiteratureItem, LiteratureKind } from '../types';
import { compressImageFile } from '../services/firebaseClient';
import { CLUB_IMAGES } from '../assets/clubImages';
import { ResilientImage } from './ResilientImage';
import { FAMOUS_WRITERS, KidsCartoonArtwork, WriterPortrait } from './WriterPortraits';

interface LiteratureViewProps {
  items: LiteratureItem[];
  onAddItem: (item: LiteratureItem) => void;
  onDeleteItem: (id: string) => void;
  isAdmin: boolean;
}

const KIND_LABELS: Record<LiteratureKind, string> = {
  poem: 'കവിത',
  story: 'കഥ',
  cartoon: 'കാർട്ടൂൺ & ചിത്രകഥ',
  picture: 'മനോഹര ചിത്രം',
};

export function LiteratureView({ items, onAddItem, onDeleteItem, isAdmin }: LiteratureViewProps) {
  const [filterKind, setFilterKind] = useState<'all' | LiteratureKind | 'kids'>('all');
  const [selectedAuthorId, setSelectedAuthorId] = useState<string>('all');
  const [autoPlay, setAutoPlay] = useState(true);
  const [slideIndex, setSlideIndex] = useState(0);
  const [selectedReader, setSelectedReader] = useState<LiteratureItem | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Form states
  const [kind, setKind] = useState<LiteratureKind>('poem');
  const [audience, setAudience] = useState<LiteratureAudience>('famous');
  const [title, setTitle] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [authorId, setAuthorId] = useState('basheer');
  const [content, setContent] = useState('');
  const [moral, setMoral] = useState('');
  const [image, setImage] = useState('');

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const kindMatch =
        filterKind === 'all'
          ? true
          : filterKind === 'kids'
            ? item.audience === 'kids' || item.kind === 'cartoon'
            : item.kind === filterKind;
      const authorMatch =
        selectedAuthorId === 'all' || item.authorId === selectedAuthorId;
      return kindMatch && authorMatch;
    });
  }, [items, filterKind, selectedAuthorId]);

  const safeSlideIndex =
    filteredItems.length > 0 ? slideIndex % filteredItems.length : 0;
  const activeSlide = filteredItems[safeSlideIndex] || items[0];

  // Auto-rotate poems, stories, writer portraits & pictures ("മാറി മാറി വരണം")
  useEffect(() => {
    if (!autoPlay || filteredItems.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % filteredItems.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [autoPlay, filteredItems.length]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const dataUrl = await compressImageFile(f, 800, 0.78);
      setImage(dataUrl);
    } catch {
      // ignore invalid file
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    const pickedWriter = FAMOUS_WRITERS.find((w) => w.id === authorId);
    onAddItem({
      id: `local-lit-${Date.now()}`,
      kind,
      audience,
      title: title.trim(),
      authorName: authorName.trim() || pickedWriter?.name || 'ക്ലബ്ബ് എഴുത്തുകാരൻ',
      authorId,
      authorSubtitle: pickedWriter?.subtitle || 'സാഹിത്യം & സർഗ്ഗരചന',
      content: content.trim(),
      moralOrSummary: moral.trim() || undefined,
      image:
        image.trim() ||
        (kind === 'cartoon' || audience === 'kids'
          ? CLUB_IMAGES.kidsCartoon
          : CLUB_IMAGES.celebrationStage),
      isCustom: true,
      createdAt: Date.now(),
    });
    setTitle('');
    setAuthorName('');
    setContent('');
    setMoral('');
    setImage('');
    setAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            സാഹിത്യം, പ്രശസ്തരുടെ കവിത-കഥ &amp; കുട്ടികളുടെ കാർട്ടൂൺ
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            പ്രശസ്ത എഴുത്തുകാരുടെ ചിത്രങ്ങളും കവിതകളും കഥകളും കുട്ടികൾക്കുള്ള കാർട്ടൂൺ കഥകളും മനോഹര ചിത്രങ്ങളും മാറി മാറി കാണാം.
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            + കവിത / കഥ / ചിത്രം ചേർക്കുക
          </button>
        )}
      </div>

      {/* Auto-Rotating Dynamic Showcase ("മാറി മാറി വരണം") */}
      {activeSlide && (
        <section className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900 text-white">
          <ResilientImage
            src={activeSlide.image || CLUB_IMAGES.kidsCartoon}
            alt={activeSlide.title}
            className="w-full h-72 sm:h-80 object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/35 p-5 sm:p-7 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                <Sparkles className="w-4 h-4" />
                <span>
                  {autoPlay ? 'ഓട്ടോ ഷോകേസ് മാറി മാറി വരുന്നു' : 'താൽക്കാലികമായി നിർത്തി'} ·{' '}
                  {KIND_LABELS[activeSlide.kind]} ({safeSlideIndex + 1}/{filteredItems.length})
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setSlideIndex(
                      (prev) => (prev - 1 + filteredItems.length) % filteredItems.length
                    )
                  }
                  className="p-2 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                  aria-label="Previous"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setAutoPlay((p) => !p)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold text-white cursor-pointer"
                >
                  {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {autoPlay ? 'Pause' : 'Play'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSlideIndex((prev) => (prev + 1) % filteredItems.length)
                  }
                  className="p-2 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                  aria-label="Next"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex items-start gap-4 max-w-3xl">
                <WriterPortrait
                  authorId={activeSlide.authorId}
                  authorName={activeSlide.authorName}
                  size="lg"
                />
                <div>
                  <div className="text-xs font-semibold text-amber-300">
                    {activeSlide.authorName}
                    {activeSlide.authorSubtitle ? ` · ${activeSlide.authorSubtitle}` : ''}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
                    {activeSlide.title}
                  </h3>
                  <p className="text-sm text-slate-200 mt-1.5 line-clamp-3 whitespace-pre-line">
                    {activeSlide.content}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReader(activeSlide)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-slate-950 shrink-0 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                മുഴുവൻ വായിക്കുക
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Famous Writers & Poets Portrait Gallery (All Writers Featured with Portraits) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            പ്രശസ്ത എഴുത്തുകാരും കവികളും (ചിത്രങ്ങളും രചനകളും)
          </h3>
          {selectedAuthorId !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedAuthorId('all')}
              className="text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
            >
              എല്ലാവരെയും കാണുക
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {FAMOUS_WRITERS.map((writer) => {
            const active = selectedAuthorId === writer.id;
            return (
              <button
                key={writer.id}
                type="button"
                onClick={() =>
                  setSelectedAuthorId((cur) => (cur === writer.id ? 'all' : writer.id))
                }
                className={`rounded-xl border p-3 text-left transition-colors flex flex-col items-center text-center gap-2 cursor-pointer ${
                  active
                    ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-500/15'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-400'
                }`}
              >
                <WriterPortrait authorId={writer.id} authorName={writer.name} size="md" />
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                    {writer.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                    {writer.era}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['all', `എല്ലാം (${items.length})`],
            ['kids', 'കുട്ടികളുടെ കഥ & കാർട്ടൂൺ'],
            ['poem', 'കവിതകൾ'],
            ['story', 'കഥകൾ'],
            ['cartoon', 'കാർട്ടൂണുകൾ'],
            ['picture', 'മനോഹര ചിത്രങ്ങൾ'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setFilterKind(key);
              setSlideIndex(0);
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              filterKind === key
                ? 'bg-slate-900 text-white dark:bg-emerald-600'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredItems.map((item) => (
          <article
            key={item.id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between"
          >
            <div>
              {item.cartoonSceneId ? (
                <div className="p-3 pb-0">
                  <KidsCartoonArtwork sceneId={item.cartoonSceneId} />
                </div>
              ) : (
                <div className="aspect-16/9 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <ResilientImage
                    src={item.image || CLUB_IMAGES.celebrationStage}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-4 space-y-2.5">
                <div className="flex items-center gap-3">
                  <WriterPortrait
                    authorId={item.authorId}
                    authorName={item.authorName}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      {KIND_LABELS[item.kind]}
                      {item.audience === 'kids' ? ' · ബാലവേദി / കുട്ടികൾ' : ''}
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {item.authorName}
                    </div>
                  </div>
                </div>

                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-4 whitespace-pre-line">
                  {item.content}
                </p>
                {item.moralOrSummary && (
                  <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 rounded-lg p-2.5">
                    സന്ദേശം: {item.moralOrSummary}
                  </p>
                )}
              </div>
            </div>

            <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => setSelectedReader(item)}
                className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                വായിക്കൂ &amp; കാണൂ
              </button>
              {isAdmin && item.isCustom && (
                <button
                  type="button"
                  onClick={() => onDeleteItem(item.id)}
                  className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                  aria-label="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Full Reader Modal */}
      {selectedReader && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 overflow-y-auto"
          onClick={() => setSelectedReader(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <ResilientImage
              src={selectedReader.image || CLUB_IMAGES.kidsCartoon}
              alt={selectedReader.title}
              className="w-full max-h-64 object-cover"
            />
            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <WriterPortrait
                    authorId={selectedReader.authorId}
                    authorName={selectedReader.authorName}
                    size="md"
                  />
                  <div>
                    <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      {KIND_LABELS[selectedReader.kind]} · {selectedReader.authorName}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                      {selectedReader.title}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedReader(null)}
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {selectedReader.cartoonSceneId && (
                <KidsCartoonArtwork sceneId={selectedReader.cartoonSceneId} />
              )}

              <p className="text-base text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                {selectedReader.content}
              </p>

              {selectedReader.moralOrSummary && (
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-4 text-sm text-emerald-900 dark:text-emerald-200">
                  <strong>സന്ദേശം / ആശയം:</strong> {selectedReader.moralOrSummary}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Literature / Cartoon Modal */}
      {isAdmin && addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                പുതിയ കവിത / കഥ / കാർട്ടൂൺ / ചിത്രം ചേർക്കുക
              </h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    വിഭാഗം *
                  </label>
                  <select
                    value={kind}
                    onChange={(e) => setKind(e.target.value as LiteratureKind)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  >
                    <option value="poem">കവിത (Poem)</option>
                    <option value="story">കഥ (Story)</option>
                    <option value="cartoon">കുട്ടികളുടെ കാർട്ടൂൺ (Cartoon)</option>
                    <option value="picture">മനോഹര ചിത്രം (Picture)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    ആർക്കുവേണ്ടി?
                  </label>
                  <select
                    value={audience}
                    onChange={(e) => setAudience(e.target.value as LiteratureAudience)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  >
                    <option value="famous">പ്രശസ്ത രചനകൾ / എല്ലാവർക്കും</option>
                    <option value="kids">കുട്ടികൾക്കും ബാലവേദിക്കും</option>
                    <option value="all">പൊതു വിഭാഗം</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  ശീർഷകം *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="ഉദാ: പുഴയും നിലാവും"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    കവി / എഴുത്തുകാരന്റെ ചിത്രം തിരഞ്ഞെടുക്കുക
                  </label>
                  <select
                    value={authorId}
                    onChange={(e) => setAuthorId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  >
                    {FAMOUS_WRITERS.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    എഴുത്തുകാരന്റെ പേര് (ഇഷ്ടമുള്ളത്)
                  </label>
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="സ്വന്തം പേരോ പ്രശസ്തരുടെ പേരോ"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  കവിത / കഥ / വിവരണം *
                </label>
                <textarea
                  rows={4}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="വരികളോ കഥയോ ഇവിടെ എഴുതുക..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  ഗുണപാഠം / ആശയം
                </label>
                <input
                  type="text"
                  value={moral}
                  onChange={(e) => setMoral(e.target.value)}
                  placeholder="സന്ദേശം (ഓപ്ഷണൽ)"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer">
                  <Upload className="w-4 h-4" />
                  ചിത്രം അപ്‌ലോഡ് ചെയ്യുക
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
                {image && (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-semibold">
                    <ImageIcon className="w-3.5 h-3.5" /> ചിത്രം ചേർത്തു
                  </span>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm border border-slate-300 dark:border-slate-700 cursor-pointer"
                >
                  റദ്ദാക്കുക
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                >
                  പ്രസിദ്ധീകരിക്കുക
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

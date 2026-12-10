import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Edit3,
  ExternalLink,
  Pause,
  Play,
  Plus,
  Trash2,
  Trees,
  Upload,
  Video,
  X,
  Youtube,
} from 'lucide-react';
import type { NatureItem, NatureSubject } from '../types';
import { compressImageFile, extractYouTubeId } from '../services/firebaseClient';
import { ResilientImage } from './ResilientImage';
import { CLUB_IMAGES } from '../assets/clubImages';

interface NatureHubViewProps {
  subjects: NatureSubject[];
  items: NatureItem[];
  onAddSubject: (sub: NatureSubject) => void;
  onSaveItem: (item: NatureItem) => void;
  onDeleteItem: (id: string) => void;
  isAdmin: boolean;
}

export function NatureHubView({
  subjects,
  items,
  onAddSubject,
  onSaveItem,
  onDeleteItem,
  isAdmin,
}: NatureHubViewProps) {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(subjects[0]?.id || 'extinct_animals');
  const [autoPlay, setAutoPlay] = useState(true);
  const [rotIndex, setRotIndex] = useState(0);

  // Add Subject modal
  const [showAddSub, setShowAddSub] = useState(false);
  const [subName, setSubName] = useState('');
  const [subEng, setSubEng] = useState('');
  const [subDesc, setSubDesc] = useState('');

  // Add / Edit Item modal (full editability for existing & new items!)
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<NatureItem | null>(null);
  const [itSubjectId, setItSubjectId] = useState('extinct_animals');
  const [itName, setItName] = useState('');
  const [itSci, setItSci] = useState('');
  const [itStatus, setItStatus] = useState('');
  const [itHabitat, setItHabitat] = useState('');
  const [itDesc, setItDesc] = useState('');
  const [itFacts, setItFacts] = useState('');
  const [itPhoto, setItPhoto] = useState('');
  const [itVideoTitle, setItVideoTitle] = useState('');
  const [itVideoUrl, setItVideoUrl] = useState('');

  // Rotate across ALL items (including newly added subjects/items)
  useEffect(() => {
    if (!autoPlay || items.length <= 1) return;
    const t = setInterval(() => {
      setRotIndex((p) => (p + 1) % items.length);
    }, 4800);
    return () => clearInterval(t);
  }, [autoPlay, items.length]);

  const currentShowcase = items[rotIndex % Math.max(1, items.length)];
  const activeSubject = subjects.find((s) => s.id === selectedSubjectId) || subjects[0];
  const filteredItems = items.filter((it) => it.subjectId === activeSubject?.id);

  const openEditItem = (item?: NatureItem) => {
    setEditingItem(item || null);
    setItSubjectId(item?.subjectId || activeSubject?.id || 'extinct_animals');
    setItName(item?.name || '');
    setItSci(item?.scientificName || '');
    setItStatus(item?.statusLabel || 'പ്രകൃതി സംരക്ഷണം');
    setItHabitat(item?.eraOrHabitat || '');
    setItDesc(item?.description || '');
    setItFacts(item?.facts?.join('\n') || '');
    setItPhoto(item?.photos[0] || '');
    setItVideoTitle(item?.videos[0]?.title || '');
    setItVideoUrl(item?.videos[0]?.url || '');
    setItemModalOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const dataUrl = await compressImageFile(f, 920, 0.78);
      setItPhoto(dataUrl);
    } catch {
      // ignore
    }
  };

  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName.trim()) return;
    const id = `local-natsub-${Date.now()}`;
    onAddSubject({
      id,
      name: subName.trim(),
      englishName: subEng.trim() || subName.trim(),
      description: subDesc.trim(),
      coverImage: CLUB_IMAGES.natureForest,
      isCustom: true,
    });
    setSelectedSubjectId(id);
    setSubName('');
    setSubEng('');
    setSubDesc('');
    setShowAddSub(false);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itName.trim()) return;
    const payload: NatureItem = {
      id: editingItem?.id || `local-nat-${Date.now()}`,
      subjectId: itSubjectId,
      name: itName.trim(),
      scientificName: itSci.trim() || undefined,
      statusLabel: itStatus.trim() || 'പ്രകൃതി വിവരം',
      eraOrHabitat: itHabitat.trim() || 'കേരളം / ലോകം',
      description: itDesc.trim(),
      facts: itFacts
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean),
      photos: [itPhoto.trim() || CLUB_IMAGES.natureForest],
      videos: itVideoUrl.trim()
        ? [{ title: itVideoTitle.trim() || itName.trim(), url: itVideoUrl.trim() }]
        : [],
      updatedAt: Date.now(),
    };
    onSaveItem(payload);
    setItemModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            പ്രകൃതി — വംശനാശം സംഭവിച്ച ജീവികൾ, വന്യജീവികൾ & മരങ്ങൾ
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            നിലവിലുള്ള എല്ലാ വിവരങ്ങളും പുതിയ വിഷയങ്ങളും എപ്പോൾ വേണമെങ്കിലും തിരുത്താനും അപ്‌ഡേറ്റ് ചെയ്യാനും സാധിക്കും; എല്ലാം സ്വയമേവ മാറി മാറി വരുന്നു.
          </p>
        </div>
        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowAddSub(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Trees className="w-4 h-4" />
              പുതിയ പ്രകൃതി വിഷയം
            </button>
            <button
              type="button"
              onClick={() => openEditItem()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              പുതിയ ജീവി / മരം ചേർക്കുക
            </button>
          </div>
        )}
      </div>

      {/* Auto-Rotating Dynamic Nature Showcase */}
      {currentShowcase && (
        <div className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-white">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-5 relative min-h-[220px]">
              <ResilientImage
                src={currentShowcase.photos[0] || CLUB_IMAGES.natureForest}
                alt={currentShowcase.name}
                className="w-full h-full object-cover max-h-[300px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 text-xs text-emerald-300 font-semibold">
                {currentShowcase.statusLabel} · {currentShowcase.eraOrHabitat}
              </div>
            </div>
            <div className="lg:col-span-7 p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>
                    പ്രകൃതി ഓട്ടോ-അപ്‌ഡേറ്റ് · {(rotIndex % items.length) + 1} / {items.length}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setRotIndex((p) => (p - 1 + items.length) % items.length)}
                      className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setAutoPlay((p) => !p)}
                      className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 cursor-pointer"
                    >
                      {autoPlay ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRotIndex((p) => (p + 1) % items.length)}
                      className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white mt-2">
                  {currentShowcase.name}
                  {currentShowcase.scientificName && (
                    <span className="text-sm font-normal italic text-slate-400 ml-2">
                      ({currentShowcase.scientificName})
                    </span>
                  )}
                </h3>
                <p className="text-sm text-slate-300 mt-2">{currentShowcase.description}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                {isAdmin ? (
                  <button
                    type="button"
                    onClick={() => openEditItem(currentShowcase)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:underline cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    ഈ വിവരം തിരുത്തുക / അപ്‌ഡേറ്റ് ചെയ്യുക
                  </button>
                ) : (
                  <span />
                )}
                {currentShowcase.videos[0] && (
                  <a
                    href={currentShowcase.videos[0].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 hover:underline"
                  >
                    <Video className="w-3.5 h-3.5" />
                    വീഡിയോ കാണുക
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subject Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {subjects.map((sub) => {
          const count = items.filter((i) => i.subjectId === sub.id).length;
          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => setSelectedSubjectId(sub.id)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeSubject?.id === sub.id
                  ? 'bg-slate-900 text-white dark:bg-emerald-600'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {sub.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Malayalam & English Nature YouTube Videos */}
      {activeSubject && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-500/25 bg-rose-50/50 dark:bg-rose-950/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
            <Youtube className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>{activeSubject.name} — മലയാളം & English ഡോക്യുമെന്ററി വീഡിയോകൾ:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`Nissaaram JR Studio Malayalam ${activeSubject.englishName} nature`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white"
            >
              <Play className="w-3 h-3" />
              മലയാളം വീഡിയോകൾ (ML)
            </a>
            <a
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`BBC Earth National Geographic PBS Eons ${activeSubject.englishName} documentary`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white"
            >
              <ExternalLink className="w-3 h-3" />
              English Videos (BBC Earth / NatGeo)
            </a>
          </div>
        </div>
      )}

      {/* Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500">
          ഈ വിഭാഗത്തിൽ വിവരങ്ങൾ ചേർത്തിട്ടില്ല. '+ പുതിയ ജീവി / മരം ചേർക്കുക' വഴി ചേർക്കാം.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((it) => {
            const ytId = it.videos[0] ? extractYouTubeId(it.videos[0].url) : '';
            return (
              <article
                key={it.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col"
              >
                <div className="relative h-44">
                  <ResilientImage
                    src={it.photos[0] || CLUB_IMAGES.natureForest}
                    alt={it.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <div className="text-[11px] text-emerald-300 font-medium">{it.statusLabel}</div>
                    <h4 className="text-base font-bold leading-snug">{it.name}</h4>
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {it.eraOrHabitat}
                      {it.scientificName ? ` · ${it.scientificName}` : ''}
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{it.description}</p>
                    {it.facts.length > 0 && (
                      <ul className="mt-2.5 space-y-1 text-xs text-slate-500 dark:text-slate-400 list-disc list-inside">
                        {it.facts.map((f, idx) => (
                          <li key={idx}>{f}</li>
                        ))}
                      </ul>
                    )}
                    {ytId && (
                      <div className="mt-3 rounded-lg overflow-hidden aspect-video bg-black">
                        <iframe
                          title={it.videos[0].title}
                          src={`https://www.youtube.com/embed/${ytId}`}
                          className="w-full h-full border-0"
                          allowFullScreen
                        />
                      </div>
                    )}
                  </div>
                  {isAdmin && (
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => openEditItem(it)}
                        className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold hover:underline cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        തിരുത്തുക / അപ്‌ഡേറ്റ്
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteItem(it.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        aria-label="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal: Add Nature Subject */}
      {isAdmin && showAddSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">പുതിയ പ്രകൃതി വിഷയം</h3>
              <button
                type="button"
                onClick={() => setShowAddSub(false)}
                className="p-1.5 rounded-lg text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveSubject} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={subName}
                onChange={(e) => setSubName(e.target.value)}
                placeholder="വിഷയത്തിന്റെ പേര് (ഉദാ: ഔഷധ സസ്യങ്ങൾ / ജലസ്രോതസ്സുകൾ) *"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={subEng}
                onChange={(e) => setSubEng(e.target.value)}
                placeholder="English Title"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                value={subDesc}
                onChange={(e) => setSubDesc(e.target.value)}
                placeholder="വിവരണം"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddSub(false)}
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

      {/* Modal: Add or Edit Nature Item */}
      {isAdmin && itemModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingItem ? 'പ്രകൃതി വിവരം എഡിറ്റ് / അപ്‌ഡേറ്റ് ചെയ്യുക' : 'പുതിയ പ്രകൃതി വിവരം ചേർക്കുക'}
              </h3>
              <button
                type="button"
                onClick={() => setItemModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveItem} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">വിഷയം</label>
                <select
                  value={itSubjectId}
                  onChange={(e) => setItSubjectId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={itName}
                  onChange={(e) => setItName(e.target.value)}
                  placeholder="പേര് (ഉദാ: ഡോഡോ / വേപ്പ്) *"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={itSci}
                  onChange={(e) => setItSci(e.target.value)}
                  placeholder="ശാസ്ത്രീയ നാമം (ഓപ്ഷണൽ)"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={itStatus}
                  onChange={(e) => setItStatus(e.target.value)}
                  placeholder="വിഭാഗം / സ്ഥിതി (ഉദാ: വംശനാശം / സംരക്ഷിതം)"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={itHabitat}
                  onChange={(e) => setItHabitat(e.target.value)}
                  placeholder="ആവാസവ്യവസ്ഥ / കാലഘട്ടം"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <textarea
                rows={3}
                required
                value={itDesc}
                onChange={(e) => setItDesc(e.target.value)}
                placeholder="വിവരണം *"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                value={itFacts}
                onChange={(e) => setItFacts(e.target.value)}
                placeholder="പ്രധാന വസ്തുതകൾ (ഓരോന്നും പുതിയ വരിയിൽ)"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  ഫോട്ടോ മാറ്റുക / ചേർക്കുക
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
                <input
                  type="url"
                  value={itPhoto.startsWith('data:') ? '' : itPhoto}
                  onChange={(e) => setItPhoto(e.target.value)}
                  placeholder="അല്ലെങ്കിൽ ഫോട്ടോ URL"
                  className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={itVideoTitle}
                  onChange={(e) => setItVideoTitle(e.target.value)}
                  placeholder="വീഡിയോ തലക്കെട്ട്"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
                <input
                  type="url"
                  value={itVideoUrl}
                  onChange={(e) => setItVideoUrl(e.target.value)}
                  placeholder="YouTube Video Link"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setItemModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm border border-slate-300 dark:border-slate-700 cursor-pointer"
                >
                  റദ്ദാക്കുക
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 text-white cursor-pointer"
                >
                  സേവ് / അപ്‌ഡേറ്റ് ചെയ്യുക
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

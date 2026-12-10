import { useState } from 'react';
import { Heart, MapPin, Plus, Trash2, Upload, X } from 'lucide-react';
import type { SocialCommitmentItem } from '../types';
import { compressImageFile } from '../services/firebaseClient';
import { ResilientImage } from './ResilientImage';
import { CLUB_IMAGES } from '../assets/clubImages';

const CATEGORIES = [
  'എല്ലാം',
  'പരിസ്ഥിതി & വൃക്ഷത്തൈ നടീൽ',
  'രക്തദാനം & ആരോഗ്യം',
  'ശുചിത്വ യജ്ഞം',
  'സാമൂഹിക ഐക്യം & സംസ്കാരം',
  'പ്രകൃതി സംരക്ഷണം',
  'ലഹരി വിരുദ്ധ ക്യാമ്പയിൻ',
  'വിദ്യാഭ്യാസം & സാക്ഷരത',
  'ദുരിതാശ്വാസം',
];

interface SocialCommitmentViewProps {
  items: SocialCommitmentItem[];
  isAdmin: boolean;
  onAdd: (item: SocialCommitmentItem) => void;
  onLike: (id: string) => void;
  onDelete: (id: string) => void;
}

export function SocialCommitmentView({
  items,
  isAdmin,
  onAdd,
  onLike,
  onDelete,
}: SocialCommitmentViewProps) {
  const [selectedCat, setSelectedCat] = useState('എല്ലാം');
  const [showAdd, setShowAdd] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<SocialCommitmentItem | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[1]);
  const [caption, setCaption] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [place, setPlace] = useState('പന്നിവിഴ, അടൂർ');
  const [contributor, setContributor] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const filtered = items.filter((item) => selectedCat === 'എല്ലാം' || item.category === selectedCat);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    try {
      const compressed = await compressImageFile(file, 960, 0.78);
      setImageUrl(compressed);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'ചിത്രം ലോഡ് ചെയ്യാനായില്ല');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const finalImg = imageUrl.trim() || CLUB_IMAGES.socialCommitment;
    onAdd({
      id: `local-sc-${Date.now()}`,
      title: title.trim(),
      category,
      caption: caption.trim(),
      date,
      place: place.trim(),
      contributor: contributor.trim() || 'ജനഹൃദയ പ്രവർത്തകർ',
      image: finalImg,
      likes: 1,
      createdAt: Date.now(),
    });
    setTitle('');
    setCaption('');
    setContributor('');
    setImageUrl('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            സാമൂഹിക പ്രതിബദ്ധത ചിത്രങ്ങൾ & ഫോട്ടോകൾ
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            രക്തദാനം, വൃക്ഷത്തൈ നടീൽ, ശുചിത്വ യജ്ഞം, ദുരിതാശ്വാസം, സാമൂഹിക ബോധവൽക്കരണ ചിത്രങ്ങളും പോസ്റ്ററുകളും.
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            ചിത്രം / ഫോട്ടോ ചേർക്കുക
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCat(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              selectedCat === cat
                ? 'bg-slate-900 text-white dark:bg-emerald-600 dark:text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500">
          ഈ വിഭാഗത്തിൽ ചിത്രങ്ങളൊന്നും ചേർത്തിട്ടില്ല. മുകളിലെ ബട്ടൺ വഴി പുതിയ ചിത്രം ചേർക്കാം.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col"
            >
              <button
                type="button"
                onClick={() => setLightboxItem(item)}
                className="relative aspect-16/10 w-full overflow-hidden text-left cursor-pointer group"
              >
                <ResilientImage
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <div className="text-[11px] text-emerald-300 font-medium">
                    {item.category} · {item.date}
                  </div>
                  <h3 className="text-base font-bold leading-snug line-clamp-2 mt-0.5">{item.title}</h3>
                </div>
              </button>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">{item.caption}</p>
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5 min-w-0 truncate">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{item.place || item.contributor}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onLike(item.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 font-medium cursor-pointer"
                    >
                      <Heart className="w-3.5 h-3.5" />
                      <span className="tabular-nums">{item.likes || 0}</span>
                    </button>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => onDelete(item.id)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                        aria-label="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {isAdmin && showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                സാമൂഹിക പ്രതിബദ്ധത ചിത്രം ചേർക്കുക
              </h3>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  വിഷയം / തലക്കെട്ട് *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="ഉദാ: ഹരിത പന്നിവിഴ വൃക്ഷത്തൈ നടീൽ"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    വിഭാഗം
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                  >
                    {CATEGORIES.filter((c) => c !== 'എല്ലാം').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    തീയതി
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    സ്ഥലം
                  </label>
                  <input
                    type="text"
                    value={place}
                    onChange={(e) => setPlace(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    നേതൃത്വം / സംഘാടകർ
                  </label>
                  <input
                    type="text"
                    value={contributor}
                    onChange={(e) => setContributor(e.target.value)}
                    placeholder="വനിതാ വേദി / യുവജന വേദി"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  സാമൂഹിക സന്ദേശം / വിവരണം *
                </label>
                <textarea
                  rows={3}
                  required
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുക അല്ലെങ്കിൽ URL നൽകുക
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0">
                    <Upload className="w-4 h-4" />
                    ഫയൽ തിരഞ്ഞെടുക്കുക
                    <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                  </label>
                  <input
                    type="url"
                    value={imageUrl.startsWith('data:') ? '' : imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://... (ഫയൽ ഇല്ലെങ്കിൽ)"
                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                {imageUrl && (
                  <div className="mt-2 h-28 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800">
                    <ResilientImage src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
                {errorMsg && <p className="text-xs text-rose-500 mt-1">{errorMsg}</p>}
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  റദ്ദാക്കുക
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                >
                  സേവ് ചെയ്യുക
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="w-full max-w-3xl rounded-xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative max-h-[65vh] bg-slate-950">
              <ResilientImage
                src={lightboxItem.image}
                alt={lightboxItem.title}
                className="w-full max-h-[65vh] object-contain mx-auto"
              />
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">
              <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                {lightboxItem.category} · {lightboxItem.date} · {lightboxItem.place}
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">{lightboxItem.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{lightboxItem.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

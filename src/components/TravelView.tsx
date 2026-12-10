import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  MapPin,
  Pause,
  Play,
  Plus,
  Trash2,
  Upload,
  Video,
  X,
  Youtube,
} from 'lucide-react';
import type { TravelDestination } from '../types';
import { compressImageFile, extractYouTubeId } from '../services/firebaseClient';
import { TRAVEL_YOUTUBE_CHANNELS } from '../data/seedData';
import { CLUB_IMAGES } from '../assets/clubImages';
import { ResilientImage } from './ResilientImage';

interface TravelViewProps {
  places: TravelDestination[];
  onAddPlace: (place: TravelDestination) => void;
  onAddVideoToPlace?: (
    placeId: string,
    video: { title: string; url: string; language?: 'ml' | 'en' }
  ) => void;
  onDeletePlace: (id: string) => void;
  isAdmin: boolean;
}

export function TravelView({
  places,
  onAddPlace,
  onAddVideoToPlace,
  onDeletePlace,
  isAdmin,
}: TravelViewProps) {
  const [regionFilter, setRegionFilter] = useState<'All' | 'Kerala' | 'India' | 'World'>('All');
  const [videoLangFilter, setVideoLangFilter] = useState<'all' | 'ml' | 'en'>('all');
  const [autoPlay, setAutoPlay] = useState(true);
  const [heroIdx, setHeroIdx] = useState(0);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Add video inside modal
  const [newVidTitle, setNewVidTitle] = useState('');
  const [newVidUrl, setNewVidUrl] = useState('');
  const [newVidLang, setNewVidLang] = useState<'ml' | 'en'>('ml');

  // Form states
  const [name, setName] = useState('');
  const [region, setRegion] = useState<'Kerala' | 'India' | 'World'>('Kerala');
  const [location, setLocation] = useState('');
  const [bestSeason, setBestSeason] = useState('സെപ്റ്റംബർ — മാർച്ച്');
  const [highlightsInput, setHighlightsInput] = useState('');
  const [description, setDescription] = useState('');
  const [tips, setTips] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoLang, setVideoLang] = useState<'ml' | 'en'>('ml');
  const [image, setImage] = useState('');

  const filteredPlaces = useMemo(() => {
    if (regionFilter === 'All') return places;
    return places.filter((p) => p.region === regionFilter);
  }, [places, regionFilter]);

  const filteredChannels = useMemo(() => {
    if (videoLangFilter === 'all') return TRAVEL_YOUTUBE_CHANNELS;
    return TRAVEL_YOUTUBE_CHANNELS.filter((c) => c.language === videoLangFilter);
  }, [videoLangFilter]);

  const selectedPlace = useMemo(
    () => (selectedPlaceId ? places.find((p) => p.id === selectedPlaceId) || null : null),
    [places, selectedPlaceId]
  );

  const safeIdx = filteredPlaces.length > 0 ? heroIdx % filteredPlaces.length : 0;
  const featured = filteredPlaces[safeIdx] || places[0];

  useEffect(() => {
    if (!autoPlay || filteredPlaces.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % filteredPlaces.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [autoPlay, filteredPlaces.length]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const dataUrl = await compressImageFile(f, 900, 0.8);
      setImage(dataUrl);
    } catch {
      // ignore invalid
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !location.trim()) return;
    const highlights = highlightsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onAddPlace({
      id: `local-trv-${Date.now()}`,
      name: name.trim(),
      region,
      location: location.trim(),
      bestSeason: bestSeason.trim() || 'വർഷം മുഴുവൻ',
      highlights: highlights.length ? highlights : [location.trim()],
      description: description.trim() || `${name.trim()} — പ്രശസ്ത വിനോദസഞ്ചാര കേന്ദ്രം.`,
      image:
        image.trim() ||
        (region === 'Kerala' ? CLUB_IMAGES.travelMunnar : CLUB_IMAGES.travelHimalayas),
      tips: tips.trim() || undefined,
      videos: videoUrl.trim()
        ? [
            {
              title: videoTitle.trim() || `${name.trim()} Travel Video`,
              url: videoUrl.trim(),
              language: videoLang,
            },
          ]
        : [
            {
              title: `Safari TV സഞ്ചാരം — ${name.trim()}`,
              url: `https://www.youtube.com/results?search_query=${encodeURIComponent(
                `Safari TV Sancharam ${name.trim()} Malayalam`
              )}`,
              language: 'ml',
            },
          ],
      createdAt: Date.now(),
    });
    setName('');
    setLocation('');
    setHighlightsInput('');
    setDescription('');
    setTips('');
    setVideoTitle('');
    setVideoUrl('');
    setImage('');
    setAddModalOpen(false);
  };

  const handleAddVideoInModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlace || !newVidUrl.trim() || !onAddVideoToPlace) return;
    onAddVideoToPlace(selectedPlace.id, {
      title: newVidTitle.trim() || `${selectedPlace.name} YouTube Video`,
      url: newVidUrl.trim(),
      language: newVidLang,
    });
    setNewVidTitle('');
    setNewVidUrl('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            ട്രാവലിങ് &amp; പ്രശസ്ത സ്ഥലങ്ങൾ (Travel Guide)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            കേരളം, ഇന്ത്യ, ലോകം എന്നിവിടങ്ങളിലെ പ്രശസ്ത വിനോദസഞ്ചാര കേന്ദ്രങ്ങളുടെ ചിത്രങ്ങളും സഫാരി TV സഞ്ചാരം ഉൾപ്പെടെയുള്ള യാത്രാ YouTube വീഡിയോകളും.
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            + പുതിയ യാത്രാ സ്ഥലം ചേർക്കുക
          </button>
        )}
      </div>

      {/* Auto-Rotating Featured Travel Showcase */}
      {featured && (
        <section className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900 text-white">
          <ResilientImage
            src={featured.image}
            alt={featured.name}
            className="w-full h-72 sm:h-80 object-cover opacity-65"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent p-5 sm:p-7 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                <Compass className="w-4 h-4" />
                {featured.region} · {featured.location} ({safeIdx + 1}/{filteredPlaces.length})
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setHeroIdx(
                      (prev) => (prev - 1 + filteredPlaces.length) % filteredPlaces.length
                    )
                  }
                  className="p-2 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer"
                  aria-label="Previous destination"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setAutoPlay((p) => !p)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold cursor-pointer"
                >
                  {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {autoPlay ? 'Pause' : 'Play'}
                </button>
                <button
                  type="button"
                  onClick={() => setHeroIdx((prev) => (prev + 1) % filteredPlaces.length)}
                  className="p-2 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer"
                  aria-label="Next destination"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <h3 className="text-xl sm:text-3xl font-bold text-white">{featured.name}</h3>
                <p className="text-sm text-slate-200 mt-1.5 line-clamp-2">{featured.description}</p>
                <div className="text-xs text-amber-300 mt-2">
                  അനുയോജ്യമായ സമയം: {featured.bestSeason}
                </div>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                {featured.videos?.[0] && (
                  <a
                    href={featured.videos[0].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white"
                  >
                    <Youtube className="w-4 h-4" />
                    യാത്രാ വീഡിയോ കാണുക
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedPlaceId(featured.id)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-slate-950 cursor-pointer"
                >
                  യാത്രാ വിവരങ്ങൾ കാണുക
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Safari TV Sancharam & Travel YouTube Channels Hub */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Youtube className="w-5 h-5 text-rose-600 dark:text-rose-400" />
              സഫാരി TV സഞ്ചാരം &amp; യാത്രാ YouTube ചാനലുകൾ
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              സന്തോഷ് ജോർജ്ജ് കുളങ്ങരയുടെ സഞ്ചാരം, കേരള ടൂറിസം, ലോക യാത്രാ ഡോക്യുമെന്ററികൾ നേരിട്ട് കാണാം.
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {(
              [
                ['all', 'എല്ലാം'],
                ['ml', 'മലയാളം'],
                ['en', 'English'],
              ] as const
            ).map(([code, label]) => (
              <button
                key={code}
                type="button"
                onClick={() => setVideoLangFilter(code)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  videoLangFilter === code
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredChannels.map((ch) => (
            <div
              key={ch.name}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {ch.name}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      ch.language === 'ml'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300'
                    }`}
                  >
                    {ch.language === 'ml' ? 'മലയാളം' : 'English'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">{ch.handle}</div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 line-clamp-2">
                  {ch.focus}
                </p>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <a
                  href={ch.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white"
                >
                  <Youtube className="w-3.5 h-3.5" />
                  ചാനൽ തുറക്കുക
                </a>
                <a
                  href={ch.searchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  എപ്പിസോഡുകൾ
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Region Filters */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['All', `എല്ലാ സ്ഥലങ്ങളും (${places.length})`],
            ['Kerala', 'കേരളം (Kerala)'],
            ['India', 'ഇന്ത്യ (India)'],
            ['World', 'ലോകം (World)'],
          ] as const
        ).map(([reg, label]) => (
          <button
            key={reg}
            type="button"
            onClick={() => {
              setRegionFilter(reg);
              setHeroIdx(0);
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              regionFilter === reg
                ? 'bg-slate-900 text-white dark:bg-emerald-600'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Places Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredPlaces.map((place) => {
          const visibleVideos = (place.videos || []).filter((v) =>
            videoLangFilter === 'all' ? true : (v.language || 'ml') === videoLangFilter
          );
          return (
            <article
              key={place.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-16/10 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <ResilientImage
                    src={place.image}
                    alt={place.name}
                    className="w-full h-full object-cover hover:scale-103 transition-transform"
                  />
                </div>
                <div className="p-4 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {place.region} · {place.location}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {place.name}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                    {place.description}
                  </p>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    ആകർഷണങ്ങൾ: {place.highlights.slice(0, 3).join(' · ')}
                  </div>

                  {visibleVideos.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                      <div className="text-[11px] font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                        <Youtube className="w-3.5 h-3.5" />
                        YouTube യാത്രാ വീഡിയോകൾ
                      </div>
                      <div className="flex flex-col gap-1.5">
                        {visibleVideos.map((vid, idx) => (
                          <a
                            key={`${place.id}-vid-${idx}`}
                            href={vid.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30 hover:bg-rose-100 dark:hover:bg-rose-500/25"
                          >
                            <span className="inline-flex items-center gap-1.5 truncate">
                              <Video className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">{vid.title}</span>
                            </span>
                            <span className="text-[10px] uppercase shrink-0">
                              {vid.language === 'en' ? 'EN' : 'ML'}
                            </span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedPlaceId(place.id)}
                  className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  വിശദമായ വിവരങ്ങൾ &amp; വീഡിയോ
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => onDeletePlace(place.id)}
                    className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Destination Reader Modal */}
      {selectedPlace && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 overflow-y-auto"
          onClick={() => setSelectedPlaceId(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <ResilientImage
              src={selectedPlace.image}
              alt={selectedPlace.name}
              className="w-full max-h-72 object-cover"
            />
            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {selectedPlace.region} · {selectedPlace.location}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                    {selectedPlace.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPlaceId(null)}
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
                <Calendar className="w-4 h-4" />
                യാത്രയ്ക്ക് അനുയോജ്യമായ സമയം: {selectedPlace.bestSeason}
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {selectedPlace.description}
              </p>

              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs font-bold text-slate-900 dark:text-white mb-2">
                  പ്രധാന ആകർഷണങ്ങൾ
                </div>
                <ul className="list-disc pl-5 text-sm text-slate-600 dark:text-slate-300 space-y-1">
                  {selectedPlace.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>

              {/* Destination YouTube Videos & Embedded Player */}
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Youtube className="w-4 h-4 text-rose-600" />
                  യാത്രാ YouTube വീഡിയോകൾ (സഫാരി TV സഞ്ചാരം &amp; ഗൈഡ്)
                </div>

                {(selectedPlace.videos || []).map((vid, idx) => {
                  const ytId = extractYouTubeId(vid.url);
                  return (
                    <div key={`${selectedPlace.id}-mvid-${idx}`} className="space-y-2">
                      {ytId ? (
                        <div className="aspect-video w-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-black">
                          <iframe
                            src={`https://www.youtube.com/embed/${ytId}`}
                            title={vid.title}
                            className="w-full h-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                      ) : null}
                      <a
                        href={vid.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Youtube className="w-4 h-4 shrink-0" />
                          {vid.title}
                        </span>
                        <span className="inline-flex items-center gap-1 shrink-0">
                          {vid.language === 'en' ? 'EN' : 'ML'}
                          <ExternalLink className="w-3.5 h-3.5" />
                        </span>
                      </a>
                    </div>
                  );
                })}

                {isAdmin && onAddVideoToPlace && (
                  <form
                    onSubmit={handleAddVideoInModal}
                    className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-2"
                  >
                    <input
                      type="text"
                      value={newVidTitle}
                      onChange={(e) => setNewVidTitle(e.target.value)}
                      placeholder="വീഡിയോയുടെ പേര്"
                      className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs"
                    />
                    <input
                      type="url"
                      required
                      value={newVidUrl}
                      onChange={(e) => setNewVidUrl(e.target.value)}
                      placeholder="YouTube URL നൽകുക"
                      className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs"
                    />
                    <select
                      value={newVidLang}
                      onChange={(e) => setNewVidLang(e.target.value as 'ml' | 'en')}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                    >
                      <option value="ml">ML</option>
                      <option value="en">EN</option>
                    </select>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer shrink-0"
                    >
                      + വീഡിയോ ചേർക്കുക
                    </button>
                  </form>
                )}
              </div>

              {selectedPlace.tips && (
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-3.5 text-xs text-emerald-900 dark:text-emerald-200">
                  <strong>യാത്രാ ടിപ്പ്:</strong> {selectedPlace.tips}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Destination Modal */}
      {isAdmin && addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                പുതിയ യാത്രാ സ്ഥലം ചേർക്കുക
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
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  സ്ഥലത്തിന്റെ പേര് *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="ഉദാ: വയനാട് ചെമ്പ്ര പീക്ക് & എടക്കൽ ഗുഹ"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    മേഖല *
                  </label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value as 'Kerala' | 'India' | 'World')}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  >
                    <option value="Kerala">കേരളം (Kerala)</option>
                    <option value="India">ഇന്ത്യ (India)</option>
                    <option value="World">ലോകം (World)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    ജില്ല / സംസ്ഥാനം / രാജ്യം *
                  </label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="ഉദാ: വയനാട്, കേരളം"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  അനുയോജ്യമായ സമയം (Best Season)
                </label>
                <input
                  type="text"
                  value={bestSeason}
                  onChange={(e) => setBestSeason(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  പ്രധാന ആകർഷണങ്ങൾ (കോമ ഇട്ട് നൽകുക)
                </label>
                <input
                  type="text"
                  value={highlightsInput}
                  onChange={(e) => setHighlightsInput(e.target.value)}
                  placeholder="ഉദാ: ബാണാസുര സാഗർ, പൂക്കോട് തടാകം, സൂചിപ്പാറ"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  വിവരണം
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  യാത്രാ ടിപ്പ്
                </label>
                <input
                  type="text"
                  value={tips}
                  onChange={(e) => setTips(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    YouTube വീഡിയോ പേര്
                  </label>
                  <input
                    type="text"
                    value={videoTitle}
                    onChange={(e) => setVideoTitle(e.target.value)}
                    placeholder="Safari TV സഞ്ചാരം..."
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    YouTube ലിങ്ക് (Optional)
                  </label>
                  <input
                    type="url"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://youtube.com/..."
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    വീഡിയോ ഭാഷ
                  </label>
                  <select
                    value={videoLang}
                    onChange={(e) => setVideoLang(e.target.value as 'ml' | 'en')}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                  >
                    <option value="ml">മലയാളം (ML)</option>
                    <option value="en">English (EN)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer">
                  <Upload className="w-4 h-4" />
                  ഫോട്ടോ അപ്‌ലോഡ്
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
                {image && <span className="text-xs text-emerald-600 font-semibold">ചിത്രം ചേർത്തു</span>}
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
                  ചേർക്കുക
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

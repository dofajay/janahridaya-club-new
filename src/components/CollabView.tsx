import { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Handshake,
  MapPin,
  Phone,
  Plus,
  Share2,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import type { CollaborationItem } from '../types';
import { compressImageFile } from '../services/firebaseClient';
import { CLUB_IMAGES } from '../assets/clubImages';
import { ResilientImage } from './ResilientImage';

interface CollabViewProps {
  collaborations: CollaborationItem[];
  onAddCollaboration: (item: CollaborationItem) => void;
  onUpdateStatus: (id: string, status: string) => void;
  onDeleteCollaboration: (id: string) => void;
  isAdmin: boolean;
}

const CATEGORIES = [
  'സാമൂഹിക ബോധവൽക്കരണം & കായികം',
  'ആരോഗ്യം & ജീവകാരുണ്യം',
  'കലാ-സാംസ്കാരിക സംഗമം',
  'പരിസ്ഥിതി & ശുചിത്വ യജ്ഞം',
  'രക്തദാന ക്യാമ്പ്',
  'വിദ്യാഭ്യാസം & ക്വിസ്',
];

export function CollabView({
  collaborations,
  onAddCollaboration,
  onUpdateStatus,
  onDeleteCollaboration,
  isAdmin,
}: CollabViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'Planned' | 'Active / Ongoing' | 'Completed'>('all');
  const [modalOpen, setModalOpen] = useState(false);

  // Form states
  const [projectTitle, setProjectTitle] = useState('');
  const [partnerClubName, setPartnerClubName] = useState('');
  const [otherClubsInput, setOtherClubsInput] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [place, setPlace] = useState('പന്നിവിഴ, അടൂർ');
  const [coordinator, setCoordinator] = useState('');
  const [phone, setPhone] = useState('');
  const [budget, setBudget] = useState('');
  const [details, setDetails] = useState('');
  const [image, setImage] = useState('');
  const [copiedId, setCopiedId] = useState('');

  const filtered = collaborations.filter(
    (c) => statusFilter === 'all' || c.status === statusFilter
  );

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const dataUrl = await compressImageFile(f, 800, 0.78);
      setImage(dataUrl);
    } catch {
      // ignore
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectTitle.trim() || !partnerClubName.trim()) return;
    const extraClubs = otherClubsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const participatingClubs = Array.from(
      new Set(['ജനഹൃദയ സൗഹൃദ കൂട്ടായ്മ', partnerClubName.trim(), ...extraClubs])
    );

    onAddCollaboration({
      id: `local-col-${Date.now()}`,
      partnerClubName: partnerClubName.trim(),
      participatingClubs,
      projectTitle: projectTitle.trim(),
      category,
      status: 'Planned',
      place: place.trim(),
      date,
      coordinator: coordinator.trim() || 'സംയുക്ത സമിതി',
      phone: phone.trim() || undefined,
      budget: budget ? Number(budget) : undefined,
      details: details.trim() || `${participatingClubs.join(', ')} സംയുക്തമായി സംഘടിപ്പിക്കുന്ന പരിപാടി.`,
      image: image || CLUB_IMAGES.socialCommitment,
      createdAt: Date.now(),
    });
    setProjectTitle('');
    setPartnerClubName('');
    setOtherClubsInput('');
    setCoordinator('');
    setPhone('');
    setBudget('');
    setDetails('');
    setImage('');
    setModalOpen(false);
  };

  const handleShareInvite = (item: CollaborationItem) => {
    const clubs = (item.participatingClubs || [item.partnerClubName]).join(', ');
    const text = `സംയുക്ത ക്ലബ്ബ് പരിപാടി ക്ഷണം\nപരിപാടി: ${item.projectTitle}\nസഹകരിക്കുന്ന ക്ലബ്ബുകൾ: ${clubs}\nതീയതി: ${item.date || 'ഉടൻ'} | സ്ഥലം: ${item.place || 'അടൂർ'}\nകോ-ഓർഡിനേറ്റർ: ${item.coordinator || ''} (${item.phone || ''})`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(''), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            മറ്റ് ക്ലബ്ബുകളെ സംയോജിപ്പിച്ച് സംയുക്ത പരിപാടികൾ
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            അയൽ ക്ലബ്ബുകളെയും വായനശാലകളെയും സംഘടനകളെയും ഒന്നിപ്പിച്ച് മെഗാ പരിപാടികൾ ആസൂത്രണം ചെയ്യാനും ഏകോപിപ്പിക്കാനും.
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            + പുതിയ സംയുക്ത പരിപാടി
          </button>
        )}
      </div>

      {/* Status Filter */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['all', `എല്ലാം (${collaborations.length})`],
            ['Planned', 'പ്ലാൻ ചെയ്തത്'],
            ['Active / Ongoing', 'നടന്നുകൊണ്ടിരിക്കുന്നത്'],
            ['Completed', 'പൂർത്തിയായത്'],
          ] as const
        ).map(([st, label]) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              statusFilter === st
                ? 'bg-slate-900 text-white dark:bg-emerald-600'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Collaborations Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          ഇതുവരെ സംയുക്ത ക്ലബ്ബ് പരിപാടികൾ ഒന്നും ചേർത്തിട്ടില്ല.
        </div>
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filtered.map((item) => {
          const clubs = item.participatingClubs?.length
            ? item.participatingClubs
            : ['ജനഹൃദയ സൗഹൃദ കൂട്ടായ്മ', item.partnerClubName];
          return (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between"
            >
              <div>
                {item.image && (
                  <ResilientImage
                    src={item.image}
                    alt={item.projectTitle}
                    className="w-full h-44 object-cover"
                  />
                )}
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                      <Handshake className="w-4 h-4" />
                      {item.category}
                    </span>
                    {isAdmin ? (
                      <select
                        aria-label="Status"
                        value={item.status}
                        onChange={(e) => onUpdateStatus(item.id, e.target.value)}
                        className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1 text-xs font-semibold"
                      >
                        <option value="Planned">Planned</option>
                        <option value="Active / Ongoing">Active / Ongoing</option>
                        <option value="Completed">Completed</option>
                      </select>
                    ) : (
                      <span className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {item.status}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {item.projectTitle}
                  </h3>

                  <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-1.5">
                      <Users className="w-3.5 h-3.5" />
                      സംയോജിപ്പിച്ച ക്ലബ്ബുകൾ ({clubs.length}):
                    </div>
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {clubs.join('  •  ')}
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 dark:text-slate-300">{item.details}</p>

                  <div className="flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">
                    {item.date && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> {item.date}
                      </span>
                    )}
                    {item.place && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" /> {item.place}
                      </span>
                    )}
                    {item.budget ? (
                      <span className="font-mono-num font-semibold text-amber-600 dark:text-amber-400">
                        ബജറ്റ്: ₹{item.budget.toLocaleString('en-IN')}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-3">
                  {item.phone && (
                    <a
                      href={`tel:${item.phone}`}
                      className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      {item.coordinator || item.phone}
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleShareInvite(item)}
                    className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 font-semibold hover:underline cursor-pointer"
                  >
                    {copiedId === item.id ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> ക്ഷണക്കുറിപ്പ് കോപ്പി ചെയ്തു!
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5" /> ക്ലബ്ബ് ക്ഷണം കോപ്പി
                      </>
                    )}
                  </button>
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => onDeleteCollaboration(item.id)}
                    className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                    aria-label="Delete"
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

      {/* Add Joint Club Program Modal */}
      {isAdmin && modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                മറ്റ് ക്ലബ്ബുകളുമായി സംയുക്ത പരിപാടി ചേർക്കുക
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  സംയുക്ത പരിപാടിയുടെ പേര് *
                </label>
                <input
                  type="text"
                  required
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  placeholder="ഉദാ: അന്തർ-ക്ലബ്ബ് ഫുട്ബോൾ ടൂർണമെന്റ് & ലഹരി വിരുദ്ധ റാലി"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  പ്രധാന പങ്കാളി ക്ലബ്ബ് *
                </label>
                <input
                  type="text"
                  required
                  value={partnerClubName}
                  onChange={(e) => setPartnerClubName(e.target.value)}
                  placeholder="ഉദാ: പന്നിവിഴ യുവശക്തി ക്ലബ്ബ്"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  സഹകരിക്കുന്ന മറ്റ് ക്ലബ്ബുകൾ (കോമ ഇട്ട് നൽകുക)
                </label>
                <input
                  type="text"
                  value={otherClubsInput}
                  onChange={(e) => setOtherClubsInput(e.target.value)}
                  placeholder="ഉദാ: അടൂർ സൗഹൃദ വായനശാല, പന്നിവിഴ ആർട്സ് ക്ലബ്ബ്"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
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
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  >
                    {CATEGORIES.map((c) => (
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
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <input
                  type="text"
                  value={place}
                  onChange={(e) => setPlace(e.target.value)}
                  placeholder="സ്ഥലം"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={coordinator}
                  onChange={(e) => setCoordinator(e.target.value)}
                  placeholder="കോ-ഓർഡിനേറ്റർ"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="ബജറ്റ് (₹)"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono-num"
                />
              </div>

              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="ഫോൺ നമ്പർ"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />

              <textarea
                rows={2}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="പരിപാടിയുടെ വിശദാംശങ്ങൾ..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />

              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer">
                  <Upload className="w-4 h-4" />
                  പോസ്റ്റർ / ഫോട്ടോ അപ്‌ലോഡ്
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
                {image && <span className="text-xs text-emerald-600 font-semibold">ചിത്രം ചേർത്തു</span>}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-sm border border-slate-300 dark:border-slate-700 cursor-pointer"
                >
                  റദ്ദാക്കുക
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                >
                  പരിപാടി ചേർക്കുക
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

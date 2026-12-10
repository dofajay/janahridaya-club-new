import { useState } from 'react';
import { Bell, Calendar, CheckCircle2, PartyPopper, Plus, Trash2, Users, X } from 'lucide-react';
import type { CelebrationProgram, SpecialDayItem } from '../types';
import { ResilientImage } from './ResilientImage';
import { CLUB_IMAGES } from '../assets/clubImages';

interface SpecialDaysViewProps {
  specialDays: SpecialDayItem[];
  celebrations: CelebrationProgram[];
  isAdmin: boolean;
  onAddSpecialDay: (item: SpecialDayItem) => void;
  onAddCelebration: (prog: CelebrationProgram) => void;
  onUpdateCelebrationStatus: (id: string, status: CelebrationProgram['status']) => void;
  onDeleteCelebration: (id: string) => void;
}

const MONTH_NAMES = [
  'ജനുവരി', 'ഫെബ്രുവരി', 'മാർച്ച്', 'ഏപ്രിൽ', 'മേയ്', 'ജൂൺ',
  'ജൂലൈ', 'ഓഗസ്റ്റ്', 'സെപ്റ്റംബർ', 'ഒക്ടോബർ', 'നവംബർ', 'ഡിസംബർ',
];

export function SpecialDaysView({
  specialDays,
  celebrations,
  isAdmin,
  onAddSpecialDay,
  onAddCelebration,
  onUpdateCelebrationStatus,
  onDeleteCelebration,
}: SpecialDaysViewProps) {
  const now = new Date();
  const curMonth = now.getMonth() + 1;
  const curDay = now.getDate();

  const [subView, setSubView] = useState<'days' | 'celebrations'>('days');
  const [monthFilter, setMonthFilter] = useState<number>(0); // 0 = All
  const [showAddDay, setShowAddDay] = useState(false);
  const [planTarget, setPlanTarget] = useState<SpecialDayItem | null>(null);

  // Add special day state
  const [sdTitle, setSdTitle] = useState('');
  const [sdPerson, setSdPerson] = useState('');
  const [sdMonth, setSdMonth] = useState(curMonth);
  const [sdDay, setSdDay] = useState(curDay);
  const [sdType, setSdType] = useState<SpecialDayItem['type']>('personality');
  const [sdDesc, setSdDesc] = useState('');
  const [sdQuote, setSdQuote] = useState('');

  // Celebration plan state
  const [progTitle, setProgTitle] = useState('');
  const [progDate, setProgDate] = useState(now.toISOString().slice(0, 10));
  const [progTime, setProgTime] = useState('04:30 PM');
  const [progVenue, setProgVenue] = useState('അംബേദ്കർനഗർ കമ്മ്യൂണിറ്റി ഹാൾ, പന്നിവിഴ');
  const [progCoord, setProgCoord] = useState('');
  const [progPhone, setProgPhone] = useState('');
  const [progBudget, setProgBudget] = useState('');
  const [progActs, setProgActs] = useState('പുഷ്പാർച്ചന, പ്രഭാഷണം, മധുരവിതരണം, ക്വിസ് മത്സരം');
  const [progNotes, setProgNotes] = useState('');

  const todayDays = specialDays.filter((d) => d.month === curMonth && d.day === curDay);
  const upcomingDays = specialDays.filter((d) => {
    const dayScore = d.month * 100 + d.day;
    const todayScore = curMonth * 100 + curDay;
    return dayScore > todayScore && dayScore <= todayScore + 40;
  });

  const filteredDays = specialDays
    .filter((d) => monthFilter === 0 || d.month === monthFilter)
    .sort((a, b) => a.month * 100 + a.day - (b.month * 100 + b.day));

  const openPlanFor = (day?: SpecialDayItem) => {
    setPlanTarget(day || null);
    setProgTitle(day ? `${day.title} — അനുസ്മരണവും ആഘോഷ പരിപാടിയും` : '');
    const yr = now.getFullYear();
    const mm = String(day ? day.month : curMonth).padStart(2, '0');
    const dd = String(day ? day.day : curDay).padStart(2, '0');
    setProgDate(`${yr}-${mm}-${dd}`);
    setSubView('days');
  };

  const handleSaveSpecialDay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sdTitle.trim()) return;
    onAddSpecialDay({
      id: `local-sd-${Date.now()}`,
      title: sdTitle.trim(),
      personName: sdPerson.trim() || undefined,
      month: Number(sdMonth),
      day: Number(sdDay),
      type: sdType,
      description: sdDesc.trim(),
      quote: sdQuote.trim() || undefined,
      isCustom: true,
    });
    setSdTitle('');
    setSdPerson('');
    setSdDesc('');
    setSdQuote('');
    setShowAddDay(false);
  };

  const handleSaveProgram = (e: React.FormEvent) => {
    e.preventDefault();
    if (!progTitle.trim()) return;
    onAddCelebration({
      id: `local-cel-${Date.now()}`,
      specialDayId: planTarget?.id,
      specialDayTitle: planTarget?.title || 'ക്ലബ്ബ് വിശേഷ പരിപാടി',
      programTitle: progTitle.trim(),
      date: progDate,
      time: progTime.trim(),
      venue: progVenue.trim(),
      coordinator: progCoord.trim() || 'ജനഹൃദയ കർമ്മ സമിതി',
      phone: progPhone.trim() || undefined,
      activities: progActs
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
      budget: Number(progBudget) || 0,
      status: 'planned',
      notes: progNotes.trim(),
      createdAt: Date.now(),
    });
    setPlanTarget(null);
    setProgTitle('');
    setProgCoord('');
    setProgBudget('');
    setProgNotes('');
    setSubView('celebrations');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            പ്രശസ്തരുടെ ദിനങ്ങൾ, വിശേഷ ദിവസങ്ങൾ & ആഘോഷങ്ങൾ
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            പ്രശസ്ത വ്യക്തികളുടെ ജയന്തി-സ്മൃതി ദിനങ്ങൾ, ദേശീയ-അന്തർദേശീയ ദിനങ്ങൾ എന്നിവയുടെ നോട്ടിഫിക്കേഷനും ആഘോഷ പരിപാടികളും.
          </p>
        </div>
        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowAddDay(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              പുതിയ വിശേഷ ദിവസം
            </button>
            <button
              type="button"
              onClick={() => openPlanFor(todayDays[0] || specialDays[0])}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
            >
              <PartyPopper className="w-4 h-4" />
              ആഘോഷവും പരിപാടിയും ഒരുക്കുക
            </button>
          </div>
        )}
      </div>

      {/* Today's Notification Hero Banner */}
      {todayDays.length > 0 && (
        <div className="relative overflow-hidden rounded-xl border border-amber-300/60 dark:border-amber-500/30 bg-slate-900 text-white">
          <ResilientImage
            src={todayDays[0].image || CLUB_IMAGES.celebrationStage}
            alt={todayDays[0].title}
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="relative p-6 bg-gradient-to-r from-slate-950/90 via-slate-950/75 to-slate-950/40">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold">
              <Bell className="w-4 h-4" />
              ഇന്നത്തെ വിശേഷ ദിന നോട്ടിഫിക്കേഷൻ · {curDay} {MONTH_NAMES[curMonth - 1]}
            </div>
            {todayDays.map((td) => (
              <div key={td.id} className="mt-2">
                <h3 className="text-xl font-bold text-white">{td.title}</h3>
                {td.personName && <div className="text-sm text-emerald-300 font-medium">{td.personName}</div>}
                <p className="text-sm text-slate-200 mt-1.5 max-w-2xl">{td.description}</p>
                {td.quote && <p className="text-xs italic text-amber-200 mt-2">“{td.quote}”</p>}
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => openPlanFor(td)}
                    className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-slate-950 transition-colors cursor-pointer"
                  >
                    <PartyPopper className="w-4 h-4" />
                    ഈ ദിനത്തിൽ ആഘോഷവും അനുബന്ധ പരിപാടിയും തുടങ്ങുക
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sub Tabs */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSubView('days')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            subView === 'days'
              ? 'bg-slate-900 text-white dark:bg-emerald-600'
              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
          }`}
        >
          വിശേഷ ദിവസങ്ങൾ & പ്രശസ്തർ ({specialDays.length})
        </button>
        <button
          type="button"
          onClick={() => setSubView('celebrations')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            subView === 'celebrations'
              ? 'bg-slate-900 text-white dark:bg-emerald-600'
              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
          }`}
        >
          ആഘോഷങ്ങളും അനുബന്ധ പരിപാടികളും ({celebrations.length})
        </button>
      </div>

      {subView === 'days' ? (
        <div className="space-y-4">
          {upcomingDays.length > 0 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-2">
                വരാനിരിക്കുന്ന വിശേഷ ദിവസങ്ങൾ (Upcoming Alerts)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {upcomingDays.map((ud) => (
                  <div
                    key={ud.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800"
                  >
                    <div className="min-w-0">
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {ud.day} {MONTH_NAMES[ud.month - 1]}
                      </div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">{ud.title}</div>
                    </div>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => openPlanFor(ud)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shrink-0 cursor-pointer"
                      >
                        പരിപാടി ഒരുക്കുക
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMonthFilter(0)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                monthFilter === 0
                  ? 'bg-slate-900 text-white dark:bg-emerald-600'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              എല്ലാ മാസങ്ങളും
            </button>
            {MONTH_NAMES.map((m, idx) => (
              <button
                key={m}
                type="button"
                onClick={() => setMonthFilter(idx + 1)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  monthFilter === idx + 1
                    ? 'bg-slate-900 text-white dark:bg-emerald-600'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDays.map((sd) => {
              const isToday = sd.month === curMonth && sd.day === curDay;
              return (
                <div
                  key={sd.id}
                  className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                    isToday
                      ? 'border-amber-400 bg-amber-50/50 dark:bg-amber-500/10 dark:border-amber-500/40'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {sd.day} {MONTH_NAMES[sd.month - 1]}
                      </span>
                      <span>
                        {sd.type === 'personality' ? 'പ്രശസ്ത വ്യക്തിത്വം' : sd.type === 'cultural' ? 'സാംസ്കാരികം' : 'വിശേഷ ദിനം'}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1.5">{sd.title}</h3>
                    {sd.personName && (
                      <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mt-0.5">
                        {sd.personName}
                      </div>
                    )}
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">{sd.description}</p>
                    {sd.quote && (
                      <p className="text-xs italic text-slate-500 dark:text-slate-400 mt-2">“{sd.quote}”</p>
                    )}
                  </div>
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {isToday ? 'ഇന്ന് ആഘോഷം' : 'നോട്ടിഫിക്കേഷൻ സജ്ജം'}
                    </span>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => openPlanFor(sd)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                      >
                        <PartyPopper className="w-3.5 h-3.5" />
                        ആഘോഷം നടത്തുക
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {celebrations.length === 0 ? (
            <div className="col-span-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500">
              ഇതുവരെ ആഘോഷ പരിപാടികൾ ഷെഡ്യൂൾ ചെയ്തിട്ടില്ല.
            </div>
          ) : (
            celebrations.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      {c.specialDayTitle} · {c.date} {c.time ? `· ${c.time}` : ''}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">{c.programTitle}</h3>
                  </div>
                  {isAdmin ? (
                    <select
                      value={c.status}
                      onChange={(e) => onUpdateCelebrationStatus(c.id, e.target.value as CelebrationProgram['status'])}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1 text-xs font-semibold text-slate-800 dark:text-slate-200"
                    >
                      <option value="planned">തയ്യാറെടുപ്പിൽ (Planned)</option>
                      <option value="ongoing">നടക്കുന്നു (Ongoing)</option>
                      <option value="completed">പൂർത്തിയായി (Completed)</option>
                    </select>
                  ) : (
                    <span className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {c.status === 'completed'
                        ? 'പൂർത്തിയായി'
                        : c.status === 'ongoing'
                          ? 'നടക്കുന്നു'
                          : 'തയ്യാറെടുപ്പിൽ'}
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-400 flex flex-wrap gap-x-4 gap-y-1">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {c.venue}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> {c.coordinator}
                  </span>
                  {c.budget ? <span className="font-mono-num">ബജറ്റ്: ₹{c.budget.toLocaleString('en-IN')}</span> : null}
                </div>

                {c.activities.length > 0 && (
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">അനുബന്ധ പരിപാടികൾ:</div>
                    <ul className="space-y-1">
                      {c.activities.map((act, i) => (
                        <li key={i} className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          {act}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {c.notes && <p className="text-xs text-slate-500 dark:text-slate-400">{c.notes}</p>}

                {isAdmin && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                    <button
                      type="button"
                      onClick={() => onDeleteCelebration(c.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      നീക്കം ചെയ്യുക
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Modal: Plan Celebration & Program */}
      {isAdmin && planTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                ആഘോഷവും അനുബന്ധ പരിപാടികളും ഒരുക്കുക
              </h3>
              <button
                type="button"
                onClick={() => setPlanTarget(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveProgram} className="mt-4 space-y-3.5">
              <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                വിശേഷ ദിനം: {planTarget.title}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  പരിപാടിയുടെ പേര് *
                </label>
                <input
                  type="text"
                  required
                  value={progTitle}
                  onChange={(e) => setProgTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">തീയതി</label>
                  <input
                    type="date"
                    value={progDate}
                    onChange={(e) => setProgDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">സമയം</label>
                  <input
                    type="text"
                    value={progTime}
                    onChange={(e) => setProgTime(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">വേദി / സ്ഥലം</label>
                <input
                  type="text"
                  value={progVenue}
                  onChange={(e) => setProgVenue(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    കോ-ഓർഡിനേറ്റർ
                  </label>
                  <input
                    type="text"
                    value={progCoord}
                    onChange={(e) => setProgCoord(e.target.value)}
                    placeholder="ചുമതലക്കാരന്റെ പേര്"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    പ്രതീക്ഷിക്കുന്ന ചെലവ് (₹)
                  </label>
                  <input
                    type="number"
                    value={progBudget}
                    onChange={(e) => setProgBudget(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white font-mono-num"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  അനുബന്ധ പരിപാടികൾ (കോമ ഇട്ട് നൽകുക)
                </label>
                <textarea
                  rows={2}
                  value={progActs}
                  onChange={(e) => setProgActs(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">കുറിപ്പുകൾ</label>
                <input
                  type="text"
                  value={progNotes}
                  onChange={(e) => setProgNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPlanTarget(null)}
                  className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 dark:border-slate-700 cursor-pointer"
                >
                  റദ്ദാക്കുക
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                >
                  പരിപാടി സേവ് ചെയ്യുക
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Custom Special Day */}
      {isAdmin && showAddDay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-md rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">പുതിയ വിശേഷ ദിനം ചേർക്കുക</h3>
              <button
                type="button"
                onClick={() => setShowAddDay(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveSpecialDay} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  വിശേഷ ദിനത്തിന്റെ പേര് *
                </label>
                <input
                  type="text"
                  required
                  value={sdTitle}
                  onChange={(e) => setSdTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  പ്രശസ്ത വ്യക്തി / വിഷയം (വേണമെങ്കിൽ)
                </label>
                <input
                  type="text"
                  value={sdPerson}
                  onChange={(e) => setSdPerson(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">മാസം</label>
                  <select
                    value={sdMonth}
                    onChange={(e) => setSdMonth(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2 text-sm text-slate-900 dark:text-white"
                  >
                    {MONTH_NAMES.map((m, i) => (
                      <option key={m} value={i + 1}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">തീയതി</label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={sdDay}
                    onChange={(e) => setSdDay(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2 text-sm text-slate-900 dark:text-white font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">വിഭാഗം</label>
                  <select
                    value={sdType}
                    onChange={(e) => setSdType(e.target.value as SpecialDayItem['type'])}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2 text-sm text-slate-900 dark:text-white"
                  >
                    <option value="personality">പ്രശസ്ത വ്യക്തി</option>
                    <option value="special_day">വിശേഷ ദിനം</option>
                    <option value="cultural">സാംസ്കാരികം</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">വിവരണം</label>
                <textarea
                  rows={2}
                  value={sdDesc}
                  onChange={(e) => setSdDesc(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">സന്ദേശം / ഉദ്ധരണി</label>
                <input
                  type="text"
                  value={sdQuote}
                  onChange={(e) => setSdQuote(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddDay(false)}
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

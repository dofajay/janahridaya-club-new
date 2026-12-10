import { useState } from 'react';
import { BellRing, Check, CheckCircle2, Code2, Copy, Download, ExternalLink, Loader2, RefreshCw, ShieldCheck, X } from 'lucide-react';
import type { ClubSettings } from '../types';
import {
  CURRENT_APP_VERSION_CODE,
  CURRENT_APP_VERSION_NAME,
  DEFAULT_APK_URL,
  GH_REPO,
} from '../services/firebaseClient';
import { copyGithubIndexHtml, isAiStudioPreview } from '../services/githubExport';

export interface ApkCheckResult {
  hasUpdate: boolean;
  latestCode: number;
  latestName: string;
  apkUrl: string;
  notes: string;
  sha256: string;
  requiresUninstall: boolean;
  forceUpdate: boolean;
}

interface ApkUpdateModalProps {
  settings: ClubSettings;
  isAdmin: boolean;
  latestCheck: ApkCheckResult;
  checking: boolean;
  onRefreshCheck: () => void;
  onSaveBroadcast: (updates: Partial<ClubSettings>) => void;
  onClose: () => void;
}

export function ApkUpdateModal({
  settings,
  isAdmin,
  latestCheck,
  checking,
  onRefreshCheck,
  onSaveBroadcast,
  onClose,
}: ApkUpdateModalProps) {
  const showGithubExport = isAiStudioPreview();
  const [upCode, setUpCode] = useState(
    String(
      settings.updateVersionCode && settings.updateVersionCode !== 17
        ? settings.updateVersionCode
        : CURRENT_APP_VERSION_CODE + 1
    )
  );
  const [upName, setUpName] = useState(
    settings.updateVersionName && settings.updateVersionName !== '2.2.0'
      ? settings.updateVersionName
      : '4.1'
  );
  const [upUrl, setUpUrl] = useState(settings.updateApkUrl || DEFAULT_APK_URL);
  const [upSha, setUpSha] = useState(settings.updateSha256 || '');
  const [upNotes, setUpNotes] = useState(settings.updateNotes || '');
  const [upForce, setUpForce] = useState(Boolean(settings.forceUpdate));
  const [upUninstall, setUpUninstall] = useState(Boolean(settings.updateRequiresUninstall));
  const [savedMsg, setSavedMsg] = useState('');
  const [copyingHtml, setCopyingHtml] = useState(false);
  const [copiedHtmlDone, setCopiedHtmlDone] = useState(false);
  const [htmlDownloadMsg, setHtmlDownloadMsg] = useState('');

  const handleCopyGithubHtml = async () => {
    setCopyingHtml(true);
    setHtmlDownloadMsg('');
    try {
      const { sizeKb, copied } = await copyGithubIndexHtml();
      if (copied) {
        setCopiedHtmlDone(true);
        setTimeout(() => setCopiedHtmlDone(false), 3000);
        setHtmlDownloadMsg(`GitHub index.html കോപ്പി ചെയ്തു! (${sizeKb} KB) — GitHub-ൽ പേസ്റ്റ് ചെയ്യാം.`);
      } else {
        setHtmlDownloadMsg('ബ്രൗസർ ക്ലിപ്പ്ബോർഡ് അനുവദിച്ചില്ല — ഡൗൺലോഡ് ബട്ടൺ ഉപയോഗിക്കുക.');
      }
    } catch (err) {
      setHtmlDownloadMsg(err instanceof Error ? err.message : 'കോപ്പി പരാജയപ്പെട്ടു');
    } finally {
      setCopyingHtml(false);
    }
  };

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    const codeNum = Math.max(CURRENT_APP_VERSION_CODE, Number(upCode) || CURRENT_APP_VERSION_CODE);
    onSaveBroadcast({
      updateVersionCode: codeNum,
      updateVersionName: upName.trim() || CURRENT_APP_VERSION_NAME,
      updateApkUrl: upUrl.trim() || DEFAULT_APK_URL,
      updateSha256: upSha.trim(),
      updateNotes: upNotes.trim(),
      forceUpdate: upForce,
      updateRequiresUninstall: upUninstall,
      updateNotifiedAt: Date.now(),
    });
    setSavedMsg('പുതിയ APK അപ്‌ഡേറ്റ് നോട്ടിഫിക്കേഷൻ എല്ലാവർക്കും അയച്ചു!');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 my-8">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <BellRing className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              APK അപ്‌ഡേറ്റ് & നോട്ടിഫിക്കേഷൻ
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div className="rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">നിലവിലെ വേർഷൻ (Current APK Version)</div>
                <div className="font-semibold text-slate-900 dark:text-white font-mono-num">
                  Version {CURRENT_APP_VERSION_CODE} (v{CURRENT_APP_VERSION_NAME})
                </div>
              </div>
              <button
                type="button"
                onClick={onRefreshCheck}
                disabled={checking}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
                {checking ? 'പരിശോധിക്കുന്നു...' : 'വീണ്ടും പരിശോധിക്കുക'}
              </button>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              {latestCheck.hasUpdate ? (
                <div className="space-y-2">
                  <div className="text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-2">
                    <BellRing className="w-4 h-4" />
                    പുതിയ APK ലഭ്യമാണ്: v{latestCheck.latestName} (Version {latestCheck.latestCode})
                  </div>
                  {latestCheck.notes && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-line">
                      {latestCheck.notes}
                    </p>
                  )}
                  {latestCheck.requiresUninstall && (
                    <p className="text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 p-2.5 rounded-lg">
                      ശ്രദ്ധിക്കുക: പഴയ APK അൺഇൻസ്റ്റാൾ (Uninstall) ചെയ്ത ശേഷം പുതിയ APK ഇൻസ്റ്റാൾ ചെയ്യുക.
                    </p>
                  )}
                  {latestCheck.sha256 && (
                    <div className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 break-all flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
                      SHA-256: {latestCheck.sha256}
                    </div>
                  )}
                  <a
                    href={latestCheck.apkUrl || DEFAULT_APK_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    പുതിയ APK ഡൗൺലോഡ് ചെയ്യുക
                  </a>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  നിങ്ങൾ ഏറ്റവും പുതിയ വേർഷൻ 4 (v{CURRENT_APP_VERSION_NAME}) ആണ് ഉപയോഗിക്കുന്നത്.
                </div>
              )}
            </div>
          </div>

          {/* Standalone GitHub Pages index.html Export Card — Shown ONLY in AI Studio Preview */}
          {showGithubExport && (
            <div className="rounded-xl border border-sky-200 dark:border-sky-500/30 bg-sky-50/70 dark:bg-sky-950/30 p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-sky-800 dark:text-sky-300 flex items-center gap-1.5">
                    <Code2 className="w-4 h-4" />
                    GitHub Pages Standalone `index.html` (AI Studio Preview Only)
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                    എല്ലാ ചിത്രങ്ങളും കോഡും ഉൾപ്പെടുത്തിയ ഒരൊറ്റ `index.html` ഫയൽ ഡൗൺലോഡ് ചെയ്തോ കോപ്പി ചെയ്തോ നിങ്ങളുടെ GitHub repo (`{GH_REPO}`)-ലേക്ക് നേരിട്ട് അപ്‌ലോഡ് ചെയ്യാം.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="/github-index.html"
                  download="index.html"
                  onClick={() =>
                    setHtmlDownloadMsg(
                      'index.html ഡൗൺലോഡ് ആരംഭിച്ചു — GitHub-ൽ നേരിട്ട് അപ്‌ലോഡ് ചെയ്യാം!'
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white"
                >
                  <Download className="w-3.5 h-3.5" />
                  GitHub index.html ഡൗൺലോഡ് ചെയ്യുക
                </a>
                <button
                  type="button"
                  disabled={copyingHtml}
                  onClick={() => void handleCopyGithubHtml()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white cursor-pointer"
                >
                  {copyingHtml ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : copiedHtmlDone ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedHtmlDone ? 'കോപ്പി ചെയ്തു!' : 'GitHub index കോപ്പി ചെയ്യുക'}
                </button>
                <a
                  href={`https://github.com/${GH_REPO}/upload/main`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-sky-300 dark:border-sky-600 text-sky-800 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/40"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  GitHub Upload Page
                </a>
              </div>
              {htmlDownloadMsg && (
                <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {htmlDownloadMsg}
                </div>
              )}
            </div>
          )}

          {isAdmin && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
                അഡ്മിൻ: പുതിയ APK അപ്‌ഡേറ്റ് നോട്ടിഫിക്കേഷൻ അയക്കുക
              </h3>
              <form onSubmit={handleBroadcast} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      വേർഷൻ നമ്പർ (Build)
                    </label>
                    <input
                      type="number"
                      value={upCode}
                      onChange={(e) => setUpCode(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white font-mono-num"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      വേർഷൻ പേര്
                    </label>
                    <input
                      type="text"
                      value={upName}
                      onChange={(e) => setUpName(e.target.value)}
                      placeholder="4.1"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    APK Download URL
                  </label>
                  <input
                    type="url"
                    value={upUrl}
                    onChange={(e) => setUpUrl(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    SHA-256 Checksum (ഓപ്ഷണൽ)
                  </label>
                  <input
                    type="text"
                    value={upSha}
                    onChange={(e) => setUpSha(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono-num text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    പുതിയ ഫീച്ചറുകൾ / മാറ്റങ്ങൾ
                  </label>
                  <textarea
                    rows={2}
                    value={upNotes}
                    onChange={(e) => setUpNotes(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div className="flex flex-wrap gap-4 text-xs text-slate-700 dark:text-slate-300">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={upForce}
                      onChange={(e) => setUpForce(e.target.checked)}
                      className="rounded"
                    />
                    നിർബന്ധിത അപ്‌ഡേറ്റ്
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={upUninstall}
                      onChange={(e) => setUpUninstall(e.target.checked)}
                      className="rounded"
                    />
                    പഴയ APK മാറ്റി ഇൻസ്റ്റാൾ അറിയിക്കുക
                  </label>
                </div>
                {savedMsg && <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{savedMsg}</div>}
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-700 text-white transition-colors cursor-pointer"
                >
                  അപ്‌ഡേറ്റ് സേവ് ചെയ്ത് എല്ലാവർക്കും നോട്ടിഫിക്കേഷൻ അയക്കുക
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Calculator, Copy, Download, Plus, Trash2 } from 'lucide-react';
import type { AccountEntry, ClubSettings } from '../types';
import {
  BS_HEADS,
  EXPENSE_HEADS,
  INCOME_HEADS,
  buildAccountingBooks,
  exportAccountingCsv,
  inferAccHead,
  safeEvalAmount,
} from '../services/accountingEngine';

interface AccountingViewProps {
  initialMode: 'normal' | 'accounting';
  showBothSections?: boolean;
  accountingSectionId?: string;
  accounts: AccountEntry[];
  settings: ClubSettings;
  onAddEntry: (entry: AccountEntry) => void;
  onDeleteEntry: (id: string) => void;
  isAdmin: boolean;
}

export function AccountingView({
  initialMode,
  showBothSections = false,
  accountingSectionId,
  accounts,
  settings,
  onAddEntry,
  onDeleteEntry,
  isAdmin,
}: AccountingViewProps) {
  const [viewMode, setViewMode] = useState<'normal' | 'accounting'>(initialMode);
  const [accTab, setAccTab] = useState<'journal' | 'ledger' | 'trial_pl' | 'balance_sheet' | 'tally'>(
    'journal'
  );
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Quick Entry State (automatically syncs into Double-Entry Accounting!)
  const [type, setType] = useState<'income' | 'expense'>('income');
  const [entryNature, setEntryNature] = useState<AccountEntry['entryNature']>('operating');
  const [title, setTitle] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [paymentMode, setPaymentMode] = useState<AccountEntry['paymentMode']>('cash');
  const [accountHead, setAccountHead] = useState('');
  const [party, setParty] = useState('');

  // Quick Calculator helper
  const [calcExpr, setCalcExpr] = useState('');
  const evaluatedCalc = useMemo(() => safeEvalAmount(calcExpr), [calcExpr]);

  // Ledger filters (Search, Type, Date range)
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const filteredAccounts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return accounts.filter((acc) => {
      if (typeFilter !== 'all' && acc.type !== typeFilter) return false;
      if (fromDate && acc.date < fromDate) return false;
      if (toDate && acc.date > toDate) return false;
      if (q) {
        const hay = `${acc.title} ${acc.accountHead || ''} ${acc.party || ''} ${acc.voucherNo || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [accounts, searchTerm, typeFilter, fromDate, toDate]);

  // Real-time auto-calculated Double-Entry Accounting books
  const books = useMemo(() => buildAccountingBooks(accounts), [accounts]);

  const headOptions = useMemo(() => {
    if (entryNature === 'operating') {
      return type === 'income' ? INCOME_HEADS : EXPENSE_HEADS;
    }
    return BS_HEADS[entryNature];
  }, [type, entryNature]);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmt = Number(amountInput) || evaluatedCalc || 0;
    if (!title.trim() || numericAmt <= 0) return;
    const resolvedHead = accountHead || inferAccHead({ type, title, entryNature }, entryNature);

    onAddEntry({
      id: `local-acc-${Date.now()}`,
      type,
      entryNature,
      title: title.trim(),
      amount: numericAmt,
      date,
      accountHead: resolvedHead,
      paymentMode,
      voucherNo: `JHK-${String(accounts.length + 1).padStart(3, '0')}`,
      party: party.trim() || undefined,
      createdAt: Date.now(),
    });
    setTitle('');
    setAmountInput('');
    setParty('');
    setAccountHead('');
  };

  const handleDownloadCsv = () => {
    const csv = exportAccountingCsv(books);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `janahridaya-accounts-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyUpi = () => {
    if (!settings.upiId) return;
    navigator.clipboard?.writeText(settings.upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            വരവ് & ചെലവ് + ഓട്ടോമാറ്റിക് അക്കൗണ്ടിംഗ്
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            വരവ് / ചെലവ് ചേർക്കുമ്പോൾ തന്നെ Journal, Ledger, Trial Balance, P&amp;L, Balance Sheet എന്നിവ സ്വയമേവ കണക്കാക്കുന്നു.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!showBothSections && (
            <>
              <button
                type="button"
                onClick={() => setViewMode('normal')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                  viewMode === 'normal'
                    ? 'bg-slate-900 text-white dark:bg-emerald-600'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                സാധാരണ വരവ് &amp; ചെലവ്
              </button>
              <button
                type="button"
                onClick={() => setViewMode('accounting')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                  viewMode === 'accounting'
                    ? 'bg-slate-900 text-white dark:bg-emerald-600'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                അക്കൗണ്ടിംഗ് ബുക്കുകൾ (Auto)
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            CSV Export
          </button>
        </div>
      </div>

      {/* Live Auto-Calculated Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">ആകെ വരവ് (Total Income)</div>
          <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 font-mono-num mt-1">
            ₹{books.totalIncome.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">ആകെ ചെലവ് (Total Expense)</div>
          <div className="text-xl font-bold text-rose-600 dark:text-rose-400 font-mono-num mt-1">
            ₹{books.totalExpense.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">മിച്ചം / കമ്മി (Net Surplus)</div>
          <div
            className={`text-xl font-bold font-mono-num mt-1 ${
              books.netSurplus >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'
            }`}
          >
            ₹{books.netSurplus.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">ക്യാഷ് + ബാങ്ക് ബാലൻസ്</div>
          <div className="text-xl font-bold text-slate-900 dark:text-white font-mono-num mt-1">
            ₹{(books.cashBalance + books.bankBalance).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num mt-0.5">
            Cash ₹{books.cashBalance.toLocaleString('en-IN')} · Bank ₹{books.bankBalance.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Add Income / Expense Form + Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {isAdmin && (
        <form
          onSubmit={handleQuickSubmit}
          className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              പുതിയ വരവ് / ചെലവ് ചേർക്കുക (Auto Syncs to Accounting)
            </h3>
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              Normal + Double-Entry Auto-Sync
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <select
              value={type}
              onChange={(e) => setType(e.target.value as 'income' | 'expense')}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-semibold"
            >
              <option value="income">വരവ് (Income)</option>
              <option value="expense">ചെലവ് (Expense)</option>
            </select>
            <select
              value={entryNature}
              onChange={(e) => setEntryNature(e.target.value as AccountEntry['entryNature'])}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="operating">സാധാരണ വരവ്/ചെലവ്</option>
              <option value="asset">ആസ്തി (Asset)</option>
              <option value="liability">ബാധ്യത (Liability)</option>
              <option value="capital">മൂലധന ഫണ്ട് (Capital)</option>
            </select>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value as AccountEntry['paymentMode'])}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="cash">ക്യാഷ് (Cash)</option>
              <option value="bank">ബാങ്ക് / UPI</option>
              <option value="credit">കടം / ബാക്കി (Credit)</option>
            </select>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="വിവരണം (ഉദാ: അംഗത്വ വരി / മരുന്ന് സഹായം) *"
              className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <input
              type="number"
              required
              min="1"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder="തുക (₹) *"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono-num"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={accountHead}
              onChange={(e) => setAccountHead(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="">ഓട്ടോമാറ്റിക് ലെഡ്ജർ ഹെഡ് തിരഞ്ഞെടുക്കുക</option>
              {headOptions.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={party}
              onChange={(e) => setParty(e.target.value)}
              placeholder="വ്യക്തി / സ്ഥാപനം (ഓപ്ഷണൽ)"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            വരവ് / ചെലവ് ചേർക്കുക (അക്കൗണ്ടിംഗിൽ സ്വയമേവ കണക്കാകും)
          </button>
        </form>
        )}

        {/* Quick Calculator & UPI Card */}
        <div className={isAdmin ? 'lg:col-span-4 space-y-4' : 'lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-4'}>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Calculator className="w-4 h-4 text-emerald-500" />
              കണക്ക് കാൽക്കുലേറ്റർ
            </div>
            <input
              type="text"
              value={calcExpr}
              onChange={(e) => setCalcExpr(e.target.value)}
              placeholder="ഉദാ: 500 + 250 * 2"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-mono-num"
            />
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">തുക:</span>
              <span className="font-mono-num font-bold text-base text-emerald-600 dark:text-emerald-400">
                {evaluatedCalc !== null ? `₹${evaluatedCalc.toLocaleString('en-IN')}` : '—'}
              </span>
            </div>
            {isAdmin && evaluatedCalc !== null && evaluatedCalc > 0 && (
              <button
                type="button"
                onClick={() => setAmountInput(String(evaluatedCalc))}
                className="w-full py-1.5 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-emerald-600 text-white cursor-pointer"
              >
                ഈ തുക ഫോമിലേക്ക് ഇടുക
              </button>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">ക്ലബ്ബ് UPI സംഭാവന</div>
            <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">{settings.upiName}</div>
            <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-slate-50 dark:bg-slate-950 px-3 py-2 border border-slate-200 dark:border-slate-800">
              <span className="text-xs font-mono-num text-slate-700 dark:text-slate-300 truncate">
                {settings.upiId}
              </span>
              <button
                type="button"
                onClick={handleCopyUpi}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 cursor-pointer shrink-0"
              >
                <Copy className="w-3.5 h-3.5" />
                {copiedUpi ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {(showBothSections || viewMode === 'normal') && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="font-bold text-sm text-slate-900 dark:text-white">
              വരവ് & ചെലവ് പട്ടിക ({filteredAccounts.length} / {accounts.length})
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="തിരയുക (വിവരണം, വ്യക്തി)..."
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs"
              />
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as 'all' | 'income' | 'expense')}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs"
              >
                <option value="all">എല്ലാം</option>
                <option value="income">വരവ് മാത്രം</option>
                <option value="expense">ചെലവ് മാത്രം</option>
              </select>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                aria-label="From date"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs"
              />
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                aria-label="To date"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs"
              />
              {(searchTerm || typeFilter !== 'all' || fromDate || toDate) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setTypeFilter('all');
                    setFromDate('');
                    setToDate('');
                  }}
                  className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredAccounts.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                തിരഞ്ഞെടുത്ത വിവരങ്ങൾക്കനുസരിച്ചുള്ള കണക്കുകൾ കണ്ടെത്തിയില്ല.
              </div>
            ) : (
              filteredAccounts.map((acc) => (
                <div key={acc.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">{acc.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {acc.date} · {acc.accountHead || inferAccHead(acc, acc.entryNature)} ·{' '}
                      {(acc.paymentMode || 'cash').toUpperCase()}
                      {acc.party ? ` · ${acc.party}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`font-mono-num font-bold text-sm ${
                        acc.type === 'income'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {acc.type === 'income' ? '+' : '-'}₹{Number(acc.amount).toLocaleString('en-IN')}
                    </span>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(acc.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                        aria-label="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {(showBothSections || viewMode === 'accounting') && (
        <div
          id={accountingSectionId}
          className={`space-y-4 ${showBothSections ? 'scroll-mt-36 pt-6 border-t border-slate-200 dark:border-slate-800' : ''}`}
        >
          {showBothSections && (
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                ഓട്ടോമാറ്റിക് അക്കൗണ്ടിംഗ് ബുക്കുകൾ (Journal, Ledger, Trial Balance, P&amp;L, Balance Sheet)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                മുകളിൽ ചേർത്ത എല്ലാ വരവ്-ചെലവുകളും സ്വയമേവ Double-Entry അക്കൗണ്ടിംഗിൽ പ്രതിഫലിക്കുന്നു.
              </p>
            </div>
          )}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['journal', 'ജേർണൽ (Journal)'],
                ['ledger', 'ലെഡ്ജർ (Ledgers)'],
                ['trial_pl', 'ട്രയൽ ബാലൻസ് & P&L'],
                ['balance_sheet', 'ബാലൻസ് ഷീറ്റ്'],
                ['tally', 'ടാലി & ക്യാഷ് സമ്മറി'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setAccTab(id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                  accTab === id
                    ? 'bg-slate-900 text-white dark:bg-emerald-600'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {accTab === 'journal' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="p-3">തീയതി</th>
                    <th className="p-3">വൗച്ചർ</th>
                    <th className="p-3">ഡെബിറ്റ് (Dr)</th>
                    <th className="p-3">ക്രെഡിറ്റ് (Cr)</th>
                    <th className="p-3">വിവരണം</th>
                    <th className="p-3 text-right">തുക (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {books.journal.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-slate-500 dark:text-slate-400">
                        ഇതുവരെ ജേർണൽ എൻട്രികൾ ഒന്നും രേഖപ്പെടുത്തിയിട്ടില്ല.
                      </td>
                    </tr>
                  ) : (
                    books.journal.map((j) => (
                      <tr key={j.id}>
                        <td className="p-3 font-mono-num whitespace-nowrap">{j.date}</td>
                        <td className="p-3 font-mono-num">{j.voucherNo}</td>
                        <td className="p-3 font-semibold text-emerald-700 dark:text-emerald-400">{j.debitAccount}</td>
                        <td className="p-3 font-semibold text-sky-700 dark:text-sky-400">{j.creditAccount}</td>
                        <td className="p-3 text-slate-600 dark:text-slate-300">{j.narration}</td>
                        <td className="p-3 text-right font-mono-num font-bold">
                          ₹{j.amount.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {accTab === 'ledger' && (
            books.ledgers.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                ഇതുവരെ ലെഡ്ജർ വിവരങ്ങൾ ഒന്നും ലഭ്യമല്ല. വരവ്-ചെലവുകൾ ചേർക്കുമ്പോൾ തനിയെ തയ്യാറാകും.
              </div>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {books.ledgers.map((l) => (
                <div
                  key={l.name}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2 mb-2">
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">{l.name}</div>
                      <div className="text-[11px] text-slate-500">{l.group}</div>
                    </div>
                    <div className="text-xs font-mono-num font-bold text-emerald-600 dark:text-emerald-400">
                      {l.netBalance >= 0
                        ? `Dr ₹${l.netBalance.toLocaleString('en-IN')}`
                        : `Cr ₹${Math.abs(l.netBalance).toLocaleString('en-IN')}`}
                    </div>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {l.postings.map((p, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
                        <span className="truncate">
                          {p.date} · {p.particulars}
                        </span>
                        <span className="font-mono-num shrink-0">
                          {p.debit > 0
                            ? `Dr ₹${p.debit.toLocaleString('en-IN')}`
                            : `Cr ₹${p.credit.toLocaleString('en-IN')}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            )
          )}

          {accTab === 'trial_pl' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
                <div className="p-4 border-b border-slate-200 dark:border-slate-800 font-bold text-sm">
                  ട്രയൽ ബാലൻസ് (Trial Balance)
                </div>
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500">
                    <tr>
                      <th className="p-3 text-left">അക്കൗണ്ട്</th>
                      <th className="p-3 text-right">ഡെബിറ്റ് (₹)</th>
                      <th className="p-3 text-right">ക്രെഡിറ്റ് (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {books.trialBalance.map((row) => (
                      <tr key={row.account}>
                        <td className="p-3">{row.account}</td>
                        <td className="p-3 text-right font-mono-num">
                          {row.debit ? `₹${row.debit.toLocaleString('en-IN')}` : '—'}
                        </td>
                        <td className="p-3 text-right font-mono-num">
                          {row.credit ? `₹${row.credit.toLocaleString('en-IN')}` : '—'}
                        </td>
                      </tr>
                    ))}
                    <tr className="font-bold bg-slate-50 dark:bg-slate-950">
                      <td className="p-3">ആകെ (Total)</td>
                      <td className="p-3 text-right font-mono-num">
                        ₹{books.trialDebitTotal.toLocaleString('en-IN')}
                      </td>
                      <td className="p-3 text-right font-mono-num">
                        ₹{books.trialCreditTotal.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
                <div className="font-bold text-sm border-b border-slate-200 dark:border-slate-800 pb-2">
                  വരവ് & ചെലവ് സ്റ്റേറ്റ്‌മെന്റ് (Income &amp; Expenditure / P&amp;L)
                </div>
                <div>
                  <div className="text-xs font-semibold text-emerald-600 mb-1.5">വരവുകൾ (Income)</div>
                  {books.incomeStatement.incomes.map((inc) => (
                    <div key={inc.head} className="flex justify-between text-xs py-1">
                      <span>{inc.head}</span>
                      <span className="font-mono-num">₹{inc.amount.toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <div className="text-xs font-semibold text-rose-600 mb-1.5">ചെലവുകൾ (Expenses)</div>
                  {books.incomeStatement.expenses.map((exp) => (
                    <div key={exp.head} className="flex justify-between text-xs py-1">
                      <span>{exp.head}</span>
                      <span className="font-mono-num">₹{exp.amount.toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between font-bold text-sm">
                  <span>മിച്ചം / കമ്മി (Net Surplus/Deficit)</span>
                  <span className="font-mono-num text-emerald-600 dark:text-emerald-400">
                    ₹{books.incomeStatement.surplusOrDeficit.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          )}

          {accTab === 'balance_sheet' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
                <div className="font-bold text-sm border-b border-slate-200 dark:border-slate-800 pb-2">
                  ബാധ്യതകളും മൂലധനവും (Liabilities &amp; Capital)
                </div>
                {books.balanceSheet.capitalItems.map((c) => (
                  <div key={c.name} className="flex justify-between text-xs py-1">
                    <span>{c.name}</span>
                    <span className="font-mono-num">₹{c.amount.toLocaleString('en-IN')}</span>
                  </div>
                ))}
                {books.balanceSheet.liabilities.map((l) => (
                  <div key={l.name} className="flex justify-between text-xs py-1">
                    <span>{l.name}</span>
                    <span className="font-mono-num">₹{l.amount.toLocaleString('en-IN')}</span>
                  </div>
                ))}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between font-bold text-sm">
                  <span>ആകെ ബാധ്യത &amp; ഫണ്ട്</span>
                  <span className="font-mono-num">
                    ₹{books.balanceSheet.totalLiabilities.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
                <div className="font-bold text-sm border-b border-slate-200 dark:border-slate-800 pb-2">
                  ആസ്തികൾ (Assets)
                </div>
                {books.balanceSheet.assets.map((a) => (
                  <div key={a.name} className="flex justify-between text-xs py-1">
                    <span>{a.name}</span>
                    <span className="font-mono-num">₹{a.amount.toLocaleString('en-IN')}</span>
                  </div>
                ))}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between font-bold text-sm">
                  <span>ആകെ ആസ്തികൾ</span>
                  <span className="font-mono-num">
                    ₹{books.balanceSheet.totalAssets.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          )}

          {accTab === 'tally' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 text-sm">
              <div className="font-bold">ടാലി വെരിഫിക്കേഷൻ (Double-Entry Tally)</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div>
                  <div className="text-xs text-slate-500">Trial Balance Match</div>
                  <div className="font-mono-num font-bold text-emerald-600 dark:text-emerald-400">
                    Dr ₹{books.trialDebitTotal.toLocaleString('en-IN')} = Cr ₹
                    {books.trialCreditTotal.toLocaleString('en-IN')}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Balance Sheet Match</div>
                  <div className="font-mono-num font-bold text-emerald-600 dark:text-emerald-400">
                    Assets ₹{books.totalAssets.toLocaleString('en-IN')} = Liab+Cap ₹
                    {books.totalLiabilitiesAndCapital.toLocaleString('en-IN')}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">ക്യാഷ് &amp; ബാങ്ക് ടോട്ടൽ</div>
                  <div className="font-mono-num font-bold">
                    ₹{(books.cashBalance + books.bankBalance).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

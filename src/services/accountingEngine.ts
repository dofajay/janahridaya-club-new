import type { AccountEntry } from '../types';

export const INCOME_HEADS = [
  'അംഗത്വ ഫീസ് (Membership Fee)',
  'സംഭാവന (Donations)',
  'മാസവരി (Monthly Subscription)',
  'സ്പോൺസർഷിപ്പ് (Sponsorship)',
  'പരിപാടി / ടിക്കറ്റ് വരുമാനം (Event Income)',
  'പലിശ / മറ്റ് വരവ് (Other Income)',
];

export const EXPENSE_HEADS = [
  'ജീവകാരുണ്യ സഹായം (Charity & Medical)',
  'ആഘോഷ / പരിപാടി ചെലവ് (Events & Celebrations)',
  'പഠന / ലൈബ്രറി ചെലവ് (Study & Library)',
  'കായിക / കല ചെലവ് (Sports & Arts)',
  'പ്രിന്റിംഗ് & സ്റ്റേഷനറി (Stationery)',
  'യാത്ര / ഇന്ധന ചെലവ് (Travel & Logistics)',
  'വൈദ്യുതി / വാടക (Rent & Utilities)',
  'മറ്റ് ചെലവുകൾ (Misc Expense)',
];

export const BS_HEADS: Record<'asset' | 'liability' | 'capital', string[]> = {
  asset: [
    'ക്ലബ്ബ് ഫർണിച്ചർ & ഉപകരണങ്ങൾ (Furniture & Equipment)',
    'സ്പോർട്സ് കിറ്റ് & ലൈബ്രറി ബുക്ക്സ് (Sports & Library Assets)',
    'കംപ്യൂട്ടർ & പ്രൊജക്ടർ (Electronics)',
    'ഫിക്സഡ് ഡിപ്പോസിറ്റ് (Fixed Deposit)',
  ],
  liability: [
    'കടം / വായ്പ (Loans Payable)',
    'നൽകാനുള്ള ബിൽ (Accounts Payable)',
    'മുൻകൂർ ലഭിച്ച തുക (Advance Received)',
  ],
  capital: [
    'ജനറൽ ഫണ്ട് (General Capital Fund)',
    'പ്രത്യേക ജീവകാരുണ്യ ഫണ്ട് (Charity Endowment)',
    'ബിൽഡിംഗ് / വികസന ഫണ്ട് (Development Fund)',
  ],
};

export function inferAccHead(
  entry: Partial<AccountEntry>,
  nature: AccountEntry['entryNature'] = 'operating'
): string {
  const title = String(entry.title || '').toLowerCase();
  if (nature === 'asset') return BS_HEADS.asset[0];
  if (nature === 'liability') return BS_HEADS.liability[0];
  if (nature === 'capital') return BS_HEADS.capital[0];

  if (entry.type === 'income') {
    if (title.includes('member') || title.includes('അംഗ')) return INCOME_HEADS[0];
    if (title.includes('donat') || title.includes('സംഭാവന')) return INCOME_HEADS[1];
    if (title.includes('month') || title.includes('മാസവരി')) return INCOME_HEADS[2];
    if (title.includes('sponsor') || title.includes('സ്പോൺ')) return INCOME_HEADS[3];
    if (title.includes('event') || title.includes('പരിപാടി') || title.includes('ആഘോഷം')) {
      return INCOME_HEADS[4];
    }
    return INCOME_HEADS[1];
  }

  if (title.includes('charit') || title.includes('patient') || title.includes('രോഗി') || title.includes('സഹായ')) {
    return EXPENSE_HEADS[0];
  }
  if (title.includes('event') || title.includes('celebr') || title.includes('ആഘോഷം') || title.includes('പരിപാടി')) {
    return EXPENSE_HEADS[1];
  }
  if (title.includes('book') || title.includes('study') || title.includes('പഠന') || title.includes('ലൈബ്രറി')) {
    return EXPENSE_HEADS[2];
  }
  if (title.includes('sport') || title.includes('art') || title.includes('കല') || title.includes('സ്പോർട്')) {
    return EXPENSE_HEADS[3];
  }
  if (title.includes('print') || title.includes('paper') || title.includes('സ്റ്റേഷ')) {
    return EXPENSE_HEADS[4];
  }
  if (title.includes('rent') || title.includes('bill') || title.includes('വാടക') || title.includes('വൈദ്യുതി')) {
    return EXPENSE_HEADS[6];
  }
  return EXPENSE_HEADS[7];
}

export function safeEvalAmount(expr: string): number | null {
  const sanitized = expr.replace(/[^0-9+\-*/().\s]/g, '').trim();
  if (!sanitized) return null;
  try {
    // Tokenize numbers and + - * / ( ) without eval/Function
    const tokens = sanitized.match(/(\d+(?:\.\d+)?|[+\-*/()])/g);
    if (!tokens || tokens.length === 0) return null;
    let idx = 0;

    const parseExpression = (): number => {
      let left = parseTerm();
      while (idx < tokens.length && (tokens[idx] === '+' || tokens[idx] === '-')) {
        const op = tokens[idx++];
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    };

    const parseTerm = (): number => {
      let left = parseFactor();
      while (idx < tokens.length && (tokens[idx] === '*' || tokens[idx] === '/')) {
        const op = tokens[idx++];
        const right = parseFactor();
        if (op === '/') {
          if (right === 0) throw new Error('Division by zero');
          left = left / right;
        } else {
          left = left * right;
        }
      }
      return left;
    };

    const parseFactor = (): number => {
      const tok = tokens[idx++];
      if (tok === '(') {
        const val = parseExpression();
        if (tokens[idx] === ')') idx++;
        return val;
      }
      if (tok === '-') {
        return -parseFactor();
      }
      const num = Number(tok);
      if (Number.isNaN(num)) throw new Error('Invalid token');
      return num;
    };

    const result = parseExpression();
    if (!Number.isFinite(result)) return null;
    return Math.round(result * 100) / 100;
  } catch {
    return null;
  }
}

export interface JournalRow {
  id: string;
  date: string;
  voucherNo: string;
  debitAccount: string;
  creditAccount: string;
  amount: number;
  narration: string;
  nature: AccountEntry['entryNature'];
  party?: string;
}

export interface LedgerPosting {
  date: string;
  particulars: string;
  voucherNo: string;
  debit: number;
  credit: number;
  runningBalance: number;
}

export interface LedgerAccount {
  name: string;
  group: 'Asset' | 'Liability' | 'Capital' | 'Income' | 'Expense';
  totalDebit: number;
  totalCredit: number;
  netBalance: number; // positive = Dr, negative = Cr
  postings: LedgerPosting[];
}

export interface AccountingBooks {
  totalIncome: number;
  totalExpense: number;
  netSurplus: number;
  cashBalance: number;
  bankBalance: number;
  totalAssets: number;
  totalLiabilitiesAndCapital: number;
  journal: JournalRow[];
  ledgers: LedgerAccount[];
  trialBalance: {
    account: string;
    group: string;
    debit: number;
    credit: number;
  }[];
  trialDebitTotal: number;
  trialCreditTotal: number;
  incomeStatement: {
    incomes: { head: string; amount: number }[];
    expenses: { head: string; amount: number }[];
    totalIncome: number;
    totalExpense: number;
    surplusOrDeficit: number;
  };
  balanceSheet: {
    assets: { name: string; amount: number }[];
    liabilities: { name: string; amount: number }[];
    capitalItems: { name: string; amount: number }[];
    totalAssets: number;
    totalLiabilities: number;
  };
}

export function buildAccountingBooks(entries: AccountEntry[]): AccountingBooks {
  const sorted = [...entries].sort((a, b) => {
    const d = (a.date || '').localeCompare(b.date || '');
    return d !== 0 ? d : (a.createdAt || 0) - (b.createdAt || 0);
  });

  const ledgerMap = new Map<
    string,
    {
      group: LedgerAccount['group'];
      entries: { date: string; particulars: string; voucherNo: string; debit: number; credit: number }[];
    }
  >();

  const ensureLedger = (name: string, group: LedgerAccount['group']) => {
    if (!ledgerMap.has(name)) {
      ledgerMap.set(name, { group, entries: [] });
    }
    return ledgerMap.get(name)!;
  };

  let totalIncome = 0;
  let totalExpense = 0;
  const journal: JournalRow[] = [];

  sorted.forEach((item, index) => {
    const amt = Math.max(0, Number(item.amount) || 0);
    if (amt <= 0) return;

    const nature: AccountEntry['entryNature'] = item.entryNature || 'operating';
    const mode = item.paymentMode || 'cash';
    const modeAcc =
      mode === 'bank'
        ? 'ബാങ്ക് / UPI അക്കൗണ്ട് (Bank A/c)'
        : mode === 'credit'
          ? item.party
            ? `പാർട്ടി: ${item.party} (Receivable/Payable)`
            : 'കടം / ബാക്കി (Credit A/c)'
          : 'ക്യാഷ് ഇൻ ഹാൻഡ് (Cash A/c)';
    const modeGroup: LedgerAccount['group'] =
      mode === 'credit' ? (item.type === 'income' ? 'Asset' : 'Liability') : 'Asset';

    const head = item.accountHead || inferAccHead(item, nature);
    const vNo = item.voucherNo || `JHK-${String(index + 1).padStart(3, '0')}`;
    const dateStr = item.date || new Date().toISOString().slice(0, 10);

    let debitAcc = '';
    let creditAcc = '';
    let headGroup: LedgerAccount['group'] = 'Income';

    if (nature === 'operating') {
      if (item.type === 'income') {
        totalIncome += amt;
        debitAcc = modeAcc;
        creditAcc = head;
        headGroup = 'Income';
        ensureLedger(modeAcc, modeGroup).entries.push({
          date: dateStr,
          particulars: `To ${head}${item.title ? ` (${item.title})` : ''}`,
          voucherNo: vNo,
          debit: amt,
          credit: 0,
        });
        ensureLedger(head, 'Income').entries.push({
          date: dateStr,
          particulars: `By ${modeAcc}${item.title ? ` (${item.title})` : ''}`,
          voucherNo: vNo,
          debit: 0,
          credit: amt,
        });
      } else {
        totalExpense += amt;
        debitAcc = head;
        creditAcc = modeAcc;
        headGroup = 'Expense';
        ensureLedger(head, 'Expense').entries.push({
          date: dateStr,
          particulars: `To ${modeAcc}${item.title ? ` (${item.title})` : ''}`,
          voucherNo: vNo,
          debit: amt,
          credit: 0,
        });
        ensureLedger(modeAcc, modeGroup).entries.push({
          date: dateStr,
          particulars: `By ${head}${item.title ? ` (${item.title})` : ''}`,
          voucherNo: vNo,
          debit: 0,
          credit: amt,
        });
      }
    } else if (nature === 'asset') {
      headGroup = 'Asset';
      if (item.type === 'expense') {
        // Buying asset: Debit Asset, Credit Cash/Bank
        debitAcc = head;
        creditAcc = modeAcc;
        ensureLedger(head, 'Asset').entries.push({
          date: dateStr,
          particulars: `To ${modeAcc} (${item.title})`,
          voucherNo: vNo,
          debit: amt,
          credit: 0,
        });
        ensureLedger(modeAcc, modeGroup).entries.push({
          date: dateStr,
          particulars: `By ${head} (${item.title})`,
          voucherNo: vNo,
          debit: 0,
          credit: amt,
        });
      } else {
        // Selling/disposing asset: Debit Cash/Bank, Credit Asset
        debitAcc = modeAcc;
        creditAcc = head;
        ensureLedger(modeAcc, modeGroup).entries.push({
          date: dateStr,
          particulars: `To ${head} (${item.title})`,
          voucherNo: vNo,
          debit: amt,
          credit: 0,
        });
        ensureLedger(head, 'Asset').entries.push({
          date: dateStr,
          particulars: `By ${modeAcc} (${item.title})`,
          voucherNo: vNo,
          debit: 0,
          credit: amt,
        });
      }
    } else if (nature === 'liability' || nature === 'capital') {
      headGroup = nature === 'liability' ? 'Liability' : 'Capital';
      if (item.type === 'income') {
        // Received loan or capital: Debit Cash/Bank, Credit Liability/Capital
        debitAcc = modeAcc;
        creditAcc = head;
        ensureLedger(modeAcc, modeGroup).entries.push({
          date: dateStr,
          particulars: `To ${head} (${item.title})`,
          voucherNo: vNo,
          debit: amt,
          credit: 0,
        });
        ensureLedger(head, headGroup).entries.push({
          date: dateStr,
          particulars: `By ${modeAcc} (${item.title})`,
          voucherNo: vNo,
          debit: 0,
          credit: amt,
        });
      } else {
        // Repaid loan / capital withdrawal: Debit Liability/Capital, Credit Cash/Bank
        debitAcc = head;
        creditAcc = modeAcc;
        ensureLedger(head, headGroup).entries.push({
          date: dateStr,
          particulars: `To ${modeAcc} (${item.title})`,
          voucherNo: vNo,
          debit: amt,
          credit: 0,
        });
        ensureLedger(modeAcc, modeGroup).entries.push({
          date: dateStr,
          particulars: `By ${head} (${item.title})`,
          voucherNo: vNo,
          debit: 0,
          credit: amt,
        });
      }
    }

    journal.push({
      id: item.id,
      date: dateStr,
      voucherNo: vNo,
      debitAccount: debitAcc,
      creditAccount: creditAcc,
      amount: amt,
      narration: item.title,
      nature,
      party: item.party,
    });
  });

  const ledgers: LedgerAccount[] = [];
  const trialBalance: AccountingBooks['trialBalance'] = [];
  let trialDebitTotal = 0;
  let trialCreditTotal = 0;

  ledgerMap.forEach((val, name) => {
    let run = 0;
    let totDr = 0;
    let totCr = 0;
    const postings: LedgerPosting[] = val.entries.map((e) => {
      totDr += e.debit;
      totCr += e.credit;
      run += e.debit - e.credit;
      return { ...e, runningBalance: run };
    });
    const netBalance = totDr - totCr;
    ledgers.push({
      name,
      group: val.group,
      totalDebit: totDr,
      totalCredit: totCr,
      netBalance,
      postings,
    });
    const drCol = netBalance > 0 ? netBalance : 0;
    const crCol = netBalance < 0 ? Math.abs(netBalance) : 0;
    trialDebitTotal += drCol;
    trialCreditTotal += crCol;
    trialBalance.push({
      account: name,
      group: val.group,
      debit: drCol,
      credit: crCol,
    });
  });

  const cashLedger = ledgers.find((l) => l.name.includes('Cash A/c'));
  const bankLedger = ledgers.find((l) => l.name.includes('Bank A/c'));
  const cashBalance = cashLedger ? cashLedger.netBalance : 0;
  const bankBalance = bankLedger ? bankLedger.netBalance : 0;

  const incomes = ledgers
    .filter((l) => l.group === 'Income')
    .map((l) => ({ head: l.name, amount: Math.max(0, l.totalCredit - l.totalDebit) }));
  const expenses = ledgers
    .filter((l) => l.group === 'Expense')
    .map((l) => ({ head: l.name, amount: Math.max(0, l.totalDebit - l.totalCredit) }));

  const surplusOrDeficit = totalIncome - totalExpense;

  const assets = ledgers
    .filter((l) => l.group === 'Asset' && l.netBalance !== 0)
    .map((l) => ({ name: l.name, amount: l.netBalance }));
  const liabilities = ledgers
    .filter((l) => l.group === 'Liability' && l.netBalance !== 0)
    .map((l) => ({ name: l.name, amount: -l.netBalance }));
  const capitalItems = ledgers
    .filter((l) => l.group === 'Capital' && l.netBalance !== 0)
    .map((l) => ({ name: l.name, amount: -l.netBalance }));

  capitalItems.push({
    name: surplusOrDeficit >= 0 ? 'നടപ്പു വർഷ മിച്ചം (Net Surplus)' : 'നടപ്പു വർഷ കമ്മി (Net Deficit)',
    amount: surplusOrDeficit,
  });

  const totalAssets = assets.reduce((s, x) => s + x.amount, 0);
  const totalLiabilities =
    liabilities.reduce((s, x) => s + x.amount, 0) +
    capitalItems.reduce((s, x) => s + x.amount, 0);

  return {
    totalIncome,
    totalExpense,
    netSurplus: surplusOrDeficit,
    cashBalance,
    bankBalance,
    totalAssets,
    totalLiabilitiesAndCapital: totalLiabilities,
    journal: journal.reverse(),
    ledgers,
    trialBalance,
    trialDebitTotal,
    trialCreditTotal,
    incomeStatement: {
      incomes,
      expenses,
      totalIncome,
      totalExpense,
      surplusOrDeficit,
    },
    balanceSheet: {
      assets,
      liabilities,
      capitalItems,
      totalAssets,
      totalLiabilities,
    },
  };
}

export function exportAccountingCsv(books: AccountingBooks): string {
  const rows = [
    ['Date', 'Voucher', 'Debit Account', 'Credit Account', 'Amount (INR)', 'Narration', 'Nature', 'Party'],
    ...books.journal.map((j) => [
      j.date,
      j.voucherNo,
      j.debitAccount,
      j.creditAccount,
      String(j.amount),
      `"${(j.narration || '').replace(/"/g, '""')}"`,
      j.nature,
      `"${(j.party || '').replace(/"/g, '""')}"`,
    ]),
  ];
  return rows.map((r) => r.join(',')).join('\n');
}

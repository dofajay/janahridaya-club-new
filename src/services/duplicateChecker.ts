import type { ClubState, DuplicateMatch } from '../types';

function normalizeName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export function findDuplicateNames(
  candidateName: string,
  state: ClubState,
  excludeId?: string
): DuplicateMatch[] {
  const target = normalizeName(candidateName);
  if (!target) return [];

  const matches: DuplicateMatch[] = [];

  for (const m of state.members) {
    if (excludeId && m.id === excludeId) continue;
    if (normalizeName(m.name) === target) {
      matches.push({
        source: 'ക്ലബ്ബ് അംഗങ്ങൾ (Members)',
        name: m.name,
        extra: m.memberNo ? `No: ${m.memberNo}` : m.place || undefined,
      });
    }
  }

  for (const c of state.committee) {
    if (excludeId && c.id === excludeId) continue;
    if (normalizeName(c.name) === target) {
      matches.push({
        source: 'ഭരണസമിതി (Committee)',
        name: c.name,
        extra: c.role,
      });
    }
  }

  const wingNames: Record<string, string> = {
    balavedi: 'ബാലവേദി (Bala Vedi)',
    vanithavedi: 'വനിതാ വേദി (Vanitha Vedi)',
    yuvajanavedi: 'യുവജന വേദി (Yuvajana Vedi)',
    vayojana: 'വയോജന പരിപാലനം',
    patients: 'രോഗി പരിപാലനം',
  };

  for (const w of state.wings) {
    if (excludeId && w.id === excludeId) continue;
    if (normalizeName(w.name) === target) {
      const roleLabel = w.roleType === 'office_bearer' ? 'ഭാരവാഹി' : 'അംഗം / മറ്റുള്ളവ';
      matches.push({
        source: `${wingNames[w.wing] || w.wing} · ${roleLabel}`,
        name: w.name,
        extra: w.position || w.category,
      });
    }
  }

  for (const sp of state.sponsors) {
    if (excludeId && sp.id === excludeId) continue;
    if (normalizeName(sp.name) === target) {
      matches.push({
        source: 'സ്പോൺസർ (Sponsors)',
        name: sp.name,
        extra: sp.tier,
      });
    }
  }

  return matches;
}

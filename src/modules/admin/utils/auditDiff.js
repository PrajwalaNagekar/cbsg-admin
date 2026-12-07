const FIELD_LABELS = {
  id: 'ID',
  name: 'Name',
  photo: 'Profile Photo',
  phone: 'Phone Number',
  email: 'Email',
  branchId: 'Branch ID',
  execId: 'Executive ID',
  stage: 'Account Stage',
  kyc: 'KYC Status',
  nominee: 'Nominee Name',
  nomineeRel: 'Nominee Relation',
  referralCode: 'Referral Code',
  address: 'Address',
  pan: 'PAN Number',
  bank: 'Bank Summary',
  joined: 'Joined Date',
  city: 'City',
  state: 'State',
  fathername: "Father's Name",
  dob: 'Date of Birth',
  pincode: 'PIN Code',
  aadhar: 'Aadhaar Number',
  kycDocuments: 'KYC Documents',
  selfieMethod: 'Selfie Method',
  bankName: 'Bank Name',
  bankAccountNumber: 'Bank Account No.',
  ifsc: 'IFSC Code',
  'reports to': 'Reports To',
  balance: 'Balance',
  active: 'Active Status',
  status: 'Status',
  reference: 'Reference',
  type: 'Type',
  amount: 'Amount',
  mode: 'Mode',
  assignedRole: 'Role',
  pageAccess: 'Page Access',
  schemeName: 'Scheme Name',
  minimumInvestmentAmount: 'Min Investment',
  payout: 'Duration (Days)',
  monthlyInterest: 'Monthly Interest (%)',
  message: 'Message',
  reason: 'Reason',
  section: 'KYC Section',
  targetBranchId: 'Destination Branch',
};

const CURRENCY_FIELDS = new Set(['amount', 'minimumInvestmentAmount', 'balance']);
const SENTINEL_EMPTY_PREFIXES = ['status: none', 'role: none', 'scheme: none', 'staff account: previous', 'branch: previous', 'scheme: previous'];

const tryParseJson = (raw) => {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    return null;
  }
};

const isPlainObject = (val) =>
  Boolean(val) && typeof val === 'object' && !Array.isArray(val);

const toTitleCase = (str) =>
  String(str)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim();

export const formatFieldLabel = (key) => {
  if (FIELD_LABELS[key]) return FIELD_LABELS[key];
  if (key.startsWith('kycSections.')) {
    const parts = key.split('.');
    const section = toTitleCase(parts[1] || 'Section');
    return `KYC · ${section}`;
  }
  return toTitleCase(key);
};

export const formatAuditValue = (val, key = '') => {
  if (val === undefined || val === null || val === '') return '—';
  if (Array.isArray(val)) return val.length ? val.join(', ') : 'None';
  if (typeof val === 'boolean') return val ? 'Yes (true)' : 'No (false)';
  if (typeof val === 'number' && CURRENCY_FIELDS.has(key)) {
    return `₹${val.toLocaleString('en-IN')}`;
  }
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(val)) {
    const parsed = new Date(val);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }
  }
  if (typeof val === 'object') return JSON.stringify(val);
  return String(val);
};

const collectObjectDiffs = (beforeObj, afterObj, prefix = '', acc = []) => {
  const keys = new Set([
    ...Object.keys(beforeObj || {}),
    ...Object.keys(afterObj || {}),
  ]);

  for (const key of keys) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    const beforeVal = beforeObj?.[key];
    const afterVal = afterObj?.[key];

    if (isPlainObject(beforeVal) && isPlainObject(afterVal)) {
      collectObjectDiffs(beforeVal, afterVal, fullKey, acc);
      continue;
    }

    if (JSON.stringify(beforeVal) !== JSON.stringify(afterVal)) {
      const kind =
        beforeVal === undefined
          ? 'added'
          : afterVal === undefined
          ? 'removed'
          : 'changed';

      acc.push({
        key: fullKey,
        label: formatFieldLabel(fullKey),
        beforeRaw: beforeVal,
        afterRaw: afterVal,
        before: formatAuditValue(beforeVal, key),
        after: formatAuditValue(afterVal, key),
        kind,
      });
    }
  }

  return acc;
};

const parseSimpleKeyValue = (raw) => {
  if (typeof raw !== 'string') return null;
  const idx = raw.indexOf(':');
  if (idx <= 0) return null;
  return {
    key: raw.slice(0, idx).trim(),
    value: raw.slice(idx + 1).trim(),
  };
};

const buildInlineDisplayChanges = (changes) => {
  const sectionChanges = changes.filter((c) => c.key.startsWith('kycSections.'));
  const regularChanges = changes.filter((c) => !c.key.startsWith('kycSections.'));

  const modifiedRegular = regularChanges.filter((c) => c.kind === 'changed');
  const addedOrRemoved = regularChanges.filter((c) => c.kind !== 'changed');

  const combined = [...modifiedRegular];

  if (sectionChanges.length > 1) {
    const first = sectionChanges[0];
    const allSameTransition = sectionChanges.every(
      (c) => c.before === first.before && c.after === first.after
    );
    if (allSameTransition) {
      combined.push({
        key: 'kycSections',
        label: `KYC Sections (${sectionChanges.length})`,
        before: first.before,
        after: first.after,
        kind: first.kind,
      });
    } else {
      combined.push(...sectionChanges);
    }
  } else {
    combined.push(...sectionChanges);
  }

  combined.push(...addedOrRemoved);
  return combined;
};

const buildFriendlyActionSummary = (log, parsed) => {
  const action = (log.action || '').trim();
  const lower = action.toLowerCase();
  const actor = log.user === 'self' ? 'Customer' : log.user || 'Super Admin';
  const entity = log.entity || 'record';
  const after = parsed.afterJson || {};

  if (lower === 'deposit recorded' || lower === 'upi deposit recorded') {
    const amount = after.amount ? `₹${Number(after.amount).toLocaleString('en-IN')}` : null;
    const mode = after.mode || 'UPI';
    const ref = after.reference || parsed.beforeJson?.reference;
    if (amount) {
      return `${entity} deposited ${amount} via ${mode}${ref ? ` (${ref})` : ''}.`;
    }
    return `${entity} completed a deposit transaction.`;
  }

  if (lower === 'withdrawal recorded') {
    const amount = after.amount ? `₹${Number(after.amount).toLocaleString('en-IN')}` : '';
    return `${entity} recorded a withdrawal${amount ? ` of ${amount}` : ''}.`;
  }

  if (lower === 'kyc approved') {
    return `${actor} approved ${entity}'s complete KYC verification.`;
  }

  if (lower === 'kyc rejected') {
    const reason = after.reason ? ` — Reason: ${after.reason}` : '';
    return `${actor} rejected ${entity}'s KYC verification${reason}.`;
  }

  if (lower === 'kyc section approved') {
    const only = parsed.changes[0];
    const secLabel = only?.label || 'KYC section';
    return `${actor} approved ${secLabel} for ${entity}.`;
  }

  if (lower === 'kyc section rejected') {
    const section = formatFieldLabel(after.section || 'section');
    const reason = after.reason ? ` (${after.reason})` : '';
    return `${actor} rejected ${section} for ${entity}${reason}.`;
  }

  if (lower === 'created branch') {
    const location = [after.city, after.state].filter(Boolean).join(', ');
    return `${actor} created branch "${entity}"${location ? ` in ${location}` : ''}.`;
  }

  if (lower === 'updated branch') {
    const location = [after.city, after.state].filter(Boolean).join(', ');
    return `${actor} updated branch "${entity}"${location ? ` (${location})` : ''}.`;
  }

  if (lower === 'deleted branch') {
    return `${actor} deleted branch "${entity}".`;
  }

  if (lower === 'transferred branch staff') {
    return `${actor} transferred staff from branch "${entity}".`;
  }

  if (lower === 'created staff user') {
    const role = after.assignedRole || 'sub-admin';
    const access = after.pageAccess ? ` · ${after.pageAccess}` : '';
    return `${actor} added staff member "${entity}" (${role}${access}).`;
  }

  if (lower === 'updated staff user') {
    const access = after.pageAccess ? ` (${after.pageAccess})` : '';
    return `${actor} updated permissions/details for "${entity}"${access}.`;
  }

  if (lower === 'toggled staff status') {
    const nextStatus = parsed.changes[0]?.after;
    return `${actor} changed "${entity}" account status${nextStatus ? ` to ${nextStatus}` : ''}.`;
  }

  if (lower === 'deleted staff user') {
    return `${actor} deleted staff user "${entity}".`;
  }

  if (lower === 'configured savings scheme' || lower === 'created savings scheme') {
    const min = after.minimumInvestmentAmount
      ? `Min ₹${Number(after.minimumInvestmentAmount).toLocaleString('en-IN')}`
      : null;
    const rate = after.monthlyInterest !== undefined ? `${after.monthlyInterest}% monthly` : null;
    const details = [min, rate].filter(Boolean).join(' · ');
    return `${actor} set up scheme "${entity}"${details ? ` (${details})` : ''}.`;
  }

  if (lower === 'updated savings scheme') {
    return `${actor} updated savings scheme "${entity}" settings.`;
  }

  return null;
};

const buildSummaryText = (log, parsed) => {
  const friendly = buildFriendlyActionSummary(log, parsed);
  if (friendly) return friendly;

  if (parsed.isUnchanged) {
    return `${log.user} saved ${log.entity} with no value changes.`;
  }

  if (parsed.isJson) {
    const count = parsed.displayChanges.length;
    const topLabels = parsed.displayChanges
      .slice(0, 3)
      .map((c) => c.label)
      .join(', ');
    const suffix = count > 3 ? ` +${count - 3} more` : '';
    return `${count} ${count === 1 ? 'field' : 'fields'} updated (${topLabels}${suffix}).`;
  }

  if (parsed.changes.length === 1) {
    const only = parsed.changes[0];
    const beforeNum = Number(only.beforeRaw);
    const afterNum = Number(only.afterRaw);
    if (
      only.key.toLowerCase() === 'balance' &&
      !Number.isNaN(beforeNum) &&
      !Number.isNaN(afterNum)
    ) {
      const delta = afterNum - beforeNum;
      const sign = delta >= 0 ? '+' : '-';
      return `Balance changed by ${sign}₹${Math.abs(delta).toLocaleString('en-IN')} (₹${beforeNum.toLocaleString('en-IN')} → ₹${afterNum.toLocaleString('en-IN')}).`;
    }
    return `${only.label} changed from "${only.before}" to "${only.after}".`;
  }

  return `${log.action} for ${log.entity}.`;
};

export function parseAuditEntry(log) {
  const rawBefore = String(log.before ?? '').trim();
  const rawAfter = String(log.after ?? '').trim();
  const beforeJson = tryParseJson(rawBefore);
  const afterJson = tryParseJson(rawAfter);

  if (beforeJson || afterJson) {
    const beforeKv = !beforeJson ? parseSimpleKeyValue(rawBefore) : null;
    const afterKv = !afterJson ? parseSimpleKeyValue(rawAfter) : null;

    const isSentinelBefore = SENTINEL_EMPTY_PREFIXES.includes(rawBefore.toLowerCase());
    const normalizedBefore =
      beforeJson ||
      (beforeKv && !isSentinelBefore ? { [beforeKv.key]: beforeKv.value } : {});
    const normalizedAfter =
      afterJson || (afterKv ? { [afterKv.key]: afterKv.value } : {});

    const changes = collectObjectDiffs(normalizedBefore, normalizedAfter);
    const displayChanges = buildInlineDisplayChanges(changes);
    const parsed = {
      isJson: true,
      isUnchanged: changes.length === 0,
      beforeJson: normalizedBefore,
      afterJson: normalizedAfter,
      changes,
      displayChanges,
    };
    return {
      ...parsed,
      summary: buildSummaryText(log, parsed),
    };
  }

  const beforeKv = parseSimpleKeyValue(rawBefore);
  const afterKv = parseSimpleKeyValue(rawAfter);

  if (beforeKv && afterKv && beforeKv.key.toLowerCase() === afterKv.key.toLowerCase()) {
    const isUnchanged = beforeKv.value === afterKv.value;
    const change = {
      key: beforeKv.key,
      label: formatFieldLabel(beforeKv.key),
      beforeRaw: beforeKv.value,
      afterRaw: afterKv.value,
      before: formatAuditValue(beforeKv.value, beforeKv.key),
      after: formatAuditValue(afterKv.value, beforeKv.key),
      kind: isUnchanged ? 'unchanged' : 'changed',
    };
    const parsed = {
      isJson: false,
      isUnchanged,
      beforeJson: null,
      afterJson: null,
      changes: [change],
      displayChanges: [change],
    };
    return {
      ...parsed,
      summary: buildSummaryText(log, parsed),
    };
  }

  const isUnchanged = rawBefore === rawAfter;
  const fallbackChange = {
    key: 'value',
    label: 'Value',
    beforeRaw: log.before,
    afterRaw: log.after,
    before: formatAuditValue(log.before),
    after: formatAuditValue(log.after),
    kind: isUnchanged ? 'unchanged' : 'changed',
  };
  const parsed = {
    isJson: false,
    isUnchanged,
    beforeJson: null,
    afterJson: null,
    changes: [fallbackChange],
    displayChanges: [fallbackChange],
  };
  return {
    ...parsed,
    summary: buildSummaryText(log, parsed),
  };
}

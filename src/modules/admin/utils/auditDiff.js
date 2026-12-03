const FIELD_LABELS = {
  id: 'ID',
  name: 'Customer Name',
  photo: 'Profile Photo',
  phone: 'Phone Number',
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
};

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

export const formatAuditValue = (val) => {
  if (val === undefined || val === null || val === '') return '—';
  if (Array.isArray(val)) return val.length ? val.join(', ') : 'None';
  if (typeof val === 'boolean') return val ? 'Yes (true)' : 'No (false)';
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
        before: formatAuditValue(beforeVal),
        after: formatAuditValue(afterVal),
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

const buildSummaryText = (log, parsed) => {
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

  return `${log.action} on ${log.entity}.`;
};

export function parseAuditEntry(log) {
  const beforeJson = tryParseJson(log.before);
  const afterJson = tryParseJson(log.after);

  if (beforeJson && afterJson) {
    const changes = collectObjectDiffs(beforeJson, afterJson);
    const displayChanges = buildInlineDisplayChanges(changes);
    const parsed = {
      isJson: true,
      isUnchanged: changes.length === 0,
      beforeJson,
      afterJson,
      changes,
      displayChanges,
    };
    return {
      ...parsed,
      summary: buildSummaryText(log, parsed),
    };
  }

  const beforeKv = parseSimpleKeyValue(log.before);
  const afterKv = parseSimpleKeyValue(log.after);

  if (beforeKv && afterKv && beforeKv.key.toLowerCase() === afterKv.key.toLowerCase()) {
    const isUnchanged = beforeKv.value === afterKv.value;
    const change = {
      key: beforeKv.key,
      label: formatFieldLabel(beforeKv.key),
      beforeRaw: beforeKv.value,
      afterRaw: afterKv.value,
      before: formatAuditValue(beforeKv.value),
      after: formatAuditValue(afterKv.value),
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

  const isUnchanged = String(log.before ?? '') === String(log.after ?? '');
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


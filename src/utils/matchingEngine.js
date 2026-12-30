/**
 * MedShield AI — Fuzzy Matching, OCR Field Extraction & Validation Engine
 *
 * Principles enforced from the project report:
 * - Never guess unreadable/missing fields (mark MISSING or AMBIGUOUS).
 * - Preserve leading zeros and meaningful punctuation in batch/licence IDs.
 * - Do not treat missing database records as proof of counterfeiting (UNVERIFIED).
 * - Keep scores clearly informational; never claim certified authenticity.
 */

export const RULE_VERSION = 'rules-v1.0.0';

const MONTH_MAP = {
  jan: 1, january: 1,
  feb: 2, february: 2,
  mar: 3, march: 3,
  apr: 4, april: 4,
  may: 5,
  jun: 6, june: 6,
  jul: 7, july: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10,
  nov: 11, november: 11,
  dec: 12, december: 12
};

export function normalizeText(value) {
  if (!value) return '';
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9\s.+\-%/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * OCR-confusion-tolerant normalization for fuzzy NAME/INGREDIENT matching only.
 * Never use this on batch numbers or licence identifiers!
 */
export function normalizeOcrConfusions(value) {
  return normalizeText(value)
    .replace(/rn/g, 'm')
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/5/g, 's')
    .replace(/\$/g, 's');
}

const OCR_NOISE_WORDS = new Set([
  'tablets', 'tablet', 'tabs', 'tab', 'capsules', 'capsule', 'caps', 'cap',
  'syrup', 'suspension', 'solution', 'injection', 'cream', 'ointment', 'gel',
  'drops', 'each', 'film', 'coated', 'uncoated', 'contains', 'composition',
  'batch', 'expiry', 'date', 'manufacturing', 'manufactured', 'marketed',
  'india', 'limited', 'private', 'pharma', 'pharmaceuticals', 'laboratories',
  'labs', 'store', 'cool', 'place', 'protect', 'light', 'moisture', 'keep',
  'reach', 'children', 'warning', 'schedule', 'prescription', 'drug', 'registered',
  'medical', 'practitioner', 'only', 'retail', 'price', 'inclusive', 'taxes',
  'mrp', 'mfg', 'mfd', 'exp', 'lic', 'dose', 'dosage', 'directed', 'physician',
  'doctor', 'before', 'after', 'use', 'for', 'the', 'and', 'with', 'from', 'not'
]);

/**
 * Extract likely medicine brand/ingredient search terms from raw OCR text
 * (useful for automatic online openFDA / RxNorm fallback when local catalog misses).
 */
export function extractSearchCandidatesFromOcr(rawText) {
  const words = String(rawText || '')
    .split(/[^A-Za-z]+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 5 && !OCR_NOISE_WORDS.has(w.toLowerCase()));

  const unique = [];
  const seen = new Set();
  for (const w of words) {
    const key = w.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(w);
    }
  }
  // Prefer longer chemical/brand-like words first
  unique.sort((a, b) => b.length - a.length);
  return unique.slice(0, 3);
}

export function normalizeIdentifier(value) {
  // Preserve leading zeros and meaningful separators like '-' and '/'
  if (!value) return '';
  return String(value).trim().replace(/\s+/g, '').toUpperCase();
}

export function levenshteinDistance(a, b) {
  const s = a || '';
  const t = b || '';
  if (s === t) return 0;
  if (s.length === 0) return t.length;
  if (t.length === 0) return s.length;

  const prev = new Array(t.length + 1);
  const curr = new Array(t.length + 1);
  for (let j = 0; j <= t.length; j++) prev[j] = j;

  for (let i = 1; i <= s.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= t.length; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= t.length; j++) prev[j] = curr[j];
  }
  return prev[t.length];
}

export function stringSimilarity(a, b) {
  const na = normalizeText(a);
  const nb = normalizeText(b);
  if (!na || !nb) return 0;
  if (na === nb) return 100;

  // Check OCR-confusion-normalized similarity too (e.g., Paracetam0l -> Paracetamol)
  const oa = normalizeOcrConfusions(a);
  const ob = normalizeOcrConfusions(b);
  if (oa && oa === ob) return 96;

  // Substring bonus for partial label queries
  if ((nb.includes(na) || ob.includes(oa)) && na.length >= 3) {
    return Math.min(96, Math.round(78 + (na.length / nb.length) * 20));
  }
  if ((na.includes(nb) || oa.includes(ob)) && nb.length >= 4) {
    return Math.min(94, Math.round(75 + (nb.length / na.length) * 18));
  }

  const distRaw = levenshteinDistance(na, nb);
  const distOcr = levenshteinDistance(oa, ob);
  const dist = Math.min(distRaw, distOcr);
  const maxLen = Math.max(na.length, nb.length);
  const editSim = Math.max(0, Math.round((1 - dist / maxLen) * 100));

  // Token overlap bonus
  const tokensA = new Set(oa.split(' ').filter((w) => w.length > 1));
  const tokensB = new Set(ob.split(' ').filter((w) => w.length > 1));
  if (tokensA.size > 0 && tokensB.size > 0) {
    let overlap = 0;
    tokensA.forEach((tok) => {
      if (tokensB.has(tok)) overlap++;
    });
    const tokenSim = Math.round((overlap / Math.min(tokensA.size, tokensB.size)) * 100);
    return Math.max(editSim, Math.min(95, Math.round(editSim * 0.5 + tokenSim * 0.5)));
  }

  return editSim;
}

/**
 * Conservatively parse medicine label dates.
 * Returns { raw, status: 'VALID' | 'AMBIGUOUS' | 'MISSING', year, month, day, normalized }
 * Month-year labels never invent a day.
 */
export function parseLabelDate(rawValue) {
  if (!rawValue || !String(rawValue).trim()) {
    return { raw: '', status: 'MISSING', normalized: null };
  }
  const raw = String(rawValue).trim();

  // YYYY-MM or YYYY/MM
  let m = raw.match(/\b(20\d{2})[-/.\s](0?[1-9]|1[0-2])\b/);
  if (m && !raw.match(/\b(20\d{2})[-/.](0?[1-9]|1[0-2])[-/.](0?[1-9]|[12]\d|3[01])\b/)) {
    const year = Number(m[1]);
    const month = Number(m[2]);
    return {
      raw,
      status: 'VALID',
      year,
      month,
      day: null,
      normalized: `${year}-${String(month).padStart(2, '0')}`
    };
  }

  // YYYY-MM-DD
  m = raw.match(/\b(20\d{2})[-/.](0?[1-9]|1[0-2])[-/.](0?[1-9]|[12]\d|3[01])\b/);
  if (m) {
    const year = Number(m[1]);
    const month = Number(m[2]);
    const day = Number(m[3]);
    return {
      raw,
      status: 'VALID',
      year,
      month,
      day,
      normalized: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    };
  }

  // MMM YYYY or MMM-YYYY or MMM/YY (e.g., DEC 2027, AUG-26)
  m = raw.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*[-/.,\s']*(20\d{2}|\d{2})\b/i);
  if (m) {
    const month = MONTH_MAP[m[1].toLowerCase()];
    const yStr = m[2];
    const year = yStr.length === 2 ? 2000 + Number(yStr) : Number(yStr);
    if (month && year >= 2000 && year <= 2099) {
      return {
        raw,
        status: 'VALID',
        year,
        month,
        day: null,
        normalized: `${year}-${String(month).padStart(2, '0')}`
      };
    }
  }

  // Check full 3-part DD/MM/YYYY BEFORE 2-part MM/YYYY so 05/04/2026 isn't misread as 04/2026
  m = raw.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](20\d{2})\b/);
  if (m) {
    const p1 = Number(m[1]);
    const p2 = Number(m[2]);
    const year = Number(m[3]);
    if (p1 > 12 && p2 >= 1 && p2 <= 12 && p1 <= 31) {
      return {
        raw,
        status: 'VALID',
        year,
        month: p2,
        day: p1,
        normalized: `${year}-${String(p2).padStart(2, '0')}-${String(p1).padStart(2, '0')}`
      };
    }
    if (p1 >= 1 && p1 <= 12 && p2 >= 1 && p2 <= 12 && p1 !== p2) {
      return {
        raw,
        status: 'AMBIGUOUS',
        normalized: null,
        note: 'Ambiguous day/month order; verify directly on the pack.'
      };
    }
    if (p1 >= 1 && p1 <= 12 && p1 === p2) {
      return {
        raw,
        status: 'VALID',
        year,
        month: p2,
        day: p1,
        normalized: `${year}-${String(p2).padStart(2, '0')}-${String(p1).padStart(2, '0')}`
      };
    }
  }

  // MM/YYYY or MM-YYYY or MM/YY
  m = raw.match(/(?<![\d/.])(0?[1-9]|1[0-2])[-/.\s](20\d{2}|\d{2})\b/);
  if (m) {
    const month = Number(m[1]);
    const yStr = m[2];
    const year = yStr.length === 2 ? 2000 + Number(yStr) : Number(yStr);
    if (year >= 2000 && year <= 2099) {
      return {
        raw,
        status: 'VALID',
        year,
        month,
        day: null,
        normalized: `${year}-${String(month).padStart(2, '0')}`
      };
    }
  }

  return {
    raw,
    status: 'AMBIGUOUS',
    normalized: null,
    note: 'Date format could not be parsed unambiguously.'
  };
}

function compareParsedDates(d1, d2) {
  if (!d1?.year || !d2?.year) return null;
  if (d1.year !== d2.year) return d1.year - d2.year;
  if (d1.month !== d2.month) return d1.month - d2.month;
  if (d1.day != null && d2.day != null) return d1.day - d2.day;
  return 0;
}

/**
 * Extract structured regulatory fields from raw OCR text.
 * Leaves unrecognized fields empty so users are never shown guessed values.
 */
export function extractFieldsFromText(rawText, records = []) {
  const text = String(rawText || '');
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Batch number (preserve leading zeros & punctuation)
  const batchMatch = text.match(
    /\b(?:batch\s*(?:no\.?|num(?:ber)?|#)?|b\.?\s*no\.?|lot\s*(?:no\.?|#)?)\s*[:.\-#]?\s*([A-Z0-9][A-Z0-9\-/]{2,18})\b/i
  );
  const batchNumber = batchMatch ? normalizeIdentifier(batchMatch[1]) : '';

  // Manufacturing date (match 4-digit years before 2-digit years!)
  const dateTokenPattern =
    '(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*[-/.,\\s\']*(?:20\\d{2}|\\d{2})|\\d{1,2}[-/.]\\d{1,2}[-/.]20\\d{2}|20\\d{2}[-/.]\\d{1,2}[-/.]\\d{1,2}|(?:0?[1-9]|1[0-2])[-/.](?:20\\d{2}|\\d{2})|20\\d{2}[-/.](?:0?[1-9]|1[0-2]))';

  const mfgMatch = text.match(
    new RegExp(
      `\\b(?:mfg\\.?|mfd\\.?|manufactured(?:\\s+on)?|date\\s+of\\s+mfg\\.?)\\s*(?:date|dt\\.?)?\\s*[:.\\-]?\\s*(${dateTokenPattern})`,
      'i'
    )
  );
  const mfgDate = mfgMatch ? mfgMatch[1].trim() : '';

  // Expiry date
  const expMatch = text.match(
    new RegExp(
      `\\b(?:exp\\.?|expiry(?:\\s+date)?|use\\s+before|best\\s+before)\\s*(?:date|dt\\.?)?\\s*[:.\\-]?\\s*(${dateTokenPattern})`,
      'i'
    )
  );
  const expDate = expMatch ? expMatch[1].trim() : '';

  // Manufacturing licence number (strict word boundaries to avoid matching inside "Laboratories")
  const licMatch = text.match(
    /\b(?:mfg\.?\s*lic\.?\s*(?:no\.?|#)|m\.?\s*l\.?\s*(?:no\.?|#)|lic(?:ence|ense)\s*(?:no\.?|#))\s*[:.\-#]?\s*([A-Z0-9][A-Z0-9/\-]{3,22})/i
  );
  const licenceNumber = licMatch ? normalizeIdentifier(licMatch[1]) : '';

  // MRP
  const mrpMatch = text.match(
    /(?:m\.?r\.?p\.?|max(?:imum)?\s*retail\s*price)\s*(?:rs\.?|inr|₹)?\s*[:.\-]?\s*(\d{1,5}(?:\.\d{1,2})?)/i
  );
  const mrp = mrpMatch ? mrpMatch[1].trim() : '';

  // Strength detection
  const strengthMatch = text.match(
    /\b(\d+(?:\.\d+)?\s*(?:mg|g|mcg|ml|mL|iu|%|w\/w|w\/v)(?:\s*\/\s*\d*\s*(?:ml|mL|g))?)\b/i
  );
  const strength = strengthMatch ? strengthMatch[1].replace(/\s+/g, ' ').trim() : '';

  // Dosage form detection
  const formKeywords = [
    ['Gastro-resistant Tablet', /gastro[- ]resistant|enteric[- ]coated/i],
    ['Oral Suspension', /oral\s+suspension|suspension/i],
    ['Syrup', /\bsyrup\b/i],
    ['Eye Drops', /eye\s+drops?|ophthalmic/i],
    ['Topical Cream', /\bcream\b|\bointment\b|\bgel\b/i],
    ['Injection', /\binjection\b|\bvial\b|sterile\s+powder/i],
    ['Capsule', /\bcapsules?\b|\bcaps?\b/i],
    ['Tablet', /\btablets?\b|\btabs?\b/i]
  ];
  let dosageForm = '';
  for (const [label, regex] of formKeywords) {
    if (regex.test(text)) {
      dosageForm = label;
      break;
    }
  }

  // Manufacturer hint (look for pharma keywords)
  let manufacturer = '';
  const mfrLabelMatch = text.match(/(?:mfg\.?\s*by|manufactured\s+by|mktd\.?\s*by|marketed\s+by)\s*[:.\-]?\s*([^\n]{3,60})/i);
  if (mfrLabelMatch) {
    manufacturer = mfrLabelMatch[1].trim();
  } else {
    const companyLine = lines.find((l) =>
      /(pharma|laborator|labs|healthcare|ltd\.?|limited|pvt\.?|inc\.?|demo pharma)/i.test(l)
    );
    if (companyLine) manufacturer = companyLine;
  }

  // Candidate medicine name: check high-similarity hits against known catalog first,
  // otherwise leave blank rather than inventing an inaccurate line.
  let medicineName = '';
  let bestScore = 0;
  const fullNorm = normalizeText(text);
  if (fullNorm.length >= 3) {
    for (const rec of records) {
      const candidates = [rec.medicineName, ...(rec.aliases || [])];
      for (const cand of candidates) {
        const nc = normalizeText(cand);
        if (nc.length >= 4 && fullNorm.includes(nc)) {
          const score = 95 + Math.min(5, nc.length / 4);
          if (score > bestScore) {
            bestScore = score;
            medicineName = rec.medicineName;
          }
        }
      }
      if (bestScore < 90) {
        for (const line of lines.slice(0, 12)) {
          if (line.length < 3 || line.length > 55) continue;
          const sim = stringSimilarity(line, rec.medicineName);
          if (sim >= 78 && sim > bestScore) {
            bestScore = sim;
            medicineName = line;
          }
        }
      }
    }
  }

  return {
    medicineName,
    activeIngredient: '',
    strength,
    dosageForm,
    manufacturer,
    batchNumber,
    mfgDate,
    expDate,
    licenceNumber,
    mrp,
    rawText: text
  };
}

/**
 * Validate extracted/entered regulatory fields independently of DB matches.
 */
export function validateFields(fields, referenceDate = new Date()) {
  const checks = [];
  const parsedMfg = parseLabelDate(fields.mfgDate);
  const parsedExp = parseLabelDate(fields.expDate);

  // Batch check
  if (!fields.batchNumber) {
    checks.push({
      id: 'batch',
      label: 'Batch Number',
      status: 'MISSING',
      detail: 'No batch number detected or provided. Retake a close-up of the stamped panel if needed.'
    });
  } else if (!/^[A-Z0-9][A-Z0-9\-/]{2,18}$/i.test(fields.batchNumber.trim())) {
    checks.push({
      id: 'batch',
      label: 'Batch Number',
      status: 'AMBIGUOUS',
      detail: `"${fields.batchNumber}" contains unusual formatting; double-check against the physical pack.`
    });
  } else {
    checks.push({
      id: 'batch',
      label: 'Batch Number',
      status: 'VALID',
      detail: `Captured "${normalizeIdentifier(fields.batchNumber)}" (format plausible; presence alone does not verify authenticity).`
    });
  }

  // MFG date
  if (parsedMfg.status === 'MISSING') {
    checks.push({
      id: 'mfg',
      label: 'Manufacturing Date',
      status: 'MISSING',
      detail: 'Not detected or not entered.'
    });
  } else if (parsedMfg.status === 'AMBIGUOUS') {
    checks.push({
      id: 'mfg',
      label: 'Manufacturing Date',
      status: 'AMBIGUOUS',
      detail: parsedMfg.note || 'Could not interpret date unambiguously.'
    });
  } else {
    checks.push({
      id: 'mfg',
      label: 'Manufacturing Date',
      status: 'VALID',
      detail: `Parsed as ${parsedMfg.normalized}.`
    });
  }

  // EXP date + expiry status
  const today = {
    year: referenceDate.getFullYear(),
    month: referenceDate.getMonth() + 1,
    day: referenceDate.getDate()
  };

  if (parsedExp.status === 'MISSING') {
    checks.push({
      id: 'exp',
      label: 'Expiry Date',
      status: 'MISSING',
      detail: 'Not detected or not entered.'
    });
  } else if (parsedExp.status === 'AMBIGUOUS') {
    checks.push({
      id: 'exp',
      label: 'Expiry Date',
      status: 'AMBIGUOUS',
      detail: parsedExp.note || 'Could not interpret expiry date unambiguously.'
    });
  } else {
    const cmpToday = compareParsedDates(parsedExp, today);
    if (cmpToday !== null && cmpToday < 0) {
      checks.push({
        id: 'exp',
        label: 'Expiry Date',
        status: 'WARNING',
        detail: `Parsed as ${parsedExp.normalized}, which appears to be PAST the current date. Verify with a pharmacist before use.`
      });
    } else {
      checks.push({
        id: 'exp',
        label: 'Expiry Date',
        status: 'VALID',
        detail: `Parsed as ${parsedExp.normalized} (not expired relative to device clock).`
      });
    }
  }

  // Cross-date logic (EXP vs MFG)
  if (parsedMfg.status === 'VALID' && parsedExp.status === 'VALID') {
    const diff = compareParsedDates(parsedExp, parsedMfg);
    if (diff !== null && diff <= 0) {
      checks.push({
        id: 'date_logic',
        label: 'Date Consistency (EXP vs MFG)',
        status: 'INVALID',
        detail: `Expiry (${parsedExp.normalized}) is earlier than or equal to manufacturing date (${parsedMfg.normalized}). Check for OCR error or label anomaly.`
      });
    } else {
      checks.push({
        id: 'date_logic',
        label: 'Date Consistency (EXP vs MFG)',
        status: 'VALID',
        detail: `Expiry (${parsedExp.normalized}) is after manufacturing (${parsedMfg.normalized}).`
      });
    }
  }

  // Licence number
  if (!fields.licenceNumber) {
    checks.push({
      id: 'licence',
      label: 'Mfg. Licence Number',
      status: 'MISSING',
      detail: 'Not detected or not entered.'
    });
  } else if (fields.licenceNumber.trim().length >= 5) {
    checks.push({
      id: 'licence',
      label: 'Mfg. Licence Number',
      status: 'VALID',
      detail: `Captured "${normalizeIdentifier(fields.licenceNumber)}" (cannot be verified against live regulatory registries in this demo).`
    });
  } else {
    checks.push({
      id: 'licence',
      label: 'Mfg. Licence Number',
      status: 'AMBIGUOUS',
      detail: `Short licence text "${fields.licenceNumber}" — confirm directly on the packaging.`
    });
  }

  return {
    checks,
    hasInvalidDate: checks.some((c) => c.id === 'date_logic' && c.status === 'INVALID'),
    isExpired: checks.some((c) => c.id === 'exp' && c.status === 'WARNING')
  };
}

/**
 * Search and evaluate candidate medicine matches.
 * Supports both simple name queries and structured OCR field sets.
 */
export function evaluateMedicineQuery(input, records, options = {}) {
  const {
    dosageFormFilter = 'All forms',
    mode = 'search',
    decodedCodes = [],
    imageWarnings = [],
    ocrConfidence = null
  } = options;

  const queryName = (input.medicineName || '').trim();
  const queryIngredient = (input.activeIngredient || '').trim();
  const queryMfr = (input.manufacturer || '').trim();
  const queryStrength = (input.strength || '').trim();
  const queryForm = (input.dosageForm || '').trim();
  const queryBatch = normalizeIdentifier(input.batchNumber || '');
  const rawText = (input.rawText || '').trim();

  const hasTextEvidence = Boolean(
    queryName || queryIngredient || queryMfr || queryBatch || rawText.length >= 3
  );

  const validation = validateFields(input);
  const warnings = [...imageWarnings];
  const reasons = [];

  if (validation.hasInvalidDate) {
    warnings.push('Date inconsistency detected: expiry date is on or before the manufacturing date.');
  }
  if (validation.isExpired) {
    warnings.push('Entered or extracted expiry date appears to be in the past.');
  }

  if (!hasTextEvidence) {
    return {
      scanId: generateScanId(),
      timestamp: new Date().toISOString(),
      mode,
      ruleVersion: RULE_VERSION,
      overallStatus: 'INSUFFICIENT_EVIDENCE',
      overallLabel: 'Insufficient Information',
      summaryMessage:
        'Not enough readable medicine text was provided to search the reference list. Enter a medicine name/ingredient or upload a clearer photo.',
      matches: [],
      fieldChecks: validation.checks,
      warnings,
      reasons: ['No medicine name, active ingredient, manufacturer, or readable label text detected.'],
      extractedFields: { ...input },
      decodedCodes
    };
  }

  // Score each record
  const scored = records
    .filter((rec) => dosageFormFilter === 'All forms' || rec.dosageForm === dosageFormFilter)
    .map((rec) => {
      const nameCandidates = [rec.medicineName, ...(rec.aliases || [])];
      let nameSim = 0;
      if (queryName) {
        for (const cand of nameCandidates) {
          nameSim = Math.max(nameSim, stringSimilarity(queryName, cand));
        }
      }
      // Also compare OCR-confusion-normalized rawText so "Paracetam0l" or "D010" matches!
      if (!queryName && rawText) {
        const nr = normalizeOcrConfusions(rawText);
        for (const cand of nameCandidates) {
          const nc = normalizeOcrConfusions(cand);
          if (nc.length >= 4 && nr.includes(nc)) {
            nameSim = Math.max(nameSim, 90);
          } else {
            const parts = nc.split(' ').filter((w) => w.length >= 4);
            const hit = parts.filter((w) => nr.includes(w)).length;
            if (parts.length > 0 && hit > 0) {
              nameSim = Math.max(nameSim, Math.round((hit / parts.length) * 80));
            }
          }
        }
      }

      // Active ingredient similarity (can be entered in queryName field too!)
      const ingredientQuery = queryIngredient || queryName;
      let ingredientSim = ingredientQuery
        ? stringSimilarity(ingredientQuery, rec.activeIngredient)
        : 0;
      if (!ingredientQuery && rawText) {
        const nr = normalizeText(rawText);
        const ingTokens = normalizeText(rec.activeIngredient)
          .split(/[+\s]+/)
          .filter((w) => w.length >= 5);
        if (ingTokens.some((t) => nr.includes(t))) {
          ingredientSim = Math.max(ingredientSim, 76);
        }
      }

      const mfrSim = queryMfr ? stringSimilarity(queryMfr, rec.manufacturer) : null;

      // Strength check
      let strengthStatus = 'NOT_PROVIDED';
      if (queryStrength) {
        const qs = normalizeText(queryStrength).replace(/\s+/g, '');
        const rs = normalizeText(rec.strength).replace(/\s+/g, '');
        if (rs.includes(qs) || qs.includes(rs.split('(')[0])) {
          strengthStatus = 'EXACT MATCH';
        } else {
          strengthStatus = 'MISMATCH';
        }
      }

      // Dosage form check
      let formStatus = 'NOT_PROVIDED';
      if (queryForm) {
        if (normalizeText(queryForm) === normalizeText(rec.dosageForm)) {
          formStatus = 'EXACT MATCH';
        } else if (
          normalizeText(rec.dosageForm).includes(normalizeText(queryForm)) ||
          normalizeText(queryForm).includes(normalizeText(rec.dosageForm))
        ) {
          formStatus = 'PROBABLE MATCH';
        } else {
          formStatus = 'MISMATCH';
        }
      }

      // Batch format & sample check
      let batchStatus = 'NOT_PROVIDED';
      if (queryBatch) {
        if (rec.sampleBatches?.some((b) => normalizeIdentifier(b) === queryBatch)) {
          batchStatus = 'EXACT MATCH';
        } else if (rec.batchPattern && rec.batchPattern.test(queryBatch)) {
          batchStatus = 'FORMAT_OK_UNVERIFIED';
        } else {
          batchStatus = 'MISMATCH';
        }
      }

      // Combine into transparent text-similarity score (weighted dynamically by available fields)
      const primarySim = Math.max(nameSim, ingredientSim);
      let weightedSum = primarySim * 0.65;
      let totalWeight = 0.65;

      if (mfrSim !== null) {
        weightedSum += mfrSim * 0.2;
        totalWeight += 0.2;
      }
      if (strengthStatus !== 'NOT_PROVIDED') {
        weightedSum += (strengthStatus === 'EXACT MATCH' ? 100 : 15) * 0.1;
        totalWeight += 0.1;
      }
      if (formStatus !== 'NOT_PROVIDED') {
        const fv = formStatus === 'EXACT MATCH' ? 100 : formStatus === 'PROBABLE MATCH' ? 75 : 20;
        weightedSum += fv * 0.05;
        totalWeight += 0.05;
      }

      const similarityScore = Math.round(weightedSum / totalWeight);

      const fieldComparisons = [];
      if (queryName || rawText) {
        fieldComparisons.push({
          field: 'Medicine Name',
          status: nameSim >= 90 ? 'EXACT MATCH' : nameSim >= 65 ? 'PROBABLE MATCH' : 'MISMATCH',
          score: nameSim,
          detail: nameSim >= 65 ? `Matched against "${rec.medicineName}"` : 'Low similarity with brand name/aliases'
        });
      }
      if (queryIngredient || ingredientSim >= 55) {
        fieldComparisons.push({
          field: 'Active Ingredient',
          status:
            ingredientSim >= 85
              ? 'EXACT MATCH'
              : ingredientSim >= 60
              ? 'PROBABLE MATCH'
              : 'LOW MATCH',
          score: ingredientSim,
          detail: rec.activeIngredient
        });
      }
      if (mfrSim !== null) {
        fieldComparisons.push({
          field: 'Manufacturer',
          status: mfrSim >= 85 ? 'EXACT MATCH' : mfrSim >= 60 ? 'PROBABLE MATCH' : 'MISMATCH',
          score: mfrSim,
          detail:
            mfrSim >= 60
              ? `Similar to "${rec.manufacturer}"`
              : `Entered "${queryMfr}" differs from reference "${rec.manufacturer}"`
        });
      }
      if (strengthStatus !== 'NOT_PROVIDED') {
        fieldComparisons.push({
          field: 'Strength',
          status: strengthStatus,
          detail:
            strengthStatus === 'EXACT MATCH'
              ? `Matches reference strength (${rec.strength})`
              : `Entered "${queryStrength}" differs from reference (${rec.strength})`
        });
      }
      if (formStatus !== 'NOT_PROVIDED') {
        fieldComparisons.push({
          field: 'Dosage Form',
          status: formStatus,
          detail:
            formStatus === 'MISMATCH'
              ? `Entered "${queryForm}" differs from reference (${rec.dosageForm})`
              : `Reference form: ${rec.dosageForm}`
        });
      }
      if (batchStatus !== 'NOT_PROVIDED') {
        fieldComparisons.push({
          field: 'Batch Number',
          status:
            batchStatus === 'EXACT MATCH'
              ? 'EXACT MATCH'
              : batchStatus === 'FORMAT_OK_UNVERIFIED'
              ? 'UNVERIFIED'
              : 'MISMATCH',
          detail:
            batchStatus === 'EXACT MATCH'
              ? `Matches sample batch recorded in this demo entry.`
              : batchStatus === 'FORMAT_OK_UNVERIFIED'
              ? `Matches expected pattern (${rec.batchFormatLabel}), but batch authenticity cannot be verified offline.`
              : `Does not match expected format (${rec.batchFormatLabel}).`
        });
      }

      const matchTier =
        similarityScore >= 85
          ? 'HIGH_TEXT_MATCH'
          : similarityScore >= 58
          ? 'PROBABLE_MATCH'
          : 'WEAK_MATCH';

      const hasMismatch =
        (mfrSim !== null && mfrSim < 55) ||
        strengthStatus === 'MISMATCH' ||
        formStatus === 'MISMATCH' ||
        batchStatus === 'MISMATCH';

      return {
        record: rec,
        similarityScore,
        nameSim,
        ingredientSim,
        mfrSim,
        matchTier,
        hasMismatch,
        fieldComparisons
      };
    })
    .filter((item) => item.similarityScore >= 50 || item.nameSim >= 55 || item.ingredientSim >= 55)
    .sort((a, b) => b.similarityScore - a.similarityScore)
    .slice(0, 6);

  const top = scored[0] || null;
  let overallStatus = 'UNVERIFIED';
  let overallLabel = 'No Reference Match Found (Unverified)';
  let summaryMessage =
    'No matching entry was found in this demonstration reference list. Absence from this sample list does NOT mean a medicine is counterfeit—please verify with a pharmacist.';

  if (top) {
    if (validation.hasInvalidDate || validation.isExpired || top.hasMismatch) {
      overallStatus = 'SUSPICIOUS_CHECK_REQUIRED';
      overallLabel = 'Discrepancy / Review Required';
      summaryMessage =
        'One or more entered or extracted details conflicted with reference info or date rules. Do not rely on this result—have a pharmacist inspect the physical packaging.';
      if (top.hasMismatch) {
        reasons.push('A manufacturer, strength, dosage form, or batch format did not align with the closest reference entry.');
      }
    } else {
      overallStatus = 'MATCH_REVIEW_REQUIRED';
      overallLabel = 'Possible Match — Verification Needed';
      summaryMessage =
        'Possible match(es) found in the demonstration reference list. Text similarity alone cannot confirm authenticity or chemical contents—always verify with a pharmacist.';
      reasons.push(
        `Closest reference text match: "${top.record.medicineName}" (${top.similarityScore}/100 text similarity, informational only).`
      );
    }

    if (scored.length > 1) {
      reasons.push(`${scored.length} possible matches found—check strength and dosage form carefully.`);
    }
    if (top.record.recordType === 'synthetic' || top.record.recordType === 'demo') {
      reasons.push('Matched entry is a demonstration/synthetic record, not an official regulatory registry entry.');
    }
  } else {
    reasons.push('No record in the demonstration catalog exceeded the minimum similarity threshold.');
  }

  // Note missing OCR fields if in scan mode
  const missingFields = validation.checks
    .filter((c) => c.status === 'MISSING')
    .map((c) => c.label);
  if (mode === 'scan' && missingFields.length > 0) {
    reasons.push(`Not reliably extracted from image: ${missingFields.join(', ')}.`);
  }

  return {
    scanId: generateScanId(),
    timestamp: new Date().toISOString(),
    mode,
    ruleVersion: RULE_VERSION,
    overallStatus,
    overallLabel,
    summaryMessage,
    matches: scored,
    fieldChecks: validation.checks,
    warnings,
    reasons,
    extractedFields: { ...input },
    decodedCodes,
    ocrConfidence
  };
}

export function generateScanId() {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}${String(
    now.getMinutes()
  ).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `MS-${stamp}-${rand}`;
}

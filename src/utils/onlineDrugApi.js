/**
 * Browser-side live drug registry lookup using CORS-enabled public APIs:
 *  - NIH RxNorm / RxNav REST API (name normalization & OCR typo matching)
 *  - openFDA Drug Label API (US SPL identifying info; NO dosage/treatment advice)
 *
 * Always tags results with external source + US-registry caveat and handles
 * offline / rate-limit / timeout failures gracefully.
 */

const RXNAV_BASE = 'https://rxnav.nlm.nih.gov/REST';
const OPENFDA_BASE = 'https://api.fda.gov/drug/label.json';

const INTL_SYNONYMS = {
  paracetamol: 'acetaminophen',
  salbutamol: 'albuterol',
  adrenaline: 'epinephrine',
  noradrenaline: 'norepinephrine',
  lignocaine: 'lidocaine',
  frusemide: 'furosemide'
};

function expandSynonym(term) {
  const clean = String(term || '').trim();
  const key = clean.toLowerCase();
  return INTL_SYNONYMS[key] || clean;
}

function sanitizeFdaTerm(term) {
  return String(term || '')
    .replace(/[^a-zA-Z0-9\s\-/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchWithTimeout(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, { signal: controller.signal });
    return resp;
  } finally {
    clearTimeout(timer);
  }
}

export async function lookupRxNorm(term, maxEntries = 3) {
  const clean = String(term || '').trim();
  if (!clean) {
    return { ok: true, skipped: true, source: 'NIH RxNorm', matches: [], detail: 'No query term' };
  }
  const expanded = expandSynonym(clean);
  const url = `${RXNAV_BASE}/approximateTerm.json?term=${encodeURIComponent(expanded)}&maxEntries=${maxEntries}`;

  try {
    const resp = await fetchWithTimeout(url);
    if (!resp.ok) {
      return { ok: false, source: 'NIH RxNorm', matches: [], detail: `HTTP ${resp.status}` };
    }
    const data = await resp.json();
    const candidates = data?.approximateGroup?.candidate || [];
    const seen = new Set();
    const matches = [];

    for (const cand of candidates) {
      const rxcui = String(cand?.rxcui || '').trim();
      if (!rxcui || seen.has(rxcui)) continue;
      seen.add(rxcui);

      let canonicalName = cand?.name || '';
      try {
        const pResp = await fetchWithTimeout(`${RXNAV_BASE}/rxcui/${encodeURIComponent(rxcui)}/properties.json`, 5000);
        if (pResp.ok) {
          const pData = await pResp.json();
          canonicalName = pData?.properties?.name || canonicalName;
        }
      } catch {
        // Best-effort name enrichment
      }

      matches.push({
        source: 'NIH RxNorm / RxNav (US)',
        externalId: `RxCUI:${rxcui}`,
        name: canonicalName || `Concept ${rxcui}`,
        activeIngredient: canonicalName || null,
        dosageForm: null,
        manufacturer: null,
        score: Math.min(100, Math.round(Number(cand?.score || 50))),
        url: `https://rxnav.nlm.nih.gov/REST/rxcui/${rxcui}/properties.json`,
        note: 'Terminology match only — does not verify a physical package.'
      });
      if (matches.length >= maxEntries) break;
    }

    const mappedNote = expanded.toLowerCase() !== clean.toLowerCase() ? ` (searched "${expanded}")` : '';
    return {
      ok: true,
      source: 'NIH RxNorm',
      matches,
      detail: `${matches.length} candidate(s) found${mappedNote}`
    };
  } catch (err) {
    return {
      ok: false,
      source: 'NIH RxNorm',
      matches: [],
      detail: err?.name === 'AbortError' ? 'Request timed out' : 'Unable to reach RxNorm (offline or blocked)'
    };
  }
}

export async function lookupOpenFda(term, limit = 3) {
  const expanded = sanitizeFdaTerm(expandSynonym(term));
  if (!expanded) {
    return { ok: true, skipped: true, source: 'openFDA', matches: [], detail: 'No query term' };
  }
  const search = `(openfda.brand_name:"${expanded}"+OR+openfda.generic_name:"${expanded}")`;
  const url = `${OPENFDA_BASE}?search=${search}&limit=${limit}`;

  try {
    const resp = await fetchWithTimeout(url);
    if (resp.status === 404) {
      return { ok: true, source: 'openFDA', matches: [], detail: 'No matching US FDA label found' };
    }
    if (!resp.ok) {
      return { ok: false, source: 'openFDA', matches: [], detail: `HTTP ${resp.status}` };
    }
    const data = await resp.json();
    const results = data?.results || [];

    const matches = results.map((item) => {
      const ofda = item?.openfda || {};
      const brand = ofda.brand_name?.[0] || null;
      const generic = ofda.generic_name?.[0] || null;
      const mfr = ofda.manufacturer_name?.[0] || null;
      const substance = ofda.substance_name?.slice(0, 3).join(', ') || generic;
      const form = ofda.dosage_form?.[0] || ofda.route?.[0] || ofda.product_type?.[0] || null;
      const ndc = ofda.product_ndc?.[0] || null;
      const setId = item?.set_id || ofda.spl_set_id?.[0] || null;

      return {
        source: 'openFDA Drug Label (US FDA)',
        externalId: ndc ? `NDC:${ndc}` : setId ? `SPL:${setId}` : null,
        name: brand || generic || 'Unnamed US label',
        activeIngredient: substance,
        dosageForm: form,
        manufacturer: mfr,
        score: null,
        url: setId ? `https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${setId}` : null,
        note: 'US FDA label record only; Indian/non-US commercial packaging may differ.'
      };
    });

    return {
      ok: true,
      source: 'openFDA',
      matches,
      detail: `${matches.length} US label(s) found`
    };
  } catch (err) {
    return {
      ok: false,
      source: 'openFDA',
      matches: [],
      detail: err?.name === 'AbortError' ? 'Request timed out' : 'Unable to reach openFDA (offline or blocked)'
    };
  }
}

export async function lookupExternalRegistries(term) {
  const [rx, fda] = await Promise.all([lookupRxNorm(term, 3), lookupOpenFda(term, 3)]);
  return {
    queriedTerm: term,
    checkedAt: new Date().toISOString(),
    rxnorm: rx,
    openfda: fda,
    totalMatches: (rx.matches?.length || 0) + (fda.matches?.length || 0)
  };
}

/**
 * Browser-side multi-source global drug lookup using CORS-enabled public APIs:
 *  1. NIH RxNorm / RxNav REST API (name normalization & OCR typo matching — US)
 *  2. openFDA Drug Label API (US FDA structured labels; NO dosage/treatment advice)
 *  3. Wikipedia / Wikimedia REST API (global brand coverage including Indian/EU/UK brands
 *     such as Saridon, Panadol, Nurofen, Meftal-Spas, etc.)
 *
 * Honesty & Safety Rules:
 * - Always tag each result with its exact source (US FDA vs NIH RxNorm vs Wikipedia).
 * - External web encyclopedic matches are NOT official drug registries and CANNOT
 *   verify physical packaging or chemical composition.
 * - Never generate dosage instructions or treatment changes.
 */

const RXNAV_BASE = 'https://rxnav.nlm.nih.gov/REST';
const OPENFDA_BASE = 'https://api.fda.gov/drug/label.json';
const WIKI_API_BASE = 'https://en.wikipedia.org/w/api.php';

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

function stripHtml(text) {
  return String(text || '')
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&#039;/g, "'")
    .trim();
}

async function fetchWithTimeout(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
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
        const pResp = await fetchWithTimeout(
          `${RXNAV_BASE}/rxcui/${encodeURIComponent(rxcui)}/properties.json`,
          5000
        );
        if (pResp.ok) {
          const pData = await pResp.json();
          canonicalName = pData?.properties?.name || canonicalName;
        }
      } catch {
        // Best-effort canonical name fetch
      }

      matches.push({
        source: 'NIH RxNorm / RxNav (US)',
        badge: 'RxNorm',
        externalId: `RxCUI:${rxcui}`,
        name: canonicalName || `Concept ${rxcui}`,
        activeIngredient: canonicalName || null,
        dosageForm: null,
        manufacturer: null,
        description: null,
        score: Math.min(100, Math.round(Number(cand?.score || 50))),
        url: `https://rxnav.nlm.nih.gov/REST/rxcui/${rxcui}/properties.json`,
        note: 'US terminology match only — does not verify a physical package.'
      });
      if (matches.length >= maxEntries) break;
    }

    const mappedNote =
      expanded.toLowerCase() !== clean.toLowerCase() ? ` (searched "${expanded}")` : '';
    return {
      ok: true,
      source: 'NIH RxNorm',
      matches,
      detail: `${matches.length} candidate(s)${mappedNote}`
    };
  } catch (err) {
    return {
      ok: false,
      source: 'NIH RxNorm',
      matches: [],
      detail: err?.name === 'AbortError' ? 'Timed out' : 'Unreachable (offline or blocked)'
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
      return { ok: true, source: 'openFDA', matches: [], detail: 'No US label match' };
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
        badge: 'openFDA',
        externalId: ndc ? `NDC:${ndc}` : setId ? `SPL:${setId}` : null,
        name: brand || generic || 'Unnamed US label',
        activeIngredient: substance,
        dosageForm: form,
        manufacturer: mfr,
        description: null,
        score: null,
        url: setId ? `https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${setId}` : null,
        note: 'US FDA label record only; non-US packaging may differ.'
      };
    });

    return {
      ok: true,
      source: 'openFDA',
      matches,
      detail: `${matches.length} US label(s)`
    };
  } catch (err) {
    return {
      ok: false,
      source: 'openFDA',
      matches: [],
      detail: err?.name === 'AbortError' ? 'Timed out' : 'Unreachable (offline or blocked)'
    };
  }
}

/**
 * Global brand/drug lookup using Wikipedia's free CORS-enabled MediaWiki API (`origin=*`).
 * Covers thousands of international brands (Indian, UK, EU, Asian, US) that US-only APIs miss.
 * Filtered with medication keywords to minimize unrelated articles.
 */
export async function lookupGlobalWikipedia(term, limit = 2) {
  const clean = String(term || '').trim();
  if (!clean || clean.length < 3) {
    return { ok: true, skipped: true, source: 'Global Reference', matches: [], detail: 'No query term' };
  }

  const medSearch = `${clean} medicine OR drug OR medication OR tablet`;
  const url = `${WIKI_API_BASE}?action=query&list=search&srsearch=${encodeURIComponent(
    medSearch
  )}&srlimit=5&format=json&origin=*`;

  try {
    const resp = await fetchWithTimeout(url);
    if (!resp.ok) {
      return { ok: false, source: 'Global Reference', matches: [], detail: `HTTP ${resp.status}` };
    }
    const data = await resp.json();
    const hits = data?.query?.search || [];

    const medKeywords =
      /(drug|medicine|medication|tablet|capsule|syrup|analgesic|antibiotic|antacid|painkiller|brand|pharma|mg|paracetamol|acetaminophen|ibuprofen|aspirin|treatment|used to treat|anti-inflammatory|antihistamine|vaccine|insulin|vitamin|inject)/i;

    const cleanLower = clean.toLowerCase();
    const matches = [];
    for (const h of hits) {
      const title = String(h?.title || '').trim();
      const snippet = stripHtml(h?.snippet || '');
      const titleMatch = title.toLowerCase().includes(cleanLower);
      const isMed = medKeywords.test(`${title} ${snippet}`);
      if (!isMed && !titleMatch) continue;

      matches.push({
        source: 'Global Reference (Wikipedia — non-official)',
        badge: 'Global Web',
        externalId: `Wiki:${h.pageid}`,
        name: title,
        activeIngredient: null,
        dosageForm: null,
        manufacturer: null,
        description: snippet ? `${snippet}…` : 'General reference entry found online.',
        score: null,
        url: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/\s+/g, '_'))}`,
        note: 'Encyclopedic global reference only — NOT an official drug registry. Verify with a pharmacist.'
      });
      if (matches.length >= limit) break;
    }

    return {
      ok: true,
      source: 'Global Reference',
      matches,
      detail: `${matches.length} global entry(ies)`
    };
  } catch (err) {
    return {
      ok: false,
      source: 'Global Reference',
      matches: [],
      detail: err?.name === 'AbortError' ? 'Timed out' : 'Unreachable (offline or blocked)'
    };
  }
}

export async function lookupExternalRegistries(term) {
  const [rx, fda, global] = await Promise.all([
    lookupRxNorm(term, 3),
    lookupOpenFda(term, 3),
    lookupGlobalWikipedia(term, 2)
  ]);

  return {
    queriedTerm: term,
    checkedAt: new Date().toISOString(),
    rxnorm: rx,
    openfda: fda,
    global,
    totalMatches:
      (rx.matches?.length || 0) + (fda.matches?.length || 0) + (global.matches?.length || 0)
  };
}

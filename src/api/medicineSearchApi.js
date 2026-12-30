// =========================================================================
// 1. API BASE URL — loaded from .env (or replace fallback string directly)
// =========================================================================
export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '');

// =========================================================================
// 2. AUTHENTICATION TOKEN — optional (Bearer token or X-API-Key)
//    NEVER put secret admin keys into public VITE_* variables!
// =========================================================================
const API_TOKEN = import.meta.env.VITE_API_TOKEN || '';

const REQUEST_TIMEOUT_MS = 8000;

/**
 * Maps varying backend JSON field names into one consistent UI shape.
 * Matches MedicineCloudAPI (`GET /api/v1/medicines?q=...`) AND generic REST APIs.
 */
function mapApiMedicine(raw) {
  return {
    id:
      raw.id ??
      raw.medicine_id ??
      raw.product_identifier ??
      `${raw.brand_name || raw.name || 'med'}-${Math.random().toString(36).slice(2, 8)}`,
    name: raw.brand_name ?? raw.name ?? 'Unnamed Medicine',
    genericName: raw.generic_name ?? raw.active_ingredient ?? null,
    activeIngredient: raw.active_ingredient ?? raw.generic_name ?? null,
    description: raw.description ?? raw.composition ?? null,
    strength: raw.strength ?? null,
    dosageForm: raw.dosage_form ?? raw.form ?? null,
    dosageInfo: raw.dosage_info ?? raw.dosage_information ?? null,
    manufacturer: raw.manufacturer ?? null,
    country: raw.country ?? null,
    packSize: raw.pack_size ?? null,
    availability:
      raw.availability ??
      (typeof raw.in_stock === 'boolean' ? (raw.in_stock ? 'In stock' : 'Out of stock') : null),
    source: raw.source ?? 'Live Backend API',
    isVerified: Boolean(raw.is_verified),
    lastVerified: raw.last_verified ?? null
  };
}

/**
 * Search medicines directly on the live server API (NO local demo fallback).
 */
export async function searchMedicinesFromApi(searchTerm, { signal, token, baseUrl } = {}) {
  const cleanTerm = String(searchTerm || '').trim();
  if (!cleanTerm) {
    return { ok: true, items: [] };
  }

  const rootUrl = (baseUrl || API_BASE_URL).replace(/\/+$/, '');
  const url = `${rootUrl}/api/v1/medicines?q=${encodeURIComponent(cleanTerm)}&limit=20`;

  const timeoutController = new AbortController();
  const timeoutId = setTimeout(() => timeoutController.abort('timeout'), REQUEST_TIMEOUT_MS);

  const onExternalAbort = () => timeoutController.abort('cancelled');
  signal?.addEventListener('abort', onExternalAbort, { once: true });

  const headers = { Accept: 'application/json' };
  const authValue = token || API_TOKEN;
  if (authValue) {
    headers.Authorization = `Bearer ${authValue}`;
  }

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers,
      signal: timeoutController.signal
    });

    if (!response.ok) {
      let detail = `Server returned HTTP ${response.status}.`;
      try {
        const errBody = await response.json();
        if (errBody?.detail) detail = String(errBody.detail);
      } catch {
        // Response body was not JSON
      }

      if (response.status === 401 || response.status === 403) {
        return {
          ok: false,
          errorType: 'auth',
          message: `Authentication failed (${response.status}): ${detail}`
        };
      }
      return { ok: false, errorType: 'http', message: detail };
    }

    const payload = await response.json();
    const rows = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.results)
      ? payload.results
      : Array.isArray(payload?.items)
      ? payload.items
      : [];

    return { ok: true, items: rows.map(mapApiMedicine) };
  } catch (err) {
    if (timeoutController.signal.reason === 'cancelled') {
      return { ok: false, errorType: 'cancelled', message: 'Request superseded by newer search.' };
    }
    if (timeoutController.signal.reason === 'timeout' || err?.name === 'AbortError') {
      return {
        ok: false,
        errorType: 'timeout',
        message: `The API took longer than ${REQUEST_TIMEOUT_MS / 1000} seconds to respond. Please try again.`
      };
    }
    return {
      ok: false,
      errorType: 'network',
      message:
        'Could not reach the backend server. Make sure MedicineCloudAPI is running (HTTPS required on GitHub Pages) and CORS allows this origin.'
    };
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onExternalAbort);
  }
}

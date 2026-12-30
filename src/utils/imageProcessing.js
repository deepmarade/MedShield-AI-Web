/**
 * Client-side image validation, quality checks, preprocessing, optional barcode scanning,
 * and dual-pass Tesseract.js OCR wrapper.
 */

import { createWorker } from 'tesseract.js';

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
export const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MIN_RECOMMENDED_DIM = 400;

export function validateImageFile(file) {
  if (!file) {
    return { valid: false, error: 'Please select an image file to continue.' };
  }
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `Unsupported file type (${file.type || 'unknown'}). Please upload a JPG, PNG, or WebP photograph.`
    };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `File is too large (${mb} MB). Maximum allowed size is 10 MB.`
    };
  }
  if (file.size < 1024) {
    return {
      valid: false,
      error: 'This image file appears empty or corrupted. Please choose another photo.'
    };
  }
  return { valid: true };
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode the uploaded image file.'));
    img.src = src;
  });
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read the selected file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Assess image resolution, brightness, glare ratio, and sharpness (Laplacian variance).
 * Generates a contrast-enhanced grayscale copy while preserving the original untouched.
 */
export async function analyzeAndPreprocessImage(originalDataUrl) {
  const img = await loadImageElement(originalDataUrl);
  const origWidth = img.naturalWidth || img.width;
  const origHeight = img.naturalHeight || img.height;

  // Analysis canvas
  const maxAnalysisSide = 640;
  const scaleA = Math.min(1, maxAnalysisSide / Math.max(origWidth, origHeight));
  const aw = Math.max(1, Math.round(origWidth * scaleA));
  const ah = Math.max(1, Math.round(origHeight * scaleA));

  const aCanvas = document.createElement('canvas');
  aCanvas.width = aw;
  aCanvas.height = ah;
  const aCtx = aCanvas.getContext('2d', { willReadFrequently: true });
  aCtx.drawImage(img, 0, 0, aw, ah);
  const aData = aCtx.getImageData(0, 0, aw, ah).data;

  const gray = new Float32Array(aw * ah);
  let sumLum = 0;
  let overexposed = 0;
  let underexposed = 0;
  for (let i = 0; i < aw * ah; i++) {
    const idx = i * 4;
    const lum = 0.299 * aData[idx] + 0.587 * aData[idx + 1] + 0.114 * aData[idx + 2];
    gray[i] = lum;
    sumLum += lum;
    if (lum > 246) overexposed++;
    if (lum < 25) underexposed++;
  }
  const avgBrightness = Math.round(sumLum / (aw * ah));
  const glareRatio = overexposed / (aw * ah);
  const darkRatio = underexposed / (aw * ah);

  let lapSum = 0;
  let lapSqSum = 0;
  let lapCount = 0;
  for (let y = 1; y < ah - 1; y++) {
    for (let x = 1; x < aw - 1; x++) {
      const i = y * aw + x;
      const lap = gray[i - aw] + gray[i + aw] + gray[i - 1] + gray[i + 1] - 4 * gray[i];
      lapSum += lap;
      lapSqSum += lap * lap;
      lapCount++;
    }
  }
  const lapMean = lapCount > 0 ? lapSum / lapCount : 0;
  const blurVariance =
    lapCount > 0 ? Math.max(0, Math.round(lapSqSum / lapCount - lapMean * lapMean)) : 0;

  const warnings = [];
  if (origWidth < MIN_RECOMMENDED_DIM || origHeight < MIN_RECOMMENDED_DIM) {
    warnings.push(
      `Low resolution (${origWidth}×${origHeight} px). Small batch/expiry text may be unreadable—consider retaking closer.`
    );
  }
  if (blurVariance < 55) {
    warnings.push(
      'Image may be blurry or out of focus. Hold the camera steady and tap to focus on the printed text.'
    );
  }
  if (avgBrightness < 65 || darkRatio > 0.35) {
    warnings.push(
      'Image appears dark. Move to even, indirect lighting so small stamped text is visible.'
    );
  }
  if (avgBrightness > 218 || glareRatio > 0.25) {
    warnings.push(
      'Bright glare/reflections detected (common on glossy/foil strips). Tilt the pack slightly to reduce glare.'
    );
  }

  // OCR-enhanced canvas (upscale small images gently, cap large ones at 1600px)
  const maxOcrSide = 1600;
  const targetMax = Math.min(maxOcrSide, Math.max(origWidth, origHeight) < 1000 ? 1280 : maxOcrSide);
  const scaleO = targetMax / Math.max(origWidth, origHeight);
  const ow = Math.max(1, Math.round(origWidth * scaleO));
  const oh = Math.max(1, Math.round(origHeight * scaleO));

  const oCanvas = document.createElement('canvas');
  oCanvas.width = ow;
  oCanvas.height = oh;
  const oCtx = oCanvas.getContext('2d', { willReadFrequently: true });
  oCtx.drawImage(img, 0, 0, ow, oh);
  const imgData = oCtx.getImageData(0, 0, ow, oh);
  const px = imgData.data;

  // Percentile contrast stretch (2%–98%)
  const hist = new Uint32Array(256);
  for (let i = 0; i < px.length; i += 4) {
    const lum = Math.round(0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]);
    hist[lum]++;
  }
  const totalPx = ow * oh;
  let low = 0;
  let high = 255;
  let acc = 0;
  for (let i = 0; i < 256; i++) {
    acc += hist[i];
    if (acc >= totalPx * 0.02) {
      low = i;
      break;
    }
  }
  acc = 0;
  for (let i = 255; i >= 0; i--) {
    acc += hist[i];
    if (acc >= totalPx * 0.02) {
      high = i;
      break;
    }
  }
  const range = Math.max(20, high - low);

  for (let i = 0; i < px.length; i += 4) {
    const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
    const stretched = Math.max(0, Math.min(255, Math.round(((lum - low) / range) * 255)));
    px[i] = stretched;
    px[i + 1] = stretched;
    px[i + 2] = stretched;
  }
  oCtx.putImageData(imgData, 0, 0);

  const enhancedDataUrl = oCanvas.toDataURL('image/png');

  // Resized color copy for fallback OCR pass on colored foil/boxes
  const cCanvas = document.createElement('canvas');
  cCanvas.width = ow;
  cCanvas.height = oh;
  const cCtx = cCanvas.getContext('2d');
  cCtx.drawImage(img, 0, 0, ow, oh);
  const colorResizedDataUrl = cCanvas.toDataURL('image/jpeg', 0.92);

  return {
    width: origWidth,
    height: origHeight,
    avgBrightness,
    blurVariance,
    glarePercent: Math.round(glareRatio * 100),
    qualityOk: warnings.length === 0,
    warnings,
    enhancedDataUrl,
    colorResizedDataUrl
  };
}

/**
 * Optional QR / Barcode detection using the browser's built-in BarcodeDetector API.
 */
export async function detectBarcodesIfSupported(dataUrl) {
  if (typeof window === 'undefined' || !('BarcodeDetector' in window)) {
    return { supported: false, codes: [] };
  }
  try {
    const img = await loadImageElement(dataUrl);
    const detector = new window.BarcodeDetector({
      formats: ['qr_code', 'ean_13', 'ean_8', 'code_128', 'data_matrix']
    });
    const results = await detector.detect(img);
    return {
      supported: true,
      codes: results.map((r) => ({ format: r.format, rawValue: r.rawValue }))
    };
  } catch {
    return { supported: true, codes: [] };
  }
}

/**
 * Dual-pass Tesseract.js OCR:
 *   Pass 1: Contrast-enhanced grayscale copy (great for flat/black-on-white labels)
 *   Pass 2 (only if pass 1 confidence < 48 or sparse text): Original color copy
 *           (often reads colored brand titles on silver/glossy blister packs much better)
 */
export async function runBrowserOcr(enhancedDataUrl, onProgress, fallbackColorUrl = null) {
  let worker = null;
  try {
    onProgress?.({ stage: 'Loading OCR engine (first run may download language data)…', progress: 0.1 });
    worker = await createWorker('eng', 1, {
      logger: (msg) => {
        if (msg.status === 'recognizing text') {
          onProgress?.({
            stage: 'Recognizing printed text on label…',
            progress: Math.min(0.75, 0.25 + (msg.progress || 0) * 0.5)
          });
        } else if (msg.status) {
          onProgress?.({
            stage: `Preparing OCR (${msg.status})…`,
            progress: Math.min(0.25, 0.1 + (msg.progress || 0) * 0.15)
          });
        }
      }
    });

    const first = await worker.recognize(enhancedDataUrl);
    let bestText = (first?.data?.text || '').trim();
    let bestConf = Math.round(first?.data?.confidence || 0);
    let passUsed = 'enhanced_grayscale';

    const alphaCount = (bestText.match(/[A-Za-z]/g) || []).length;
    if (fallbackColorUrl && (bestConf < 48 || alphaCount < 12)) {
      onProgress?.({
        stage: 'Retrying OCR on original color image for better foil/box text…',
        progress: 0.8
      });
      const second = await worker.recognize(fallbackColorUrl);
      const secText = (second?.data?.text || '').trim();
      const secConf = Math.round(second?.data?.confidence || 0);
      const secAlpha = (secText.match(/[A-Za-z]/g) || []).length;

      const score1 = bestConf * Math.log10(alphaCount + 10);
      const score2 = secConf * Math.log10(secAlpha + 10);
      if (score2 > score1) {
        bestText = secText;
        bestConf = secConf;
        passUsed = 'original_color';
      }
    }

    onProgress?.({ stage: 'Parsing medicine label fields…', progress: 1 });
    return {
      ok: true,
      text: bestText,
      confidence: bestConf,
      passUsed
    };
  } catch {
    return {
      ok: false,
      text: '',
      confidence: 0,
      error:
        'The OCR engine could not initialize or process this image (check internet access for first-run language download, or enter the medicine details manually below).'
    };
  } finally {
    if (worker) {
      try {
        await worker.terminate();
      } catch {
        // Ignore cleanup errors
      }
    }
  }
}

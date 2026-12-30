import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Eye,
  ImagePlus,
  Loader2,
  QrCode,
  ScanText,
  Trash2
} from 'lucide-react';
import {
  analyzeAndPreprocessImage,
  detectBarcodesIfSupported,
  readFileAsDataUrl,
  runBrowserOcr,
  validateImageFile
} from '../utils/imageProcessing.js';
import { extractFieldsFromText } from '../utils/matchingEngine.js';

export function PhotoScanPanel({ records, onScanComplete }) {
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const [dragActive, setDragActive] = useState(false);
  const [originalUrl, setOriginalUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [viewMode, setViewMode] = useState('original'); // 'original' | 'enhanced'
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ stage: '', progress: 0 });
  const [errorMsg, setErrorMsg] = useState('');
  const [ocrError, setOcrError] = useState('');
  const [ocrConfidence, setOcrConfidence] = useState(null);
  const [decodedCodes, setDecodedCodes] = useState([]);
  const [barcodeSupported, setBarcodeSupported] = useState(true);
  const [extracted, setExtracted] = useState(null);

  function clearAll() {
    setOriginalUrl('');
    setFileName('');
    setAnalysis(null);
    setViewMode('original');
    setErrorMsg('');
    setOcrError('');
    setOcrConfidence(null);
    setDecodedCodes([]);
    setExtracted(null);
    setProgress({ stage: '', progress: 0 });
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  }

  async function processFile(file) {
    // Clear previous state immediately so stale results are never shown on failure
    setErrorMsg('');
    setOcrError('');
    setAnalysis(null);
    setExtracted(null);
    setDecodedCodes([]);
    setOcrConfidence(null);

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setErrorMsg(validation.error);
      setOriginalUrl('');
      setFileName('');
      return;
    }

    setIsProcessing(true);
    setFileName(file.name);

    try {
      setProgress({ stage: 'Checking image quality and enhancing contrast…', progress: 0.08 });
      const dataUrl = await readFileAsDataUrl(file);
      setOriginalUrl(dataUrl);

      const prep = await analyzeAndPreprocessImage(dataUrl);
      setAnalysis(prep);

      // Optional browser QR/barcode check (runs alongside preprocessing output)
      const codeResult = await detectBarcodesIfSupported(dataUrl);
      setBarcodeSupported(codeResult.supported);
      setDecodedCodes(codeResult.codes);

      // Real client-side dual-pass OCR via Tesseract.js
      const ocrResult = await runBrowserOcr(
        prep.enhancedDataUrl,
        setProgress,
        prep.colorResizedDataUrl
      );
      if (!ocrResult.ok) {
        setOcrError(ocrResult.error);
        setExtracted({
          medicineName: '',
          activeIngredient: '',
          strength: '',
          dosageForm: '',
          manufacturer: '',
          batchNumber: '',
          mfgDate: '',
          expDate: '',
          licenceNumber: '',
          mrp: '',
          rawText: ''
        });
      } else {
        setOcrConfidence(ocrResult.confidence);
        const parsed = extractFieldsFromText(ocrResult.text, records);
        setExtracted(parsed);
        // Automatically submit initial check if text was extracted
        if (parsed.medicineName || parsed.rawText.length >= 4) {
          onScanComplete(parsed, {
            mode: 'scan',
            decodedCodes: codeResult.codes,
            imageWarnings: prep.warnings,
            ocrConfidence: ocrResult.confidence
          });
        }
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Could not process this image. Please try a clearer JPG or PNG photo.');
      setOriginalUrl('');
      setFileName('');
    } finally {
      setIsProcessing(false);
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) processFile(file);
  }

  function updateExtracted(key, value) {
    setExtracted((prev) => ({ ...prev, [key]: value }));
  }

  function handleReVerify(e) {
    e.preventDefault();
    if (!extracted) return;
    onScanComplete(extracted, {
      mode: 'scan',
      decodedCodes,
      imageWarnings: analysis?.warnings || [],
      ocrConfidence
    });
  }

  return (
    <div className="space-y-5">
      {/* Capture guidance shown BEFORE upload (PDF Appendix P) */}
      <div className="rounded-xl border border-brand-200 bg-brand-50/60 px-4 py-3 text-xs leading-relaxed text-brand-950">
        <p className="mb-1.5 font-semibold text-brand-900">Tips for a clearer label scan</p>
        <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          <li>• Use even, indirect light to avoid foil glare.</li>
          <li>• Hold camera parallel to the printed panel.</li>
          <li>• Tap to focus tightly on small text before shooting.</li>
          <li>• Processed locally in your browser — never uploaded.</li>
        </ul>
      </div>

      {/* Upload / Dropzone */}
      <div
        onDragEnter={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`relative rounded-2xl border-2 border-dashed p-6 text-center transition sm:p-8 ${
          dragActive
            ? 'border-brand-600 bg-brand-50'
            : 'border-slate-300 bg-slate-50/60 hover:border-brand-400'
        }`}
      >
        <input
          ref={fileInputRef}
          id="label-photo-upload"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => processFile(e.target.files?.[0])}
          className="sr-only"
        />
        <input
          ref={cameraInputRef}
          id="label-camera-capture"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          onChange={(e) => processFile(e.target.files?.[0])}
          className="sr-only"
        />

        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-700 shadow-sm ring-1 ring-slate-200">
          <ImagePlus className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="text-sm font-semibold text-slate-900">
          Drop a photo of your medicine packaging or label here
        </p>
        <p className="mt-1 text-xs text-slate-600">
          Supports JPG, PNG, or WebP up to 10 MB (strip, carton, or bottle label)
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800 disabled:opacity-60"
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            Choose Image
          </button>
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => cameraInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition hover:bg-slate-50 disabled:opacity-60"
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            Use Camera
          </button>
          {originalUrl && (
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-600 transition hover:border-rose-300 hover:text-rose-700"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Remove
            </button>
          )}
        </div>
      </div>

      {/* File validation error */}
      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <p>{errorMsg}</p>
        </div>
      )}

      {/* OCR Processing progress */}
      {isProcessing && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-brand-200 bg-white p-4 shadow-sm"
        >
          <div className="flex items-center gap-2.5 text-sm font-medium text-slate-900">
            <Loader2 className="h-4 w-4 animate-spin text-brand-700" aria-hidden="true" />
            <span>{progress.stage || 'Processing image…'}</span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-brand-600 transition-all duration-300"
              style={{ width: `${Math.max(8, Math.round(progress.progress * 100))}%` }}
            />
          </div>
        </div>
      )}

      {/* Preview + Quality diagnostics */}
      {originalUrl && analysis && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3.5 py-2">
              <span className="truncate text-xs font-medium text-slate-700">{fileName}</span>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setViewMode('original')}
                  className={`rounded-md px-2.5 py-1 font-medium transition ${
                    viewMode === 'original'
                      ? 'bg-brand-700 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Original
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('enhanced')}
                  className={`rounded-md px-2.5 py-1 font-medium transition ${
                    viewMode === 'enhanced'
                      ? 'bg-brand-700 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  OCR View
                </button>
              </div>
            </div>
            <div className="flex max-h-72 items-center justify-center bg-slate-900/5 p-3">
              <img
                src={viewMode === 'enhanced' ? analysis.enhancedDataUrl : originalUrl}
                alt={
                  viewMode === 'enhanced'
                    ? 'Contrast-enhanced grayscale preview used for OCR'
                    : 'Original uploaded medicine packaging photograph'
                }
                className="max-h-64 rounded-lg object-contain"
              />
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <Eye className="h-4 w-4 text-brand-700" aria-hidden="true" />
                Image Quality Check (advisory)
              </h3>
              {analysis.qualityOk ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Good
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  Review quality
                </span>
              )}
            </div>

            <dl className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-lg bg-slate-50 p-2.5">
                <dt className="text-slate-500">Resolution</dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-800">
                  {analysis.width}×{analysis.height} px
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <dt className="text-slate-500">Sharpness index</dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-800">
                  {analysis.blurVariance} {analysis.blurVariance < 55 ? '(low)' : '(ok)'}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <dt className="text-slate-500">Brightness (0–255)</dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-800">
                  {analysis.avgBrightness}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <dt className="text-slate-500">OCR confidence</dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-800">
                  {ocrConfidence !== null ? `${ocrConfidence}% (raw)` : isProcessing ? 'Running…' : 'N/A'}
                </dd>
              </div>
            </dl>

            {analysis.warnings.length > 0 && (
              <ul className="space-y-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950">
                {analysis.warnings.map((w, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" aria-hidden="true" />
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Barcode / QR summary */}
            <div className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
              <QrCode className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
              <div>
                {decodedCodes.length > 0 ? (
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-900">
                      {decodedCodes.length} barcode/QR code(s) detected:
                    </p>
                    {decodedCodes.map((c, idx) => (
                      <p key={idx} className="break-all font-mono text-[11px] text-slate-700">
                        [{c.format}] {c.rawValue}
                      </p>
                    ))}
                  </div>
                ) : barcodeSupported ? (
                  <span>No barcode or QR code detected in this image.</span>
                ) : (
                  <span>
                    Barcode/QR scanning is not supported by this browser (text OCR still runs normally).
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* OCR Engine Error Notice */}
      {ocrError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <p>{ocrError}</p>
        </div>
      )}

      {/* Editable Extracted Fields Form */}
      {extracted && !isProcessing && (
        <form
          onSubmit={handleReVerify}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <ScanText className="h-4 w-4 text-brand-700" aria-hidden="true" />
                Review Extracted Label Information
              </h3>
              <p className="mt-0.5 text-xs text-slate-600">
                OCR can misread small, curved, or stamped text. Blank fields were{' '}
                <strong>not detected</strong> — fill or correct any field before matching.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="ocr-name" className="mb-1 block text-xs font-medium text-slate-700">
                Medicine Name
              </label>
              <input
                id="ocr-name"
                type="text"
                value={extracted.medicineName}
                onChange={(e) => updateExtracted('medicineName', e.target.value)}
                placeholder="Not detected — type name if visible"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label htmlFor="ocr-mfr" className="mb-1 block text-xs font-medium text-slate-700">
                Manufacturer
              </label>
              <input
                id="ocr-mfr"
                type="text"
                value={extracted.manufacturer}
                onChange={(e) => updateExtracted('manufacturer', e.target.value)}
                placeholder="Not detected"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label htmlFor="ocr-strength" className="mb-1 block text-xs font-medium text-slate-700">
                Strength
              </label>
              <input
                id="ocr-strength"
                type="text"
                value={extracted.strength}
                onChange={(e) => updateExtracted('strength', e.target.value)}
                placeholder="Not detected"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label htmlFor="ocr-form" className="mb-1 block text-xs font-medium text-slate-700">
                Dosage Form
              </label>
              <input
                id="ocr-form"
                type="text"
                value={extracted.dosageForm}
                onChange={(e) => updateExtracted('dosageForm', e.target.value)}
                placeholder="Not detected"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label htmlFor="ocr-batch" className="mb-1 block text-xs font-medium text-slate-700">
                Batch / Lot No.
              </label>
              <input
                id="ocr-batch"
                type="text"
                value={extracted.batchNumber}
                onChange={(e) => updateExtracted('batchNumber', e.target.value)}
                placeholder="Not detected"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label htmlFor="ocr-lic" className="mb-1 block text-xs font-medium text-slate-700">
                Mfg. Licence No.
              </label>
              <input
                id="ocr-lic"
                type="text"
                value={extracted.licenceNumber}
                onChange={(e) => updateExtracted('licenceNumber', e.target.value)}
                placeholder="Not detected"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label htmlFor="ocr-mfg" className="mb-1 block text-xs font-medium text-slate-700">
                Mfg. Date
              </label>
              <input
                id="ocr-mfg"
                type="text"
                value={extracted.mfgDate}
                onChange={(e) => updateExtracted('mfgDate', e.target.value)}
                placeholder="Not detected"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div>
              <label htmlFor="ocr-exp" className="mb-1 block text-xs font-medium text-slate-700">
                Expiry Date
              </label>
              <input
                id="ocr-exp"
                type="text"
                value={extracted.expDate}
                onChange={(e) => updateExtracted('expDate', e.target.value)}
                placeholder="Not detected"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          </div>

          {extracted.rawText && (
            <details className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
              <summary className="cursor-pointer font-medium text-slate-700">
                View raw OCR text ({extracted.rawText.split(/\r?\n/).filter(Boolean).length} lines)
              </summary>
              <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded bg-white p-2.5 font-mono text-[11px] leading-relaxed text-slate-700 ring-1 ring-slate-200">
                {extracted.rawText}
              </pre>
            </details>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Check Matches With These Details
          </button>
        </form>
      )}
    </div>
  );
}

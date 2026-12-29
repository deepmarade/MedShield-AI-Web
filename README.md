# MedShield AI — Medicine Identification & Label Check Website

A clear, accessible web application that helps users identify medicines by **entering a medicine name / active ingredient** or **uploading a photo of its packaging or label**.

> **Important Safety Notice:** This website provides **informational lookup and packaging-text screening only**. Results may be uncertain or incomplete, and **must be verified with a pharmacist or other qualified healthcare professional**. It does **not** verify chemical contents, diagnose conditions, or recommend treatment or dosage changes.

## Features

- **Search by Name or Active Ingredient:** Fuzzy matching (tolerates minor spelling errors), live autocomplete suggestions, dosage form filter, and optional label cross-check fields (manufacturer, batch/lot no., MFG/EXP dates, licence no.).
- **Upload Packaging / Label Photo (Client-Side OCR):**
  - Pre-upload capture guidance (lighting, focus, glare reduction).
  - Validates file type (JPG, PNG, WebP), size (max 10 MB), and decode-ability.
  - Real browser-based Canvas quality checks (resolution, sharpness/blur index, brightness, glare) and grayscale contrast-stretched **OCR View** while preserving the original image untouched.
  - Real client-side OCR via **Tesseract.js** (runs locally in the browser; images are never uploaded to any server).
  - Optional QR/barcode detection using the browser `BarcodeDetector` API when supported.
  - Editable extracted-fields review form — unreadable fields remain blank (**not detected**) instead of being guessed.
- **Accessible Possible Matches & Field Checks:**
  - Displays medicine name, **active ingredient**, **strength**, **dosage form**, manufacturer, pack context, and record provenance (`Demo record` or `Synthetic test`).
  - Uses **icon + text label + color** on every badge (never color alone).
  - Separates exact/probable matches, mismatches, date inconsistencies (e.g., expiry before manufacturing), expired warnings, and `UNVERIFIED` (missing reference record) states.
- **Local History & Export:**
  - Stores recent lookups locally in `localStorage` with one-click Delete / Clear All controls.
  - Downloadable `.txt` summary report and print-friendly layout.
- **Reference Catalog Browser:** Browse all demonstration records plus the 4 fictional synthetic test records (`SYN-001`–`SYN-004`) from the project report Appendix C.

## Running Locally

```bash
cd medshield-web
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

## Note on First-Run OCR

Tesseract.js downloads the English trained language model on first image scan and caches it in the browser. If the device is offline during first run, the app shows a clear error notice and lets you type label details manually alongside the zoomed image preview.

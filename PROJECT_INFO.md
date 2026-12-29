# Medicine Detection Using Computer Vision and OCR Technology

**Application Brand:** MedShield AI  
**Project Domain:** Artificial Intelligence, Machine Learning, Computer Vision  
**Subdomain:** Image Recognition, OCR, Deep Learning  
**Target Platform:** Desktop Application (Python + PySide6 + SQLite) + Current Browser Prototype (React + Vite + Tesseract.js)

## Project Team

- **Project Lead:** Sarangi Milind Patil
- **Team Members:**
  - Dipiksha Mahendra Gole
  - Siddhi Santosh Pagdhare
- **Project Guide (Assistant Professor):** To be assigned

---

## Core Objectives

1. **Identify medicine packaging** (strips, boxes, and bottles) using Computer Vision and OCR.
2. **Detect and retrieve possible medicine matches** for loose tablets and capsules using Deep Learning.

## Project Abstract

The proposed project, *Medicine Detection Using Computer Vision and OCR Technology*, aims to develop an intelligent desktop application capable of detecting and identifying medicine packaging, tablets, and capsules from digital images.

The system integrates computer vision, deep learning, and Optical Character Recognition (OCR) techniques to process medicine images and extract relevant information. Object detection models such as YOLO are used to locate medicine objects, while image classification and similarity-based recognition techniques are used to identify potential pill matches. OCR technologies such as PaddleOCR or EasyOCR extract printed information, including medicine names, composition, strength, and manufacturer details.

The extracted information is matched against a structured medicine database to retrieve corresponding medicine records. The application will provide a graphical user interface for image uploading, detection visualization, OCR results, and medicine information retrieval. It is intended as a research and educational prototype and not as a replacement for professional medicine verification.

---

## Planned Technical Stack (Desktop Application)

| Component | Technology |
|---|---|
| Programming Language | Python |
| Desktop GUI | PySide6 |
| Database | SQLite |
| Preprocessing | OpenCV (resizing, denoising, CLAHE, adaptive thresholding, perspective correction) |
| Object / Text Detection | Ultralytics YOLO |
| Pill Classification / Similarity | MobileNetV3, Siamese / Metric Learning Networks (PyTorch) |
| OCR Engines (compare ≥2) | PaddleOCR, EasyOCR, Tesseract OCR, TrOCR (Hugging Face) |
| Fuzzy Text Matching | SymSpell / RapidFuzz |

## Datasets (Training & Testing)

- **NIH / NLM C3PI / RxIMAGE** — ~4,000 controlled reference + ~133,000 consumer pill images (archived research dataset, not a current drug catalogue)
- **ePillID Benchmark** — ~13,000 images across 4,092 pill types (front/back classes for low-shot metric learning)
- **Pillbox Archive** — additional pill reference archive
- **Kaggle** — Pharmaceutical Drugs & Vitamins Synthetic Images, Drug Detection Dataset (7 Classes, YOLO), Synthetic Medical Prescription OCR (2,000 images), Noisy Medical Document Images
- **Roboflow Universe** — medicine strip, pill detection, medicine box datasets (YOLO/COCO/Pascal VOC)

## Drug Databases & APIs

- **RxNorm / RxNav API (NIH)** — drug name normalization & brand-to-generic mapping
- **openFDA API** — US SPL drug labels, active ingredients, warnings, NDC data
- **DailyMed (NLM)** — detailed US labeling and package information
- **CDSCO (India)** — regulatory notices and Indian context (use a verified Indian product catalogue for local brands)
- **Kaggle Medicine CSVs** — structured offline lookup for SQLite

## Key Research References

- **ePillID Dataset** — Usuyama et al., CVPR Workshops 2020
- **NLM Pill Image Recognition Challenge** — NIH / NLM (`PMC5973812`)
- **A Hybrid Framework for Pill Identification Using CNN and OCR** — Springer (2026; verify details before citing)
- **GitHub Reference** — `David-Magdy/OCR-For-Medical-Prescriptions` (YOLO + TrOCR + SymSpell pipeline)

> **Safety Note:** Never generate dosage instructions or treatment recommendations from OCR output. Always mark results as informational and require verification with a qualified pharmacist or healthcare professional.

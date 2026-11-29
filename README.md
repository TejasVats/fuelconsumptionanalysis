# MoveAI — GPS-Based Vehicle Fuel Consumption & Telematics Analytics

A full-stack telematics analytics platform built to ingest, cleanse, and analyze 24-hour raw GPS and sensor telemetry for commercial vehicle **HR38AF5180** (`2026-11-25` to `2026-11-26`, `Asia/Kolkata`). Rather than relying on naive `end - start` sensor subtractions, the backend applies signal smoothing, anomaly rejection, telemetry gap classification, and refill-event isolation to produce an accurate 24-hour operational report.

---

## Submission Details

* **Candidate Name:** Tejas Vats
* **GitHub Repository:** `https://github.com/TejasVats/fuelconsumptionanalysis`
* **Hosted Frontend Application:** https://fuelconsumptionanalysis.vercel.app/
* **Hosted Backend API:** https://fuelconsumptionanalysis-api.vercel.app/api/analytics
* **Technology Stack:** Node.js, Express, React (Vite), Tailwind CSS, Recharts, Lucide Icons, Vercel
* **Algorithm Explanation:** https://docs.google.com/document/d/1qF-TPaxijHgjhXjd9qQDDPsrlSIMDnvjG0lTL6auHZ4/edit?usp=sharing

---

## 1. Application Architecture & Technology Choices

### System Architecture
```text
┌─────────────────────────┐       HTTPS (api-key)       ┌──────────────────────────────┐
│   MoveAI Upstream API   │ ◄────────────────────────── │   Node.js / Express API      │
│  (Raw 24h GPS Points)   │ ──────────────────────────► │ (fuelconsumptionanalysis-api)│
└─────────────────────────┘          295 Pings          └──────────────┬───────────────┘
                                                                       │
                                                       Cleaned JSON + Warnings + Series
                                                                       │
                                                                       ▼
                                                        ┌──────────────────────────────┐
                                                        │   React + Vite + Recharts    │
                                                        │  (fuelconsumptionanalysis)   │
                                                        └──────────────────────────────┘

# MoveAI — GPS-Based Vehicle Fuel Consumption & Telematics Analytics

A full-stack telematics analytics platform built to ingest, cleanse, and analyze 24-hour raw GPS and sensor telemetry for commercial vehicle **HR38AF5180**. Rather than relying on naive `end - start` sensor subtractions, the backend implements signal-smoothing, anomaly rejection, gap classification, and refill-event isolation to produce an accurate operational report.

---

## 1. System Architecture & Tech Stack

### Architecture Overview
```text
┌─────────────────────────┐       HTTPS (api-key)       ┌──────────────────────────────┐
│   MoveAI Upstream API   │ ◄────────────────────────── │      Node.js / Express       │
│  (Raw 24h GPS Points)   │ ──────────────────────────► │   Telemetry Engine Backend   │
└─────────────────────────┘         ~1,800 Pings        └──────────────┬───────────────┘
                                                                       │
                                                       Cleaned JSON + Warnings + Series
                                                                       │
                                                                       ▼
                                                        ┌──────────────────────────────┐
                                                        │   React + Vite + Recharts    │
                                                        │  Titan Telematics Dashboard  │
                                                        └──────────────────────────────┘

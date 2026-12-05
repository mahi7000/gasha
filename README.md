<div align="center">

<img src="design/gasha_icon.svg" alt="GASHA ጋሻ logo" width="180" />

# GASHA ጋሻ

**Protect your identity. Make your voice heard. Find the support you deserve.**

GASHA (ጋሻ, "shield") is an Amharic-first, mobile-first **Progressive Web App** that helps women in Ethiopia protect themselves online, respond to digital abuse, access support, and stand together through collective advocacy.

</div>

- **Document:** Software Requirements Specification (SRS), v1.1 — Draft for team review
- **Date:** 4 December 2026
- **Tech stack:** Progressive Web App (React + Vite) · Node.js · Supabase (PostgreSQL) · Python (FastAPI)
- **Primary language:** Amharic (ዐማርኛ), with English option

## Product vision

A woman should not have to fight online abuse alone. GASHA connects the full journey:

**Protection → Detection → Reporting → Support → Collective Action**

## Problems addressed

- Limited digital safety awareness (scams, phishing, account takeover, manipulation)
- Difficulty recognizing online abuse: harassment, threats, impersonation, and blackmail
- Complicated reporting: women do not know where to report or how to preserve evidence
- Lack of accessible legal, psychological, and institutional support information
- Isolated voices: similar cases are never connected, so complaints get little attention
- Limited collective pressure on platforms and institutions

## Core modules

| Module | What it does |
| --- | --- |
| **Account & Onboarding (AUTH)** | Phone/email OTP sign-in, optional alias (no real name required), app lock (PIN/WebAuthn) |
| **Safety by Design (SAFE)** | Quick Exit, SOS button, trusted contacts, discreet mode, generic push notifications |
| **Digital Protection (PROT)** | Security Checkup per platform, Safety Score, link & scam checker, impersonation guides |
| **AI Abuse Detection (AI)**** | Paste text or a screenshot; hybrid rules + LLM classifies abuse, severity, explanation, and next steps in Amharic |
| **Confidential Reporting (REP)** | Guided report wizard, encrypted Evidence Vault, reference codes (GSH-2026-XXXXXX), Incident Summary PDF |
| **Dimtsachin (ድምፃችን)** | Moderated, redacted campaigns and petitions with "Stand with her" solidarity voting |
| **Support & Referral (SUP)** | Verified directory of legal aid, counselling, police cyber-crime units, hotlines; "Help me choose" triage |
| **Education (EDU)** | Amharic-first lesson library with audio, quizzes, and offline reading |
| **Notifications (NOTIF)** | Web Push with generic, privacy-preserving texts |
| **Admin & Moderation (ADMIN)** | Moderation queue, petitions, directory and content management, audit log, aggregated analytics only |

**Core principle:** voting is solidarity, not a verdict. Dimtsachin votes express solidarity and a demand for attention — they never determine whether an allegation is true.

## Architecture

| Layer | Technology |
| --- | --- |
| Client | React (Vite, TypeScript) PWA, React Router, Zustand + TanStack Query, i18next, Workbox service worker, Web Crypto, WebAuthn |
| API | Node.js (Fastify/Express, TypeScript), Zod validation |
| Backend-as-a-service | Supabase: PostgreSQL, Auth, Storage, Realtime, RLS, Edge Functions |
| AI microservice | Python 3.11, FastAPI, Pydantic; LLM API + rules engine, Tesseract OCR (amh+eng) |
| Admin web | React + Vite with role-based access |
| DevOps | GitHub Actions, Docker, static HTTPS hosting, Sentry (no PII) |

The PWA talks to Supabase directly for sign-in and RLS-protected reads, and to the Node.js API for all business rules. Only the Node.js API may call the Python AI service (not exposed publicly). The Supabase service-role key lives only on the server.

## Repository layout

```
gasha/
├── apps/
│   ├── web/        # PWA: React + Vite (TypeScript), offline-first
│   └── admin/      # Admin dashboard (moderation, petitions, analytics, audit)
├── services/
│   ├── api/        # Node.js (TypeScript) API
│   └── ai/         # Python FastAPI AI service
├── packages/
│   └── shared/     # Shared TS types, zod schemas, constants
├── supabase/       # Migrations, RLS policies, seed data
├── content/        # Lesson drafts, guides, translations (am/en)
├── design/         # Logo files, palette, brand guide
└── docs/           # SRS, API (OpenAPI), architecture, pitch
```

Current state: `apps/web` (Phase 1 in progress) and `design/` (logo and brand assets).

## Getting started

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm typecheck
pnpm lint
pnpm test
pnpm i18n:check   # fails if am.json and en.json keys differ
```

Mock API is on by default in development (`VITE_USE_MOCKS=true`).

## Brand

- Logo: shield-like circular form with a sunburst of rays and a woman's profile with a leaf; orange-to-pink gradient (#F77448 → #F3625F → #EF3888)
- Primary colour: Magenta Pink `#EF3888`; primary text: Deep Plum `#3A1636`
- Typography: Noto Sans/Serif Ethiopic (Amharic) + Inter/Nunito Sans (Latin), self-hosted WOFF2
- Bottom navigation (5 tabs): Home · AI Check · Report · Dimtsachin · Support

## Roadmap

- **P0 (hackathon demo):** language select, auth, AI Check (text), report wizard + evidence + reference code, Dimtsachin feed with live vote counter and redaction demo, support directory, 5–8 lessons, Quick Exit and SOS
- **P1 (if time):** screenshot OCR, PDF export, Security Checkup with Safety Score, admin moderation queue, petitions, link checker
- **P2 (post-hackathon):** app-level encryption, offline sync, Web Push, discreet mode, institutional response workflow, fine-tuned Amharic model

## Business model (summary)

Free for every woman — no advertising, no sale of personal data. Institutions pay for services (licences, training, responsible sponsorship, impact reports), never for influence. All surplus is reinvested in the mission. See Section 14 of the SRS in `docs/` for the full revenue, cost, and profit projection.

---

*A woman should not have to fight online abuse alone. She deserves protection, support, and a community that stands with her.*

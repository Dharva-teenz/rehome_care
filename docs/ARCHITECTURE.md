# ReHome Care — System Architecture & Security Specification

**Version:** 1.0.0  
**Application Type:** Cross-Platform Mobile Application (Android & iOS) with Node.js/Express Backend & MongoDB  
**Tagline:** Find a Home. Give a Home.

---

## 1. High-Level Architecture Overview

ReHome Care adopts a clean, decoupled architecture:
1. **Frontend Mobile App (`mobile/`):** React Native + Expo (Managed Workflow, Expo Go compatible) + TypeScript + Expo Router (File-based navigation).
2. **Backend API (`server/`):** Node.js + Express.js + TypeScript (REST API with JWT authorization, Zod validation, and Helmet security).
3. **Database Layer:** MongoDB with Mongoose ODM schemas, foreign references, compound uniqueness indexes, and partial filter indexes.
4. **Media Storage:** Cloudinary with secure backend-mediated signature generation (`/api/pets/uploads/signature`) so that client applications never hold API secrets.

```
                    ┌──────────────────────────────────────────────┐
                    │               Mobile Client                  │
                    │   React Native (Expo Go) + Expo Router       │
                    │   TypeScript • Context API • i18n (EN/TA)    │
                    └──────────────────────┬───────────────────────┘
                                           │
                           HTTPS / REST    │  Bearer JWT
                                           ▼
                    ┌──────────────────────────────────────────────┐
                    │             Backend Express API              │
                    │   Helmet • CORS • Rate-Limiting • Zod        │
                    └───────┬──────────────────────────────┬───────┘
                            │                              │
         Mongoose ODM       │                              │ Cloudinary Signature
                            ▼                              ▼
    ┌───────────────────────────────┐     ┌─────────────────────────────────┐
    │       MongoDB Database        │     │       Cloudinary CDN            │
    │  Users • Pets • Applications  │     │   High-Res Pet Photography      │
    │  Handovers • Reports • Logs   │     │   Optimized & Resized Images    │
    └───────────────────────────────┘     └─────────────────────────────────┘
```

---

## 2. Security & Animal Welfare Principles

- **Zero Commercial Sales:** The platform strictly forbids pet sales, breeding fees, or commercial transactions. Core adoption and rehoming are 100% free.
- **Admin & Moderator Oversight:** Public pet submissions automatically enter a `pending_review` state and are published to public discovery only upon administrator approval.
- **Role Isolation:** Public registration assigns `roles: ['user']`. Administrative privileges are strictly governed on the backend and cannot be self-selected during registration.
- **Contact & Location Privacy:** Exact residential addresses, telephone numbers, and email addresses are never published on public pet cards. Only city and general area (`Adyar, Chennai`) are shown. Full contact details are unlocked only upon mutual handover agreement.
- **Dual Confirmation Adoption:** An adoption is officially finalized only when both the owner and the adopter independently confirm physical pet handover.

---

## 3. Directory Layout

```text
rehome-care/
├── docs/
│   ├── ARCHITECTURE.md          # System architecture, security, design patterns
│   ├── API.md                   # Complete REST API reference
│   ├── TESTING.md               # Automated tests report & coverage
│   ├── REQUIREMENTS.md          # Functional & non-functional requirements
│   └── DEPLOYMENT.md            # Production deployment guidelines
├── mobile/
│   ├── app/                     # Expo Router navigation tree
│   │   ├── _layout.tsx          # Root provider (Auth, Theme, i18n, Safe Area)
│   │   ├── index.tsx            # Animated Splash screen
│   │   ├── onboarding.tsx       # 3-Slide onboarding carousel
│   │   ├── choose-purpose.tsx   # Intent selector (Adopt vs Rehome vs Guest)
│   │   ├── (auth)/              # Authentication stack (Login, Register, Forgot)
│   │   ├── (tabs)/              # Bottom tabs (Home, Explore, Add Pet, Requests, Profile)
│   │   ├── pets/                # Dynamic pet profile & adoption application
│   │   ├── owner/               # Owner listings & candidate review
│   │   ├── handover/            # Mutual handover confirmation & checklist
│   │   └── admin/               # Admin dashboard, pet review queue, welfare reports
│   ├── src/
│   │   ├── components/          # Reusable UI widgets (Header, Buttons, Card, Uploader, etc.)
│   │   ├── context/             # AuthContext with session persistence
│   │   ├── localization/        # English and Tamil (தமிழ்) translation dictionaries
│   │   ├── services/            # API client with token injector
│   │   └── theme/               # Color tokens, typography, spacing, shadows
│   ├── app.json
│   └── package.json
└── server/
    ├── src/
    │   ├── config/              # Environment config and database connection
    │   ├── controllers/         # Auth, Pet, Upload, Application, Handover, Admin, Report
    │   ├── middleware/          # JWT authentication and requireAdmin guards
    │   ├── models/              # User, Pet, AdoptionApplication, Handover, Report, Favorite
    │   ├── routes/              # Auth, Pet, Admin Express routers
    │   ├── tests/               # 6 Automated test suites (34 tests passing)
    │   └── validators/          # Zod validation schemas
    └── package.json
```

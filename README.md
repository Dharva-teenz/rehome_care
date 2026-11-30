# ReHome Care 🐾
> **Find a Home. Give a Home.**  
> Responsible Pet Adoption & Rehoming Cross-Platform Application (Android & iOS)  
> Built with React Native (Expo) + TypeScript + Node.js/Express + MongoDB

---

## 📱 Project Overview

**ReHome Care** connects pet owners who can no longer care for their animals with loving, vetted adopters. It champions animal welfare, transparent communication, and responsible pet parenting.

- **Ethical Foundation:** Pets are companions, not commodities. Core adoption and rehoming are completely free with zero pet sales, breeding advertisements, or unreviewed transfers.
- **Dual Intent Flows:** Simple entry paths for "I Want to Adopt" and "I Want to Rehome My Pet" within a unified account.
- **Dual Confirmation Adoption:** An adoption is officially completed only when both the owner and the adopter independently confirm physical pet handover.
- **Moderator Safeguards:** Public pet listings require administrative review before becoming publicly visible.
- **Multilingual Support:** Native English and Tamil (தமிழ்) localization.

---

## 🎨 UI Design System

Inspired by modern, compassionate pet care design featuring light sky blue, soft mint accents, rounded cards, and high readability:

- **Primary Blue:** `#148DD1` — Primary actions, active highlights
- **Deep Blue:** `#075C91` — Headings, brand contrast
- **Mint Green:** `#8ADBC5` — Accent tags, success indicators
- **Soft Mint:** `#E4F8F1` — Badge containers, soft highlights
- **Light Blue:** `#EAF6FF` — Card surfaces, category chips
- **Background White:** `#FFFFFF` — Core canvas
- **Surface:** `#F7FBFF` — Elevated card backgrounds
- **Main Text:** `#183247` — High contrast body text
- **Secondary Text:** `#718294` — Metadata and subtitles
- **Success:** `#299E75` | **Warning:** `#EDAA47` | **Error:** `#D95365`

---

## 📂 Architecture & Screen Inventory

### Mobile Screens Implemented ([mobile/](file:///C:/Users/dccha/.gemini/antigravity/scratch/rehome-care/mobile))

| Screen Name | Path | Purpose & Features |
|---|---|---|
| **Splash Screen** | `app/index.tsx` | Paw-heart emblem, brand logo, tagline, smooth entrance animation |
| **Onboarding Carousel** | `app/onboarding.tsx` | 3 swipeable slides, indicators, Tamil/English switcher, skip & get started |
| **Choose Your Purpose** | `app/choose-purpose.tsx` | Intent selector (*"I Want to Adopt"* vs *"I Want to Rehome"* vs *"Guest Explore"*) |
| **Login** | `app/(auth)/login.tsx` | Email & password form, intent badge, validation, error banner, password toggle |
| **Register** | `app/(auth)/register.tsx` | Full name, email, phone, city, language choice (EN/TA), password, and animal welfare pledge |
| **Forgot Password** | `app/(auth)/forgot-password.tsx` | Neutral confirmation message preventing account enumeration attacks |
| **Home Screen** | `app/(tabs)/index.tsx` | City selector, search bar, hero banner *"Give Love. Find a Friend."*, category chips, recently listed & nearby pets |
| **Explore Pets** | `app/(tabs)/explore.tsx` | Live text search, species filter, multi-facet filter modal (gender, size, vaccination), active filter badges |
| **Pet Details** | `app/pets/[id].tsx` | Hero photo gallery, vaccination & neutered status, temperament tags, rehoming reason, "Save Pet", and "Apply to Adopt" |
| **Add Pet Wizard** | `app/(tabs)/add-pet.tsx` | 5-step wizard (Photos, Basic Info, Health & Temperament, Location & Urgency, Review & Submit) |
| **My Pet Listings** | `app/owner/my-listings.tsx` | Owner dashboard by status (Pending, Approved, Draft, Withdrawn) with withdrawal action |
| **Adoption Application** | `app/adopter/apply/[petId].tsx` | Comprehensive questionnaire (household, housing, experience, care hours, non-abandonment pledge) |
| **Requests Hub** | `app/(tabs)/requests.tsx` | Dual-mode hub: *"My Adoptions"* tracking vs *"Owner Reviews"* candidate inquiries |
| **Owner Candidate Review** | `app/owner/applications/[id].tsx` | Review applicant profiles, shortlist, decline, and propose handover meeting |
| **Handover Confirmation** | `app/handover/[id].tsx` | Agreed safe public venue, dual status indicators, interactive 5-point safety checklist, mutual confirmation |
| **Admin Dashboard** | `app/admin/dashboard.tsx` | Real database metrics (pending reviews, available pets, reports, adoptions) |
| **Admin Pet Review Queue** | `app/admin/pet-review.tsx` | Review pending listings, approve & publish, or reject with mandatory feedback |
| **Admin Safety Reports** | `app/admin/reports.tsx` | Investigate animal welfare reports, commercial sales, and resolve issues |
| **Account Profile** | `app/(tabs)/profile.tsx` | Real user profile, Admin Dashboard shortcut (for admins), language switcher, and logout |

---

## 🧪 Testing & Validation Results

- **Automated Backend Tests:** **34 / 34 Tests Passed** across 6 test suites (`auth.test.ts`, `pet.test.ts`, `discovery_application.test.ts`, `handover.test.ts`, `admin.test.ts`, `app.test.ts`).
- **Mobile TypeScript Validation:** **0 compile errors** (`npx tsc --noEmit`).
- **Backend TypeScript Compilation:** **0 build errors** (`npm run build`).
- **Expo Config:** Validated with scheme `rehomecare` and typed routes.

---

## 🚀 Running the Project

### Prerequisites
- Node.js (v18+)
- A physical Android or iOS device with the free **Expo Go** app installed (Google Play Store or Apple App Store)
- Computer and mobile device connected to the same local Wi-Fi network.

### 1. Start the Backend API Server
In Windows PowerShell:
```powershell
cd C:\Users\dccha\.gemini\antigravity\scratch\rehome-care\server
npm install
npm run build
npm run dev
```
The server will boot on `http://localhost:5000` (Health Check: `http://localhost:5000/health`).

### 2. Configure & Start the Mobile App
In a new Windows PowerShell terminal:
```powershell
cd C:\Users\dccha\.gemini\antigravity\scratch\rehome-care\mobile
npm install
npx expo start
```
Scan the displayed QR code with your camera (iOS) or the **Expo Go** app (Android).

---

## 📚 Technical Documentation
- [System Architecture & Security](file:///C:/Users/dccha/.gemini/antigravity/scratch/rehome-care/docs/ARCHITECTURE.md)
- [REST API Reference](file:///C:/Users/dccha/.gemini/antigravity/scratch/rehome-care/docs/API.md)
- [Automated Testing Report](file:///C:/Users/dccha/.gemini/antigravity/scratch/rehome-care/docs/TESTING.md)
- [Deployment & Physical Device Setup](file:///C:/Users/dccha/.gemini/antigravity/scratch/rehome-care/docs/DEPLOYMENT.md)
- [App Master Plan & Screen Roadmap](file:///C:/Users/dccha/.gemini/antigravity/scratch/rehome-care/docs/PLAN.md)

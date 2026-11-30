# ReHome Care — Master Architecture & Implementation Plan

**Application Name:** ReHome Care  
**Tagline:** Find a Home. Give a Home.  
**Mission:** A responsible pet adoption and rehoming platform connecting caring pet owners with vetted, loving adopters. Pets are companions, not commodities.

---

## 1. Complete App Screen Inventory (25 Screens)

| # | Screen Identifier | Screen Name | Role / Access | Key Elements & Responsibilities |
|---|---|---|---|---|
| 1 | `app/index` | Splash & Init | Public | App logo, heart-paw illustration, tagline, auth & onboarding state check |
| 2 | `app/onboarding` | Onboarding Carousel | Public (First run) | 3 swipeable slides (Loving Home, Right Family, Adopt Responsibly), skip/get started |
| 3 | `app/choose-purpose` | Choose Purpose | Public / Authenticated | Dual choice cards ("I Want to Adopt", "I Want to Rehome"), Guest explore bypass |
| 4 | `app/(auth)/login` | Login | Public | Email & password form, validation, show/hide password, auth error handling |
| 5 | `app/(auth)/register` | Register | Public | Name, email, phone, city, language preference (EN/TA), password confirmation |
| 6 | `app/(auth)/forgot-password` | Forgot Password | Public | Email input, reset code trigger, neutral security messaging |
| 7 | `app/(tabs)/index` | Home | Public / Authenticated | City filter, search bar, hero banner, category pills, recently listed, pets near you |
| 8 | `app/(tabs)/explore` | Explore & Filter | Public / Authenticated | Filter sheet (species, age, gender, size, vaccination), grid/list toggle, search |
| 9 | `app/pets/[id]` | Pet Details | Public / Authenticated | Multi-image gallery, health indicators, temperament tags, apply/save actions |
| 10 | `app/(tabs)/add-pet` | Add Pet (Multi-step) | Owner (Auth required) | 5-step wizard: Photos, Basic Info, Health & Docs, Rehoming Reason, Review & Submit |
| 11 | `app/owner/my-listings` | My Pet Listings | Owner | Pet cards with status badges (Draft, Pending, Approved, In Progress, Adopted) |
| 12 | `app/adopter/apply/[petId]` | Adoption Application Form | Adopter (Auth required) | Experience, housing, household consent, care capability, reasons for adopting |
| 13 | `app/adopter/my-applications` | My Adoption Applications | Adopter | Application cards with status timeline (Submitted, Shortlisted, Approved, Declined) |
| 14 | `app/adopter/application/[id]`| Application Details | Adopter & Owner | Detailed application review, reviewer notes, handover timeline, safety checklist |
| 15 | `app/owner/applications/[petId]`| Owner Application Review | Owner | Review applicant profiles, shortlist, reject, request info, initiate handover |
| 16 | `app/handover/[applicationId]` | Handover Confirmation | Owner & Adopter | Mutual handover checklist, date & location safety tips, dual-side confirmation |
| 17 | `app/(tabs)/saved` | Saved / Favorites | Authenticated | Saved pets list, real-time availability indicator, remove action |
| 18 | `app/notifications` | Notifications Center | Authenticated | Status changes, moderation feedback, application alerts, mark as read |
| 19 | `app/(tabs)/profile` | Profile & Account | Authenticated | User avatar, info, quick links to listings, applications, favorites, settings |
| 20 | `app/settings/index` | Settings & Preferences | Authenticated | Language switcher (EN/TA), change password, notifications, delete account |
| 21 | `app/help/index` | Help & Safety Support | Public / Authenticated | FAQs, responsible rehoming guides, welfare alerts, report safety concern |
| 22 | `app/admin/dashboard` | Admin Dashboard | Admin only | Real-time database metrics (Pending pets, reports, active adoptions, total users) |
| 23 | `app/admin/pet-review` | Admin Pet Moderation | Admin only | Pending listing queue, detailed review, photo inspection, approve/reject modal |
| 24 | `app/admin/reports` | Admin Reports & Safety | Admin only | User reports list, welfare issue categories, resolution workflow |
| 25 | `app/support-future` | Future Services / Support | Public / Informational | Listing support info, partner veterinary care directory, non-transactional |

---

## 2. Navigation Architecture (Expo Router)

```text
app/
├── _layout.tsx                     # Root layout (Theme, AuthProvider, React Query, i18n, Safe Area)
├── index.tsx                       # Initial redirect / splash entry point
├── onboarding.tsx                  # Onboarding carousel screen
├── choose-purpose.tsx              # Choose intent (Adopt vs Rehome vs Guest)
├── (auth)/
│   ├── _layout.tsx                 # Stack layout for auth screens
│   ├── login.tsx                   # Sign in
│   ├── register.tsx                # Sign up
│   └── forgot-password.tsx         # Reset password
├── (tabs)/
│   ├── _layout.tsx                 # Bottom tabs navigation
│   ├── index.tsx                   # Home screen (Primary discovery)
│   ├── explore.tsx                 # Explore & filter pets
│   ├── add-pet.tsx                 # Multi-step rehoming submission
│   ├── requests.tsx                # Applications hub (adoptions & owner reviews)
│   └── profile.tsx                 # User profile & navigation menu
├── pets/
│   ├── [id].tsx                    # Pet detailed profile & media gallery
│   └── [id]/apply.tsx              # Submit adoption application
├── owner/
│   ├── my-listings.tsx             # Owner pet listings management
│   ├── edit/[id].tsx               # Edit pet draft / update details
│   └── applications/[id].tsx       # Owner review of applications for a pet
├── adopter/
│   ├── my-applications.tsx         # Adopter application tracker
│   └── application/[id].tsx        # Adopter single application detail & status
├── handover/
│   └── [id].tsx                    # Handover confirmation & safety checklist
├── admin/
│   ├── _layout.tsx                 # Admin protected layout
│   ├── dashboard.tsx               # Analytics & quick moderation queue
│   ├── pet-review.tsx              # Pet moderation queue
│   └── reports.tsx                 # Safety & welfare reports
├── notifications.tsx               # In-app notifications
├── settings.tsx                    # User settings & language selection
└── help.tsx                        # Help, welfare guide & FAQs
```

---

## 3. Design System Specification

### Color Tokens
- **Primary Blue:** `#148DD1` (Action buttons, brand marks, active tab icons)
- **Deep Blue:** `#075C91` (Primary headings, dark accents, high contrast text)
- **Mint Green:** `#8ADBC5` (Secondary brand accents, success tags, friendly highlights)
- **Soft Mint:** `#E4F8F1` (Badges background, success container, soft highlights)
- **Light Blue:** `#EAF6FF` (Subtle card surfaces, filter chips background)
- **Background White:** `#FFFFFF` (Primary screen background)
- **Surface:** `#F7FBFF` (Card backgrounds, input backgrounds)
- **Main Text:** `#183247` (Headers, body text, primary labels)
- **Secondary Text:** `#718294` (Subtitles, metadata, placeholders)
- **Border:** `#DCEAF2` (Subtle dividers, input borders, card outlines)
- **Success:** `#299E75` (Verified status, completed badges, approved state)
- **Error:** `#D95365` (Errors, rejected badges, alert messages)
- **Warning:** `#EDAA47` (Pending review, caution flags, missing info)

### Typography
- **Heading 1:** 28px, Bold, Line Height 34px
- **Heading 2:** 22px, SemiBold, Line Height 28px
- **Heading 3:** 18px, SemiBold, Line Height 24px
- **Body Large:** 16px, Regular / Medium, Line Height 22px
- **Body Medium:** 14px, Regular / Medium, Line Height 20px
- **Caption / Meta:** 12px, Regular, Line Height 16px
- **Button Text:** 15px, SemiBold, Line Height 20px

### Spacing & Layout
- 4px baseline grid (`xs: 4`, `sm: 8`, `md: 12`, `lg: 16`, `xl: 24`, `xxl: 32`)
- Corner Radius: `sm: 8`, `md: 12`, `lg: 16`, `full: 9999`
- Card Elevation: Subtle shadows with light sky-tinted ambient glow (`#075C91` at 6% opacity)

---

## 4. Proposed Database Schema (MongoDB + Mongoose)

```typescript
// 1. User
{
  _id: ObjectId,
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, index: true },
  phone: { type: String, required: true },
  passwordHash: { type: String, required: true },
  roles: { type: [String], enum: ['user', 'admin'], default: ['user'] },
  city: { type: String, required: true, index: true },
  preferredLanguage: { type: String, enum: ['en', 'ta'], default: 'en' },
  avatarUrl: { type: String, default: null },
  emailVerified: { type: Boolean, default: false },
  accountStatus: { type: String, enum: ['active', 'suspended', 'deleted'], default: 'active' },
  createdAt: Date,
  updatedAt: Date
}

// 2. Pet
{
  _id: ObjectId,
  ownerId: { type: ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true },
  species: { type: String, enum: ['dog', 'cat', 'rabbit', 'bird', 'other'], required: true, index: true },
  breed: { type: String, default: 'Mixed Breed' },
  ageYears: { type: Number, default: 0 },
  ageMonths: { type: Number, default: 0 },
  gender: { type: String, enum: ['male', 'female', 'unknown'], required: true },
  size: { type: String, enum: ['small', 'medium', 'large', 'extra_large'], required: true },
  description: { type: String, required: true },
  images: [{ url: String, publicId: String, isPrimary: Boolean }],
  city: { type: String, required: true, index: true },
  generalArea: { type: String, required: true },
  healthDetails: {
    isVaccinated: { type: Boolean, default: false },
    vaccinationDetails: { type: String, default: '' },
    isSterilized: { type: Boolean, default: false },
    medicalConditions: { type: String, default: '' },
    specialCareNeeds: { type: String, default: '' }
  },
  temperament: [String], // e.g. ['Friendly', 'Good with kids', 'Calm']
  rehomingReason: { type: String, required: true },
  urgency: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  listingStatus: {
    type: String,
    enum: ['draft', 'pending_review', 'approved', 'changes_requested', 'rejected', 'in_progress', 'adopted', 'withdrawn'],
    default: 'pending_review',
    index: true
  },
  moderationFeedback: { type: String, default: null },
  moderatedBy: { type: ObjectId, ref: 'User', default: null },
  moderatedAt: { type: Date, default: null },
  adoptedAt: { type: Date, default: null },
  createdAt: Date,
  updatedAt: Date
}

// 3. AdoptionApplication
{
  _id: ObjectId,
  petId: { type: ObjectId, ref: 'Pet', required: true, index: true },
  applicantId: { type: ObjectId, ref: 'User', required: true, index: true },
  introduction: { type: String, required: true },
  livingSituation: {
    homeType: { type: String, enum: ['apartment', 'independent_house', 'farmhouse', 'other'], required: true },
    isOwnOrRent: { type: String, enum: ['own', 'rent'], required: true },
    hasOutdoorSpace: { type: Boolean, default: false }
  },
  experience: { type: String, required: true },
  householdDetails: {
    adultsCount: { type: Number, default: 1 },
    childrenCount: { type: Number, default: 0 },
    allMembersAgree: { type: Boolean, required: true },
    otherPetsInHome: { type: String, default: 'None' }
  },
  careCommitment: {
    dailyHoursAvailable: { type: Number, required: true },
    careArrangementWhenAway: { type: String, required: true }
  },
  reasonForAdoption: { type: String, required: true },
  agreementToTerms: { type: Boolean, required: true },
  applicationStatus: {
    type: String,
    enum: ['submitted', 'under_review', 'shortlisted', 'approved_for_handover', 'declined', 'withdrawn', 'completed'],
    default: 'submitted',
    index: true
  },
  reviewerNotes: { type: String, default: null },
  statusChangedAt: { type: Date, default: Date.now },
  createdAt: Date,
  updatedAt: Date
}

// 4. Favorite
{
  _id: ObjectId,
  userId: { type: ObjectId, ref: 'User', required: true, index: true },
  petId: { type: ObjectId, ref: 'Pet', required: true, index: true },
  createdAt: { type: Date, default: Date.now }
}

// 5. Handover
{
  _id: ObjectId,
  petId: { type: ObjectId, ref: 'Pet', required: true },
  applicationId: { type: ObjectId, ref: 'AdoptionApplication', required: true },
  ownerId: { type: ObjectId, ref: 'User', required: true },
  adopterId: { type: ObjectId, ref: 'User', required: true },
  agreedDate: { type: Date, required: true },
  locationDescription: { type: String, required: true },
  safetyChecklistAcknowledged: { type: Boolean, default: false },
  ownerConfirmed: { type: Boolean, default: false },
  ownerConfirmedAt: { type: Date, default: null },
  adopterConfirmed: { type: Boolean, default: false },
  adopterConfirmedAt: { type: Date, default: null },
  completionStatus: { type: String, enum: ['scheduled', 'completed', 'cancelled'], default: 'scheduled' },
  completedAt: { type: Date, default: null },
  createdAt: Date,
  updatedAt: Date
}

// 6. Notification
{
  _id: ObjectId,
  recipientId: { type: ObjectId, ref: 'User', required: true, index: true },
  type: {
    type: String,
    enum: ['listing_approved', 'listing_rejected', 'new_application', 'application_status', 'handover_scheduled', 'handover_completed', 'admin_notice'],
    required: true
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  relatedEntityId: { type: String, default: null },
  relatedEntityType: { type: String, default: null },
  isRead: { type: Boolean, default: false, index: true },
  readAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now }
}

// 7. Report
{
  _id: ObjectId,
  reporterId: { type: ObjectId, ref: 'User', required: true },
  targetType: { type: String, enum: ['pet', 'user', 'application'], required: true },
  targetId: { type: String, required: true },
  category: {
    type: String,
    enum: ['suspicious_listing', 'sales_commercial_activity', 'welfare_concern', 'misleading_details', 'harassment', 'fraud', 'other'],
    required: true
  },
  description: { type: String, required: true },
  status: { type: String, enum: ['open', 'investigating', 'resolved', 'dismissed'], default: 'open' },
  reviewedBy: { type: ObjectId, ref: 'User', default: null },
  resolutionNotes: { type: String, default: null },
  createdAt: { type: Date, default: Date.now }
}

// 8. AuditLog
{
  _id: ObjectId,
  actorId: { type: ObjectId, ref: 'User', default: null },
  action: { type: String, required: true },
  entityType: { type: String, required: true },
  entityId: { type: String, required: true },
  metadata: { type: mongoose.Schema.Types.Mixed },
  ipAddress: { type: String },
  createdAt: { type: Date, default: Date.now }
}
```

---

## 5. Implementation Phases & Roadmap

- **Phase 1: Project Foundation & Core Discovery** (Currently executing)
  - Monorepo folder setup: `mobile/`, `server/`, `docs/`
  - React Native Expo app setup with TypeScript & Expo Router
  - Express.js backend with TypeScript & initial endpoints
  - Theme system (Colors, Typography, Spacing, Elevating Cards)
  - Dual language foundation (English & Tamil)
  - Splash, Onboarding carousel, Choose Purpose, and Home Screen rendering
- **Phase 2: Authentication & Database Integration**
  - MongoDB models and authentication service (JWT, refresh tokens, SecureStore)
  - Register, Login, Forgot Password screens
  - Role-based route protection
- **Phase 3: Pet Rehoming & Cloudinary Media Upload**
  - Add Pet multi-step wizard (Photos, Details, Health, Rehoming Reasons)
  - Owner listing dashboard
  - Image picker & secure upload service
- **Phase 4: Pet Discovery & Adoption Flow**
  - Explore screen with multi-facet filters & live search
  - Pet details with full health disclosure & photo gallery
  - Adoption application form & submission API
- **Phase 5: Owner Review, Applications & Handover**
  - Owner application review interface (Shortlist, Inquire, Propose Handover)
  - Adopter application status tracker
  - Mutual handover checklist & confirmation mechanism
- **Phase 6: Admin Moderation, Safety & Reports**
  - Admin dashboard with live counts
  - Pet review queue with approve/reject reasons
  - Welfare concern reporting system
- **Phase 7: Testing, Polishing & Documentation**
  - Automated tests (API tests, UI validation, schema checks)
  - Accessibility & Tamil layout validation
  - Complete Expo Go running guide

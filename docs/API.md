# ReHome Care — REST API Reference

Base URL: `http://localhost:5000` (or configured via `EXPO_PUBLIC_API_URL`)

---

## 1. Authentication Endpoints

### `POST /api/auth/register`
Creates a new standard user account with hashed password and returns JWT access & refresh tokens.
- **Request Body:**
  ```json
  {
    "fullName": "Priya Sharma",
    "email": "priya@example.com",
    "phone": "+91 9876543210",
    "password": "SecurePassword123",
    "city": "Chennai",
    "preferredLanguage": "en"
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Account registered successfully",
    "data": {
      "user": { "id": "...", "fullName": "...", "email": "...", "roles": ["user"] },
      "accessToken": "eyJhbG...",
      "refreshToken": "eyJhbG..."
    }
  }
  ```

### `POST /api/auth/login`
Authenticates credentials and returns access/refresh tokens.
- **Request Body:** `{ "email": "priya@example.com", "password": "SecurePassword123" }`
- **Response (200 OK):** `{ "success": true, "data": { "user": {...}, "accessToken": "..." } }`

### `GET /api/auth/me`
Retrieves authenticated user profile.
- **Headers:** `Authorization: Bearer <token>`
- **Response (200 OK):** User profile object.

### `POST /api/auth/forgot-password`
Neutral password reset request (prevents account enumeration).
- **Request Body:** `{ "email": "user@example.com" }`
- **Response (200 OK):** Neutral confirmation message.

---

## 2. Pet Discovery & Management

### `GET /api/pets`
Public discovery endpoint returning approved available pets.
- **Query Parameters:** `species`, `city`, `gender`, `size`, `q` (search), `page`, `limit`
- **Response (200 OK):** `{ "success": true, "data": [...], "pagination": { "page": 1, "total": 12 } }`

### `POST /api/pets`
Creates a new pet listing linked to authenticated owner.
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
  ```json
  {
    "name": "Leo",
    "species": "dog",
    "breed": "Golden Retriever Mix",
    "ageYears": 2,
    "ageMonths": 4,
    "gender": "male",
    "size": "large",
    "description": "Affectionate family dog who loves park walks.",
    "images": [{ "url": "https://...", "isPrimary": true }],
    "city": "Chennai",
    "generalArea": "Adyar",
    "healthDetails": {
      "isVaccinated": true,
      "vaccinationDetails": "Rabies valid 2027",
      "isSterilized": true
    },
    "temperament": ["Friendly", "Good with Kids"],
    "rehomingReason": "Owner relocating overseas",
    "urgency": "medium",
    "isDraft": false
  }
  ```
- **Response (201 Created):** Created pet record with initial status `pending_review`.

### `GET /api/pets/me/listings`
Returns all pets submitted by the authenticated owner.
- **Headers:** `Authorization: Bearer <token>`
- **Response (200 OK):** Array of owned pets with statuses (`draft`, `pending_review`, `approved`, etc.).

### `POST /api/pets/:id/withdraw`
Allows owner to withdraw listing.
- **Headers:** `Authorization: Bearer <token>`
- **Response (200 OK):** Updated pet with `listingStatus: "withdrawn"`.

---

## 3. Adoption Applications & Safe Handover

### `POST /api/pets/:id/applications`
Submits an adoption application for pet `:id`.
- **Headers:** `Authorization: Bearer <token>`
- **Rules:** Owner cannot adopt their own pet (400); duplicate active applications are blocked (409).
- **Request Body:**
  ```json
  {
    "introduction": "Family of three with prior pet experience...",
    "livingSituation": { "homeType": "apartment", "isOwnOrRent": "own", "hasOutdoorSpace": true },
    "experience": "Raised two rescue cats previously",
    "householdDetails": { "adultsCount": 2, "childrenCount": 1, "allMembersAgree": true },
    "careCommitment": { "dailyHoursAvailable": 4, "careArrangementWhenAway": "Grandparents stay over" },
    "reasonForAdoption": "Seeking loving companion",
    "agreementToTerms": true
  }
  ```
- **Response (201 Created):** Application object with `applicationStatus: "submitted"`.

### `GET /api/pets/:id/applications`
Owner-only endpoint to view all candidate applications for a pet.
- **Headers:** `Authorization: Bearer <token>`
- **Response (200 OK):** Candidate profiles with household details.

### `POST /api/pets/applications/:applicationId/handover`
Owner proposes meeting date and safe venue for shortlisted applicant.
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:** `{ "agreedDate": "2026-12-01T10:00:00Z", "locationDescription": "Veterinary Hospital Park", "safetyChecklistAcknowledged": true }`
- **Response (201 Created):** Scheduled Handover record.

### `POST /api/pets/handovers/:id/confirm`
Records mutual confirmation. When both owner and adopter have confirmed, transitions adoption to `completed` and pet to `adopted`.
- **Headers:** `Authorization: Bearer <token>`
- **Response (200 OK):** Updated Handover status.

---

## 4. Admin Moderation & Reporting

### `GET /api/admin/dashboard`
Returns live platform metrics (Requires admin role).
- **Headers:** `Authorization: Bearer <admin_token>`
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "totalUsers": 24,
      "pendingPets": 3,
      "availablePets": 18,
      "totalApplications": 14,
      "completedAdoptions": 5,
      "openReports": 1
    }
  }
  ```

### `POST /api/admin/pets/:id/approve`
Approves pet listing and publishes to public discovery.

### `POST /api/admin/pets/:id/reject`
Rejects listing with mandatory feedback reason.
- **Request Body:** `{ "reason": "Please upload clearer well-lit photos." }`

### `POST /api/reports`
Allows any authenticated user to report animal welfare issues or commercial sales activity.
- **Request Body:**
  ```json
  {
    "targetType": "pet",
    "targetId": "...",
    "category": "sales_commercial_activity",
    "description": "Suspicious request for breeding payment."
  }
  ```
- **Response (201 Created):** Safety report record.

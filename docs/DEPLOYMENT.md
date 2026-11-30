# ReHome Care — Production Deployment Guide

## 0. Deployment status

This repository is prepared for deployment, but the backend is **not publicly deployed** and no standalone APK has been built or installed. Do not mark deployment complete until the real HTTPS health endpoint and API integration pass the checks in section 8.

Environment files are intentionally not committed. Only environment variable **names** are documented below.

---

## 1. Backend environment variables

Configure these in Render Dashboard (or in a Blueprint with `sync: false`). Never put them in `mobile/.env` or in any `EXPO_PUBLIC_` variable.

| Variable | Required | Notes |
| --- | --- | --- |
| `NODE_ENV` | Yes | Set to `production`. |
| `PORT` | Yes | Render injects `10000`; the app binds `0.0.0.0`. |
| `MONGODB_URI` | Yes | MongoDB Atlas SRV connection string. Atlas Network Access must allow Render egress IPs or `0.0.0.0/0` temporarily. |
| `JWT_SECRET` | Yes | Long random value. Generate a new one; do not reuse example values. |
| `JWT_REFRESH_SECRET` | Yes | Separate long random value. |
| `JWT_EXPIRES_IN` | No | Default `1h`. |
| `JWT_REFRESH_EXPIRES_IN` | No | Default `7d`. |
| `CLOUDINARY_CLOUD_NAME` | Yes | Cloudinary cloud name. |
| `CLOUDINARY_API_KEY` | Yes | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | Yes | Cloudinary API secret. Server-side only. |
| `FRONTEND_URL` | Yes | Comma-separated allowed origins. Do not use `*` in production. Native Android apps do not depend on CORS, but the API requires this value at startup. |

Generate JWT secrets locally with PowerShell:

```powershell
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Max 256 }))
```

Run twice and use the two different outputs for `JWT_SECRET` and `JWT_REFRESH_SECRET`.

Backend production behavior now includes:

- Fail-fast validation of required environment variables.
- Explicit listen host `0.0.0.0` and use of `process.env.PORT`.
- MongoDB connection failure is fatal in production; no in-memory mock data is served.
- CORS allowlist from `FRONTEND_URL`, with credentials enabled.
- Global rate limit 1000 requests / 15 minutes; auth routes 50 requests / 15 minutes.
- Morgan request logging only in development.
- Production error responses do not include stack traces or raw error messages.
- `GET /health` is public liveness with database state.
- `GET /health/ready` returns `503` when MongoDB is disconnected.
- Cloudinary signature endpoint returns signed `folder`, `public_id`, and `timestamp` only; the API secret is never returned.

---

## 2. Render deployment configuration

### Option A — Manual Web Service

1. Push this repository to GitHub/GitLab.
2. In Render, create **New + Web Service**.
3. Connect the repository.
4. Use these exact settings:

| Setting | Value |
| --- | --- |
| Name | `rehome-care-api` |
| Region | Oregon (or closest to MongoDB Atlas) |
| Branch | `main` |
| Root Directory | `server` |
| Runtime | Node |
| Build Command | `npm install && npm run build` |
| Start Command | `npm start` |
| Plan | Free or paid |
| Health Check Path | `/health` |
| Auto Deploy | Yes |

5. Add all environment variables from section 1.
6. Deploy.
7. Confirm the Render log contains:

```text
[Server] ReHome Care API listening on 0.0.0.0:10000
```

### Option B — Blueprint

`render.yaml` at the repository root contains the same configuration. Select **New + Blueprint** in Render and point it at the repository. Fill the `sync: false` values in the Render dashboard during setup.

---

## 3. Verify the backend before building the APK

From PowerShell or a browser:

```powershell
$API = "https://YOUR-SERVICE.onrender.com"
Invoke-RestMethod "$API/health" | ConvertTo-Json
Invoke-RestMethod "$API/api" | ConvertTo-Json
```

Expected:

- `/health` returns HTTP 200 with `status: "ok"` and `database: "connected"`.
- `/api` returns the API route directory.
- No secret values appear in responses or logs.

Do not continue to the EAS build until these pass on the real HTTPS URL.

---

## 4. Mobile production configuration

The native Android application id is:

```text
com.rehomecare.app
```

Confirm this id is unique before publishing. If it is already used by another app, change `android.package` in `mobile/app.json` before the first EAS build. Changing it after release creates a different app.

The app name remains **ReHome Care**. The Sky Blue + Mint palette is unchanged. Existing screens and navigation are preserved.

Configured platform assets/permissions:

- `app.json` references the existing icon, adaptive icon, and splash icon.
- Splash background uses Sky Blue `#148DD1`.
- `expo-image-picker` plugin requests photo library access for pet photo uploads.
- Image uploads use a server-issued Cloudinary signature and never contain Cloudinary secrets.
- Session tokens are stored with `expo-secure-store`; no passwords or tokens are logged.

Asset blocker: the current `icon.png`, `adaptive-icon.png`, and `splash-icon.png` files are 1x1 placeholders. EAS can build with them, but replace them with proper branded release assets before Play Store submission. This does not require any UI redesign.

### Production API URL

`mobile/src/services/api.ts` no longer has a localhost fallback. Every build must have `EXPO_PUBLIC_API_URL`.

The value must include `/api`:

```text
https://YOUR-SERVICE.onrender.com/api
```

Client endpoints are `/auth/login`, `/pets`, `/admin/...`, etc. The API client prevents duplicate `/api` segments.

Local Expo Go development still uses `mobile/.env`:

```text
EXPO_PUBLIC_API_URL=http://<LAN-IP>:5000/api
```

That file is for development only. EAS builds use Expo Services environment variables, not the local `.env`.

---

## 5. EAS setup and build profiles

`mobile/eas.json` contains:

- `preview`: internal distribution, standalone release APK (`buildType: apk`), no development client.
- `production`: store distribution, Android App Bundle (`buildType: app-bundle`) for Google Play.

Both profiles explicitly use EAS environments so the production API URL can differ from preview.

### One-time Expo authentication and project setup

Run from `mobile`:

```powershell
npm install -g eas-cli
eas login
eas init
```

`eas init` links the project to your Expo account and writes `extra.eas.projectId` into `app.json`. Do not skip this.

### Configure EAS environment variables

Run from `mobile`:

```powershell
eas env:set --name EXPO_PUBLIC_API_URL --value "https://YOUR-SERVICE.onrender.com/api" --environment preview --visibility plaintext
eas env:set --name EXPO_PUBLIC_API_URL --value "https://YOUR-SERVICE.onrender.com/api" --environment production --visibility plaintext
eas env:list --environment preview
eas env:list --environment production
```

`EXPO_PUBLIC_API_URL` is public by design; it is embedded in the app bundle. Never put MongoDB, JWT, or Cloudinary secrets here.

### Build the standalone preview APK

```powershell
cd mobile
eas build --platform android --profile preview
```

If EAS asks to generate Android credentials:

- Choose **EAS managed** keystore.
- Do not choose a development client.
- Do not reset or delete the keystore after release. Future updates must be signed with the same key.
- Save the EAS credentials information in your Expo account.

When the build finishes, EAS prints an artifact page with the APK download link. Download it and install it directly on the Android device.

---

## 6. Release verification scripts

Run locally before `eas build`:

```powershell
cd server
npm install
npm run typecheck
npm test
npm run build

cd ..\mobile
npm install
npm run typecheck
npx expo install --check
npx expo-doctor
npx expo export --platform android --no-bytecode --output-dir dist-check
```

Need EAS CLI installed for `npx expo-doctor` dependency checks. A local Hermes bytecode export may fail on Windows with `spawn UNKNOWN`; the JavaScript Android bundle check above is still valid, and EAS Build performs its own native compilation.

---

## 7. REST routes preserved

Existing routes remain unchanged:

- `GET /health`, `GET /health/ready`, `GET /api`
- `POST /api/auth/register`, `/login`, `/logout`, `/refresh`, `/forgot-password`
- `GET /api/auth/me`
- `GET/POST/PATCH` routes under `/api/pets` for discovery, listings, favorites, applications, handovers, and uploads
- `POST /api/reports`
- Admin routes under `/api/admin`

Authorization fixes were added for application detail reads and application status updates.

---

## 8. Final manual validation checklist

Perform these after Render is live and the APK is installed. Record results; do not assume success.

### Backend

1. Open `https://YOUR-SERVICE.onrender.com/health` in a browser. Confirm HTTP 200 and `database: "connected"`.
2. Open `https://YOUR-SERVICE.onrender.com/health/ready`. Confirm HTTP 200.
3. Call `POST /api/auth/register` with a new test account; confirm HTTP 201.
4. Call `POST /api/auth/login` with that account; confirm HTTP 200 and a token is returned. Do not paste the token into shared logs.
5. Call `GET /api/auth/me` with the token; confirm HTTP 200.
6. Confirm `/api/api/auth/login` returns HTTP 404.

### APK

1. Uninstall Expo Go if desired; install the downloaded APK.
2. Launch the APK with Wi-Fi, then with mobile data. Metro must not be running and the laptop may be switched off.
3. Register a new user and log in.
4. Force-stop the app and relaunch. Confirm the session is restored via SecureStore.
5. Browse pet listings loaded from MongoDB.
6. Add a pet listing, choose a real photo from the gallery, and confirm the Cloudinary upload succeeds.
7. Submit an adoption application.
8. Log in as the listing owner and review the application.
9. Log in as an admin and approve/reject a pending pet listing and review a report.
10. Enable airplane mode and confirm the app shows a network error instead of stale data or a crash.
11. Confirm no configured URL in the APK contains `localhost`, `127.0.0.1`, or a private LAN IP address.

### Remaining functional caveats

- Forgot-password is still a neutral stub on the backend; no email provider is configured.
- Home and Explore contain demo seed fallbacks for empty/error states. This does not block authentication or API-backed listings, but production data quality should be reviewed before publication.
- Replace placeholder icon/splash assets before Play Store submission.

---

## 9. Secret hygiene

- Keep server secrets in Render only.
- Keep `.env` files local; they are gitignored.
- Never commit passwords, JWTs, MongoDB URIs with credentials, or Cloudinary API secrets.
- Do not use `npm audit fix --force`.

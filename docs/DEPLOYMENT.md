# ReHome Care — Deployment & Environment Configuration Guide

---

## 1. Environment Variables

### Backend (`server/.env`)
```bash
# Server Port & Mode
PORT=5000
NODE_ENV=production

# MongoDB Connection String
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/rehome_care?retryWrites=true&w=majority

# JWT Security Secrets
JWT_SECRET=generate_a_long_random_64_char_secret_key_here
JWT_REFRESH_SECRET=generate_another_long_random_64_char_secret_key_here
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# Cloudinary Storage Configuration
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# CORS Whitelist (Your mobile or web domain)
FRONTEND_URL=*
```

### Mobile App (`mobile/.env`)
```bash
# Public API Endpoint (Must be reachable by physical mobile device over LAN or internet)
EXPO_PUBLIC_API_URL=http://192.168.1.100:5000
```
> **Security Note:** Never place database passwords or Cloudinary API secrets in `EXPO_PUBLIC_` variables. All sensitive operations must route through the backend.

---

## 2. Running with Expo Go on a Physical Device

1. **Find your computer's local IP address:**
   ```powershell
   ipconfig
   # Look for IPv4 Address (e.g. 192.168.1.100)
   ```
2. **Set the environment variable in `mobile/.env`:**
   ```text
   EXPO_PUBLIC_API_URL=http://192.168.1.100:5000
   ```
3. **Start the backend server:**
   ```powershell
   cd server
   npm run build
   npm run start
   ```
4. **Start the mobile development server:**
   ```powershell
   cd mobile
   npx expo start
   ```
5. Scan the terminal QR code with **Expo Go** on Android (or Camera on iOS).

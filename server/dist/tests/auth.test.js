"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const app_js_1 = require("../app.js");
(0, vitest_1.describe)('Authentication API Endpoints', () => {
    const app = (0, app_js_1.createApp)();
    let server;
    let port;
    const testUser = {
        fullName: 'Ananya Sharma',
        email: `test-${Date.now()}@rehomecare.org`,
        phone: '+91 9876543210',
        password: 'SecurePassword123',
        city: 'Chennai',
        preferredLanguage: 'en',
    };
    let authToken;
    (0, vitest_1.beforeAll)(async () => {
        await new Promise((resolve) => {
            server = app.listen(0, () => {
                const address = server.address();
                if (address && typeof address === 'object') {
                    port = address.port;
                }
                resolve();
            });
        });
    });
    (0, vitest_1.afterAll)(async () => {
        if (server) {
            await new Promise((resolve) => {
                server.close(() => resolve());
            });
        }
    });
    (0, vitest_1.it)('POST /api/auth/register - successfully registers a new user', async () => {
        const res = await fetch(`http://localhost:${port}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testUser),
        });
        (0, vitest_1.expect)(res.status).toBe(201);
        const body = await res.json();
        (0, vitest_1.expect)(body.success).toBe(true);
        (0, vitest_1.expect)(body.data.user.email).toBe(testUser.email.toLowerCase());
        (0, vitest_1.expect)(body.data.user.roles).toEqual(['user']);
        (0, vitest_1.expect)(body.data.user.passwordHash).toBeUndefined();
        (0, vitest_1.expect)(body.data.accessToken).toBeDefined();
        authToken = body.data.accessToken;
    });
    (0, vitest_1.it)('POST /api/auth/register - rejects duplicate email with 409', async () => {
        const res = await fetch(`http://localhost:${port}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testUser),
        });
        (0, vitest_1.expect)(res.status).toBe(409);
        const body = await res.json();
        (0, vitest_1.expect)(body.success).toBe(false);
    });
    (0, vitest_1.it)('POST /api/auth/register - validates invalid email format', async () => {
        const res = await fetch(`http://localhost:${port}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ...testUser,
                email: 'invalid-email-format',
            }),
        });
        (0, vitest_1.expect)(res.status).toBe(400);
    });
    (0, vitest_1.it)('POST /api/auth/login - authenticates user with valid credentials', async () => {
        const res = await fetch(`http://localhost:${port}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: testUser.email,
                password: testUser.password,
            }),
        });
        (0, vitest_1.expect)(res.status).toBe(200);
        const body = await res.json();
        (0, vitest_1.expect)(body.success).toBe(true);
        (0, vitest_1.expect)(body.data.accessToken).toBeDefined();
        (0, vitest_1.expect)(body.data.user.fullName).toBe(testUser.fullName);
    });
    (0, vitest_1.it)('POST /api/auth/login - rejects incorrect password with 401', async () => {
        const res = await fetch(`http://localhost:${port}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: testUser.email,
                password: 'WrongPassword999',
            }),
        });
        (0, vitest_1.expect)(res.status).toBe(401);
    });
    (0, vitest_1.it)('GET /api/auth/me - returns user profile with valid Bearer token', async () => {
        const res = await fetch(`http://localhost:${port}/api/auth/me`, {
            headers: { Authorization: `Bearer ${authToken}` },
        });
        (0, vitest_1.expect)(res.status).toBe(200);
        const body = await res.json();
        (0, vitest_1.expect)(body.success).toBe(true);
        (0, vitest_1.expect)(body.data.email).toBe(testUser.email.toLowerCase());
    });
    (0, vitest_1.it)('GET /api/auth/me - rejects request without token with 401', async () => {
        const res = await fetch(`http://localhost:${port}/api/auth/me`);
        (0, vitest_1.expect)(res.status).toBe(401);
    });
    (0, vitest_1.it)('POST /api/auth/forgot-password - provides neutral response for security', async () => {
        const res = await fetch(`http://localhost:${port}/api/auth/forgot-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: testUser.email }),
        });
        (0, vitest_1.expect)(res.status).toBe(200);
        const body = await res.json();
        (0, vitest_1.expect)(body.success).toBe(true);
    });
});

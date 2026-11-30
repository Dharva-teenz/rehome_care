import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createApp } from '../app.js';
import type { Server } from 'http';

describe('Authentication API Endpoints', () => {
  const app = createApp();
  let server: Server;
  let port: number;

  const testUser = {
    fullName: 'Ananya Sharma',
    email: `test-${Date.now()}@rehomecare.org`,
    phone: '+91 9876543210',
    password: 'SecurePassword123',
    city: 'Chennai',
    preferredLanguage: 'en',
  };

  let authToken: string;

  beforeAll(async () => {
    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const address = server.address();
        if (address && typeof address === 'object') {
          port = address.port;
        }
        resolve();
      });
    });
  });

  afterAll(async () => {
    if (server) {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });

  it('POST /api/auth/register - successfully registers a new user', async () => {
    const res = await fetch(`http://localhost:${port}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testUser),
    });

    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.user.email).toBe(testUser.email.toLowerCase());
    expect(body.data.user.roles).toEqual(['user']);
    expect(body.data.user.passwordHash).toBeUndefined();
    expect(body.data.accessToken).toBeDefined();

    authToken = body.data.accessToken;
  });

  it('POST /api/auth/register - rejects duplicate email with 409', async () => {
    const res = await fetch(`http://localhost:${port}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testUser),
    });

    expect(res.status).toBe(409);
    const body = await res.json();
    expect(body.success).toBe(false);
  });

  it('POST /api/auth/register - validates invalid email format', async () => {
    const res = await fetch(`http://localhost:${port}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...testUser,
        email: 'invalid-email-format',
      }),
    });

    expect(res.status).toBe(400);
  });

  it('POST /api/auth/login - authenticates user with valid credentials', async () => {
    const res = await fetch(`http://localhost:${port}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testUser.email,
        password: testUser.password,
      }),
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.accessToken).toBeDefined();
    expect(body.data.user.fullName).toBe(testUser.fullName);
  });

  it('POST /api/auth/login - rejects incorrect password with 401', async () => {
    const res = await fetch(`http://localhost:${port}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testUser.email,
        password: 'WrongPassword999',
      }),
    });

    expect(res.status).toBe(401);
  });

  it('GET /api/auth/me - returns user profile with valid Bearer token', async () => {
    const res = await fetch(`http://localhost:${port}/api/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.email).toBe(testUser.email.toLowerCase());
  });

  it('GET /api/auth/me - rejects request without token with 401', async () => {
    const res = await fetch(`http://localhost:${port}/api/auth/me`);
    expect(res.status).toBe(401);
  });

  it('POST /api/auth/forgot-password - provides neutral response for security', async () => {
    const res = await fetch(`http://localhost:${port}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testUser.email }),
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
  });
});

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createApp } from '../app.js';
import { generateAccessToken } from '../utils/jwt.js';
import type { Server } from 'http';

describe('Admin Moderation & Safety Reports API', () => {
  const app = createApp();
  let server: Server;
  let port: number;

  const adminUser = {
    userId: 'admin-mod-1',
    email: 'admin@rehomecare.org',
    roles: ['admin'] as ('user' | 'admin')[],
  };

  const standardUser = {
    userId: 'normal-user-2',
    email: 'user@rehomecare.org',
    roles: ['user'] as ('user' | 'admin')[],
  };

  const adminToken = generateAccessToken(adminUser);
  const userToken = generateAccessToken(standardUser);

  let pendingPetId: string;
  let reportId: string;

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

    // Create a pet in pending_review
    const petRes = await fetch(`http://localhost:${port}/api/pets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        name: 'Rocky',
        species: 'dog',
        breed: 'Indie Mix',
        gender: 'male',
        size: 'medium',
        description: 'Friendly rescue needing responsible home.',
        images: [{ url: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e', isPrimary: true }],
        city: 'Chennai',
        generalArea: 'Velachery',
        healthDetails: { isVaccinated: true, isSterilized: false },
        rehomingReason: 'Foster period ended',
        isDraft: false,
      }),
    });
    const petBody = (await petRes.json()) as any;
    pendingPetId = petBody.data._id;
  });

  afterAll(async () => {
    if (server) {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });

  it('GET /api/admin/dashboard - rejects non-admin users with 403', async () => {
    const res = await fetch(`http://localhost:${port}/api/admin/dashboard`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    expect(res.status).toBe(403);
  });

  it('GET /api/admin/dashboard - allows admin and returns real metrics', async () => {
    const res = await fetch(`http://localhost:${port}/api/admin/dashboard`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.pendingPets).toBeDefined();
    expect(body.data.totalUsers).toBeDefined();
  });

  it('POST /api/admin/pets/:id/approve - allows admin to approve pending listing', async () => {
    const res = await fetch(`http://localhost:${port}/api/admin/pets/${pendingPetId}/approve`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.listingStatus).toBe('approved');
  });

  it('POST /api/admin/pets/:id/reject - rejects listing with mandatory feedback reason', async () => {
    const res = await fetch(`http://localhost:${port}/api/admin/pets/${pendingPetId}/reject`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        reason: 'Please upload clearer well-lit photos of the companion.',
      }),
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.listingStatus).toBe('rejected');
    expect(body.data.moderationFeedback).toContain('upload clearer');
  });

  it('POST /api/reports - allows authenticated user to submit welfare report', async () => {
    const res = await fetch(`http://localhost:${port}/api/reports`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        targetType: 'pet',
        targetId: pendingPetId,
        category: 'sales_commercial_activity',
        description: 'Listing seems to imply a commercial breeding fee, please verify.',
      }),
    });

    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.status).toBe('open');

    reportId = body.data._id;
  });

  it('GET /api/admin/reports - admin retrieves open reports', async () => {
    const res = await fetch(`http://localhost:${port}/api/admin/reports`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(Array.isArray(body.data)).toBe(true);
  });

  it('PATCH /api/admin/reports/:id - admin records investigation resolution', async () => {
    const res = await fetch(`http://localhost:${port}/api/admin/reports/${reportId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        status: 'resolved',
        resolutionNotes: 'Verified owner intentions. No commercial breeding found; guidance provided.',
      }),
    });

    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.status).toBe('resolved');
  });
});

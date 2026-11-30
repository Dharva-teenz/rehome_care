import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createApp } from '../app.js';
import { generateAccessToken } from '../utils/jwt.js';
import type { Server } from 'http';

describe('Handover Workflow API', () => {
  const app = createApp();
  let server: Server;
  let port: number;

  const owner = {
    userId: 'handover-owner-1',
    email: 'howner@rehomecare.org',
    roles: ['user'] as ('user' | 'admin')[],
  };

  const adopter = {
    userId: 'handover-adopter-2',
    email: 'hadopter@rehomecare.org',
    roles: ['user'] as ('user' | 'admin')[],
  };

  const outsider = {
    userId: 'handover-outsider-3',
    email: 'outsider@rehomecare.org',
    roles: ['user'] as ('user' | 'admin')[],
  };

  const ownerToken = generateAccessToken(owner);
  const adopterToken = generateAccessToken(adopter);
  const outsiderToken = generateAccessToken(outsider);

  let petId: string;
  let applicationId: string;
  let handoverId: string;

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

    // 1. Create Pet Listing
    const petRes = await fetch(`http://localhost:${port}/api/pets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        name: 'Bruno',
        species: 'dog',
        breed: 'Beagle Mix',
        gender: 'male',
        size: 'medium',
        description: 'Friendly hound looking for active family.',
        images: [{ url: 'https://images.unsplash.com/photo-1537151625747-768eb6cf92b2', isPrimary: true }],
        city: 'Madurai',
        generalArea: 'Anna Nagar',
        healthDetails: { isVaccinated: true, isSterilized: true },
        rehomingReason: 'Moving',
        isDraft: false,
      }),
    });
    const petBody = (await petRes.json()) as any;
    petId = petBody.data._id;

    // 2. Adopter applies
    const appRes = await fetch(`http://localhost:${port}/api/pets/${petId}/applications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adopterToken}`,
      },
      body: JSON.stringify({
        introduction: 'We love beagles and have a fenced yard.',
        livingSituation: { homeType: 'independent_house', isOwnOrRent: 'own', hasOutdoorSpace: true },
        experience: 'Had dogs for 10 years',
        householdDetails: { adultsCount: 3, childrenCount: 0, allMembersAgree: true, otherPetsInHome: 'None' },
        careCommitment: { dailyHoursAvailable: 5, careArrangementWhenAway: 'Neighbors care' },
        reasonForAdoption: 'Companion for morning walks',
        agreementToTerms: true,
      }),
    });
    const appBody = (await appRes.json()) as any;
    applicationId = appBody.data._id;
  });

  afterAll(async () => {
    if (server) {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });

  it('POST /api/pets/applications/:id/handover - allows owner to propose handover', async () => {
    const res = await fetch(`http://localhost:${port}/api/pets/applications/${applicationId}/handover`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        agreedDate: new Date(Date.now() + 86400000).toISOString(),
        locationDescription: 'Public Veterinary Hospital Park, Madurai',
        safetyChecklistAcknowledged: true,
      }),
    });

    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.completionStatus).toBe('scheduled');
    expect(body.data.locationDescription).toContain('Public Veterinary Hospital');

    handoverId = body.data._id;
  });

  it('GET /api/pets/handovers/:id - retrieves handover checklist for involved parties', async () => {
    const res = await fetch(`http://localhost:${port}/api/pets/handovers/${handoverId}`, {
      headers: { Authorization: `Bearer ${adopterToken}` },
    });

    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.ownerConfirmed).toBe(false);
    expect(body.data.adopterConfirmed).toBe(false);
  });

  it('POST /api/pets/handovers/:id/confirm - rejects non-involved user confirmation', async () => {
    const res = await fetch(`http://localhost:${port}/api/pets/handovers/${handoverId}/confirm`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${outsiderToken}` },
    });

    expect(res.status).toBe(403);
  });

  it('POST /api/pets/handovers/:id/confirm - single side confirmation keeps status scheduled', async () => {
    const res = await fetch(`http://localhost:${port}/api/pets/handovers/${handoverId}/confirm`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${ownerToken}` },
    });

    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.ownerConfirmed).toBe(true);
    expect(body.data.adopterConfirmed).toBe(false);
    expect(body.data.completionStatus).toBe('scheduled');
  });

  it('POST /api/pets/handovers/:id/confirm - dual confirmation completes adoption', async () => {
    const res = await fetch(`http://localhost:${port}/api/pets/handovers/${handoverId}/confirm`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adopterToken}` },
    });

    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.ownerConfirmed).toBe(true);
    expect(body.data.adopterConfirmed).toBe(true);
    expect(body.data.completionStatus).toBe('completed');
  });
});

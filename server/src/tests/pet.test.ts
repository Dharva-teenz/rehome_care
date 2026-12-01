import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createApp } from '../app.js';
import { generateAccessToken } from '../utils/jwt.js';
import type { Server } from 'http';

describe('Pet Rehoming API Endpoints', () => {
  const app = createApp();
  let server: Server;
  let port: number;

  const testOwner = {
    userId: 'owner-test-id-123',
    email: 'petowner@rehomecare.org',
    roles: ['user'] as ('user' | 'admin')[],
  };

  const otherUser = {
    userId: 'other-user-id-456',
    email: 'other@rehomecare.org',
    roles: ['user'] as ('user' | 'admin')[],
  };

  const ownerToken = generateAccessToken(testOwner);
  const otherToken = generateAccessToken(otherUser);

  let createdPetId: string;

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

  it('POST /api/pets - rejects unauthenticated creation with 401', async () => {
    const res = await fetch(`http://localhost:${port}/api/pets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Charlie' }),
    });

    expect(res.status).toBe(401);
  });

  it('POST /api/pets - rejects creation with missing images', async () => {
    const res = await fetch(`http://localhost:${port}/api/pets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        name: 'Charlie',
        species: 'dog',
        gender: 'male',
        size: 'medium',
        description: 'Loving companion looking for a safe home.',
        images: [], // Invalid: min 1 required
        city: 'Chennai',
        generalArea: 'Adyar',
        rehomingReason: 'Relocating abroad',
      }),
    });

    expect(res.status).toBe(400);
  });

  it('POST /api/pets - successfully creates a pet listing for owner', async () => {
    const res = await fetch(`http://localhost:${port}/api/pets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        name: 'Charlie',
        species: 'dog',
        breed: 'Labrador Mix',
        ageYears: 2,
        ageMonths: 0,
        gender: 'male',
        size: 'medium',
        description: 'Deeply affectionate, fully house-trained, great with kids.',
        images: [
          {
            url: 'https://images.unsplash.com/photo-1552053831-71594a27632d',
            isPrimary: true,
          },
        ],
        city: 'Chennai',
        generalArea: 'Adyar',
        healthDetails: {
          isVaccinated: true,
          vaccinationDetails: 'Rabies and DHPP up to date',
          isSterilized: true,
        },
        temperament: ['Friendly', 'Playful'],
        rehomingReason: 'Relocating abroad for family commitments.',
        urgency: 'medium',
        isDraft: false,
      }),
    });

    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.name).toBe('Charlie');
    expect(body.data.listingStatus).toBe('pending_review');
    expect(body.data.ownerId).toBe(testOwner.userId);

    createdPetId = body.data._id;
  });

  it('GET /api/pets/me/listings - returns listings owned by the user', async () => {
    const res = await fetch(`http://localhost:${port}/api/pets/me/listings`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });

    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(Array.isArray(body.data)).toBe(true);
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.data[0].name).toBe('Charlie');
  });

  it('PATCH /api/pets/:id - updates pet listing when requested by owner', async () => {
    const res = await fetch(`http://localhost:${port}/api/pets/${createdPetId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        description: 'Updated description: Very energetic and loves park fetch.',
      }),
    });

    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.description).toContain('Very energetic');
  });

  it('PATCH /api/pets/:id - rejects modification by another non-admin user', async () => {
    const res = await fetch(`http://localhost:${port}/api/pets/${createdPetId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${otherToken}`,
      },
      body: JSON.stringify({
        description: 'Unauthorized edit attempt',
      }),
    });

    expect(res.status).toBe(403);
  });

  it('POST /api/pets/:id/withdraw - allows owner to withdraw listing', async () => {
    const res = await fetch(`http://localhost:${port}/api/pets/${createdPetId}/withdraw`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${ownerToken}` },
    });

    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.listingStatus).toBe('withdrawn');
  });

  it('GET /api/pets/uploads/signature - generates Cloudinary media signature', async () => {
    const res = await fetch(`http://localhost:${port}/api/pets/uploads/signature`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });

    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(typeof body.data.signature).toBe('string');
    expect(body.data.signature.length).toBe(40);
    expect(typeof body.data.timestamp).toBe('number');
    expect(typeof body.data.publicId).toBe('string');
    expect(typeof body.data.apiKey).toBe('string');
    expect(typeof body.data.cloudName).toBe('string');
    expect(body.data.folder).toBe('rehome_care_pets');
    expect(body.data).not.toHaveProperty('apiSecret');
  });
});

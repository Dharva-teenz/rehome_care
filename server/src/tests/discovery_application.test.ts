import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createApp } from '../app.js';
import { generateAccessToken } from '../utils/jwt.js';
import type { Server } from 'http';

describe('Discovery & Adoption Applications API', () => {
  const app = createApp();
  let server: Server;
  let port: number;

  const owner = {
    userId: 'owner-discovery-123',
    email: 'owner@rehomecare.org',
    roles: ['user'] as ('user' | 'admin')[],
  };

  const adopter = {
    userId: 'adopter-discovery-456',
    email: 'adopter@rehomecare.org',
    roles: ['user'] as ('user' | 'admin')[],
  };

  const ownerToken = generateAccessToken(owner);
  const adopterToken = generateAccessToken(adopter);

  let approvedPetId: string;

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

    // Create an approved pet listing for discovery tests
    const createRes = await fetch(`http://localhost:${port}/api/pets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        name: 'Simba',
        species: 'cat',
        breed: 'Tabby Mix',
        gender: 'male',
        size: 'small',
        description: 'Playful and deeply affectionate kitten.',
        images: [{ url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba', isPrimary: true }],
        city: 'Coimbatore',
        generalArea: 'RS Puram',
        healthDetails: {
          isVaccinated: true,
          vaccinationDetails: 'Rabies and Deworming',
          isSterilized: false,
        },
        rehomingReason: 'Allergy issue in household',
        isDraft: false,
      }),
    });

    const createBody = (await createRes.json()) as any;
    approvedPetId = createBody.data._id;
  });

  afterAll(async () => {
    if (server) {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });

  it('GET /api/pets - returns pet discovery listings', async () => {
    const res = await fetch(`http://localhost:${port}/api/pets?species=all`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(Array.isArray(body.data)).toBe(true);
    expect(body.pagination).toBeDefined();
  });

  it('POST /api/pets/:id/applications - owner cannot apply to adopt their own pet', async () => {
    const res = await fetch(`http://localhost:${port}/api/pets/${approvedPetId}/applications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        introduction: 'I am the owner trying to adopt my own pet.',
        livingSituation: { homeType: 'apartment', isOwnOrRent: 'own', hasOutdoorSpace: true },
        experience: '5 years with cats',
        householdDetails: { adultsCount: 2, childrenCount: 0, allMembersAgree: true, otherPetsInHome: 'None' },
        careCommitment: { dailyHoursAvailable: 4, careArrangementWhenAway: 'Pet sitter' },
        reasonForAdoption: 'Self adoption test',
        agreementToTerms: true,
      }),
    });

    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(body.message).toContain('cannot submit an adoption application for your own pet');
  });

  it('POST /api/pets/:id/applications - allows responsible adopter to apply', async () => {
    const res = await fetch(`http://localhost:${port}/api/pets/${approvedPetId}/applications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adopterToken}`,
      },
      body: JSON.stringify({
        introduction: 'Loving family with a calm apartment ready to care for Simba.',
        livingSituation: { homeType: 'apartment', isOwnOrRent: 'own', hasOutdoorSpace: false },
        experience: 'Had cats growing up, familiar with litter and grooming needs.',
        householdDetails: { adultsCount: 2, childrenCount: 1, allMembersAgree: true, otherPetsInHome: 'None' },
        careCommitment: { dailyHoursAvailable: 6, careArrangementWhenAway: 'Grandparents stay over' },
        reasonForAdoption: 'Looking to give a loving forever home to a rescued companion.',
        agreementToTerms: true,
      }),
    });

    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.applicationStatus).toBe('submitted');
  });

  it('POST /api/pets/:id/applications - prevents duplicate active applications', async () => {
    const res = await fetch(`http://localhost:${port}/api/pets/${approvedPetId}/applications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adopterToken}`,
      },
      body: JSON.stringify({
        introduction: 'Duplicate application attempt.',
        livingSituation: { homeType: 'apartment', isOwnOrRent: 'own', hasOutdoorSpace: false },
        experience: 'Experience',
        householdDetails: { adultsCount: 2, childrenCount: 0, allMembersAgree: true, otherPetsInHome: 'None' },
        careCommitment: { dailyHoursAvailable: 4, careArrangementWhenAway: 'Pet sitter' },
        reasonForAdoption: 'Duplicate check',
        agreementToTerms: true,
      }),
    });

    expect(res.status).toBe(409);
    const body = (await res.json()) as any;
    expect(body.message).toContain('already have an active adoption application');
  });

  it('POST /api/pets/favorites/toggle - toggles saved favorite for a pet', async () => {
    // Add favorite
    const addRes = await fetch(`http://localhost:${port}/api/pets/favorites/toggle`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adopterToken}`,
      },
      body: JSON.stringify({ petId: approvedPetId }),
    });

    expect(addRes.status).toBe(200);
    const addBody = (await addRes.json()) as any;
    expect(addBody.data.isFavorited).toBe(true);

    // Remove favorite
    const removeRes = await fetch(`http://localhost:${port}/api/pets/favorites/toggle`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adopterToken}`,
      },
      body: JSON.stringify({ petId: approvedPetId }),
    });

    expect(removeRes.status).toBe(200);
    const removeBody = (await removeRes.json()) as any;
    expect(removeBody.data.isFavorited).toBe(false);
  });
});

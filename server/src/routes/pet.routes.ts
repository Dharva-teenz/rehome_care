import { Router } from 'express';
import {
  createPet,
  getMyPets,
  getPetById,
  getPublicPets,
  updatePet,
  submitPetForReview,
  withdrawPet,
} from '../controllers/pet.controller.js';
import {
  submitApplication,
  getMyApplications,
  getApplicationsForPet,
  getApplicationById,
} from '../controllers/application.controller.js';
import {
  createHandover,
  getHandover,
  confirmHandover,
  updateApplicationStatus,
} from '../controllers/handover.controller.js';
import { toggleFavorite, getMyFavorites } from '../controllers/favorite.controller.js';
import { getUploadSignature } from '../controllers/upload.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

// Public Discovery & Favorites
router.get('/', getPublicPets);
router.post('/favorites/toggle', authenticate, toggleFavorite);
router.get('/favorites/me', authenticate, getMyFavorites);

// Handover Endpoints (placed before /:id)
router.post('/applications/:applicationId/handover', authenticate, createHandover);
router.get('/handovers/:id', authenticate, getHandover);
router.post('/handovers/:id/confirm', authenticate, confirmHandover);

// Application Status & Details (placed before /:id)
router.get('/applications/:id', authenticate, getApplicationById);
router.patch('/applications/:id/status', authenticate, updateApplicationStatus);

// User Self Listings & Applications (placed before /:id)
router.get('/me/listings', authenticate, getMyPets);
router.get('/me/applications', authenticate, getMyApplications);
router.get('/uploads/signature', authenticate, getUploadSignature);

// Pet Actions
router.post('/', authenticate, createPet);
router.post('/:id/applications', authenticate, submitApplication);
router.get('/:id/applications', authenticate, getApplicationsForPet);
router.post('/:id/submit', authenticate, submitPetForReview);
router.post('/:id/withdraw', authenticate, withdrawPet);
router.patch('/:id', authenticate, updatePet);
router.get('/:id', getPetById);

export default router;

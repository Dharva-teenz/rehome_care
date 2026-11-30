import { Router } from 'express';
import {
  getDashboardMetrics,
  getPendingPets,
  approvePet,
  rejectPet,
  getReports,
  resolveReport,
} from '../controllers/admin.controller.js';
import { authenticate, requireAdmin } from '../middleware/auth.middleware.js';

const router = Router();

// All Admin Endpoints strictly require token and admin role!
router.use(authenticate);
router.use(requireAdmin);

router.get('/dashboard', getDashboardMetrics);
router.get('/pets/pending', getPendingPets);
router.post('/pets/:id/approve', approvePet);
router.post('/pets/:id/reject', rejectPet);

router.get('/reports', getReports);
router.patch('/reports/:id', resolveReport);

export default router;

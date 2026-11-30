import { Router } from 'express';
import {
  register,
  login,
  getMe,
  forgotPassword,
  refreshToken,
  logout,
} from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.post('/refresh', refreshToken);
router.post('/forgot-password', forgotPassword);
router.get('/me', authenticate, getMe);

export default router;

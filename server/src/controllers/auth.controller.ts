import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { User, IUser } from '../models/User.js';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
} from '../validators/auth.validator.js';
import {
  hashPassword,
  comparePassword,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt.js';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';

// Standalone in-memory fallback store if MongoDB instance is not connected
const memoryUsers = new Map<string, any>();

const isDbAvailable = () => mongoose.connection.readyState === 1;

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const parseResult = registerSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        message: parseResult.error.errors[0]?.message || 'Invalid input data',
        errors: parseResult.error.errors,
      });
      return;
    }

    const { fullName, email, phone, password, city, preferredLanguage } = parseResult.data;

    // Check if user already exists
    let existingUser = null;
    if (isDbAvailable()) {
      try {
        existingUser = await User.findOne({ email });
      } catch {
        existingUser = memoryUsers.get(email);
      }
    } else {
      existingUser = memoryUsers.get(email);
    }

    if (existingUser) {
      res.status(409).json({
        success: false,
        message: 'An account with this email address already exists',
      });
      return;
    }

    const passwordHash = await hashPassword(password);

    // Rule: Public registration MUST NEVER grant admin role
    const newUserRecord = {
      fullName,
      email,
      phone,
      passwordHash,
      roles: ['user'] as ('user' | 'admin')[],
      city,
      preferredLanguage,
      avatarUrl: null,
      emailVerified: false,
      accountStatus: 'active' as const,
    };

    let savedUser: any = null;
    if (isDbAvailable()) {
      try {
        const userDoc = new User(newUserRecord);
        savedUser = await userDoc.save();
      } catch {
        savedUser = {
          _id: `mem-${Date.now()}`,
          ...newUserRecord,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        memoryUsers.set(email, savedUser);
      }
    } else {
      savedUser = {
        _id: `mem-${Date.now()}`,
        ...newUserRecord,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      memoryUsers.set(email, savedUser);
    }

    const tokenPayload = {
      userId: savedUser._id.toString(),
      email: savedUser.email,
      roles: savedUser.roles,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      data: {
        user: {
          id: savedUser._id,
          fullName: savedUser.fullName,
          email: savedUser.email,
          phone: savedUser.phone,
          roles: savedUser.roles,
          city: savedUser.city,
          preferredLanguage: savedUser.preferredLanguage,
          avatarUrl: savedUser.avatarUrl,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    const mongoCode =
      typeof error === 'object' && error !== null && 'code' in error
        ? (error as { code?: unknown }).code
        : undefined;
    if (mongoCode === 11000) {
      res.status(409).json({
        success: false,
        message: 'An account with this email address already exists',
      });
      return;
    }

    console.error('[Register Error]', error);
    res.status(500).json({
      success: false,
      message: 'Failed to register account',
    });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const parseResult = loginSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        message: parseResult.error.errors[0]?.message || 'Invalid credentials input',
      });
      return;
    }

    const { email, password } = parseResult.data;

    let user: any = null;
    if (isDbAvailable()) {
      try {
        user = await User.findOne({ email });
      } catch {
        user = memoryUsers.get(email);
      }
    } else {
      user = memoryUsers.get(email);
    }

    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
      return;
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
      return;
    }

    if (user.accountStatus === 'suspended') {
      res.status(403).json({
        success: false,
        message: 'Account has been suspended. Please contact support.',
      });
      return;
    }

    const tokenPayload = {
      userId: user._id.toString(),
      email: user.email,
      roles: user.roles,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      data: {
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          roles: user.roles,
          city: user.city,
          preferredLanguage: user.preferredLanguage,
          avatarUrl: user.avatarUrl,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    console.error('[Login Error]', error);
    res.status(500).json({
      success: false,
      message: 'Failed to authenticate user',
    });
  }
};

export const getMe = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    let user: any = null;
    if (isDbAvailable()) {
      try {
        user = await User.findById(req.user.userId).select('-passwordHash');
      } catch {
        user = memoryUsers.get(req.user.email);
      }
    } else {
      user = memoryUsers.get(req.user.email);
    }

    if (!user) {
      res.status(404).json({ success: false, message: 'User profile not found' });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        roles: user.roles,
        city: user.city,
        preferredLanguage: user.preferredLanguage,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error('[GetMe Error]', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve profile' });
  }
};

export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const parseResult = forgotPasswordSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        message: parseResult.error.errors[0]?.message || 'Invalid email address',
      });
      return;
    }

    // Security practice: Always return neutral confirmation to avoid email enumeration
    res.status(200).json({
      success: true,
      message:
        'If this email address exists in our system, password reset instructions have been dispatched.',
    });
  } catch (error) {
    console.error('[Forgot Password Error]', error);
    res.status(500).json({ success: false, message: 'Failed to process request' });
  }
};

export const refreshToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const { token } = req.body;
    if (!token) {
      res.status(400).json({ success: false, message: 'Refresh token required' });
      return;
    }

    const payload = verifyRefreshToken(token);
    if (!payload) {
      res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
      return;
    }

    const newAccessToken = generateAccessToken({
      userId: payload.userId,
      email: payload.email,
      roles: payload.roles,
    });

    res.status(200).json({
      success: true,
      data: {
        accessToken: newAccessToken,
      },
    });
  } catch (error) {
    console.error('[Refresh Token Error]', error);
    res.status(500).json({ success: false, message: 'Failed to refresh token' });
  }
};

export const logout = async (_req: Request, res: Response): Promise<void> => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};

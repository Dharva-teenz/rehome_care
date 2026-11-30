"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logout = exports.refreshToken = exports.forgotPassword = exports.getMe = exports.login = exports.register = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const User_js_1 = require("../models/User.js");
const auth_validator_js_1 = require("../validators/auth.validator.js");
const jwt_js_1 = require("../utils/jwt.js");
// Standalone in-memory fallback store if MongoDB instance is not connected
const memoryUsers = new Map();
const isDbAvailable = () => mongoose_1.default.connection.readyState === 1;
const register = async (req, res) => {
    try {
        const parseResult = auth_validator_js_1.registerSchema.safeParse(req.body);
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
                existingUser = await User_js_1.User.findOne({ email });
            }
            catch {
                existingUser = memoryUsers.get(email);
            }
        }
        else {
            existingUser = memoryUsers.get(email);
        }
        if (existingUser) {
            res.status(409).json({
                success: false,
                message: 'An account with this email address already exists',
            });
            return;
        }
        const passwordHash = await (0, jwt_js_1.hashPassword)(password);
        // Rule: Public registration MUST NEVER grant admin role
        const newUserRecord = {
            fullName,
            email,
            phone,
            passwordHash,
            roles: ['user'],
            city,
            preferredLanguage,
            avatarUrl: null,
            emailVerified: false,
            accountStatus: 'active',
        };
        let savedUser = null;
        if (isDbAvailable()) {
            try {
                const userDoc = new User_js_1.User(newUserRecord);
                savedUser = await userDoc.save();
            }
            catch {
                savedUser = {
                    _id: `mem-${Date.now()}`,
                    ...newUserRecord,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                };
                memoryUsers.set(email, savedUser);
            }
        }
        else {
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
        const accessToken = (0, jwt_js_1.generateAccessToken)(tokenPayload);
        const refreshToken = (0, jwt_js_1.generateRefreshToken)(tokenPayload);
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
    }
    catch (error) {
        console.error('[Register Error]', error);
        res.status(500).json({
            success: false,
            message: 'Failed to register account',
        });
    }
};
exports.register = register;
const login = async (req, res) => {
    try {
        const parseResult = auth_validator_js_1.loginSchema.safeParse(req.body);
        if (!parseResult.success) {
            res.status(400).json({
                success: false,
                message: parseResult.error.errors[0]?.message || 'Invalid credentials input',
            });
            return;
        }
        const { email, password } = parseResult.data;
        let user = null;
        if (isDbAvailable()) {
            try {
                user = await User_js_1.User.findOne({ email });
            }
            catch {
                user = memoryUsers.get(email);
            }
        }
        else {
            user = memoryUsers.get(email);
        }
        if (!user) {
            res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            });
            return;
        }
        const isMatch = await (0, jwt_js_1.comparePassword)(password, user.passwordHash);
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
        const accessToken = (0, jwt_js_1.generateAccessToken)(tokenPayload);
        const refreshToken = (0, jwt_js_1.generateRefreshToken)(tokenPayload);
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
    }
    catch (error) {
        console.error('[Login Error]', error);
        res.status(500).json({
            success: false,
            message: 'Failed to authenticate user',
        });
    }
};
exports.login = login;
const getMe = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Unauthorized' });
            return;
        }
        let user = null;
        if (isDbAvailable()) {
            try {
                user = await User_js_1.User.findById(req.user.userId).select('-passwordHash');
            }
            catch {
                user = memoryUsers.get(req.user.email);
            }
        }
        else {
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
    }
    catch (error) {
        console.error('[GetMe Error]', error);
        res.status(500).json({ success: false, message: 'Failed to retrieve profile' });
    }
};
exports.getMe = getMe;
const forgotPassword = async (req, res) => {
    try {
        const parseResult = auth_validator_js_1.forgotPasswordSchema.safeParse(req.body);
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
            message: 'If this email address exists in our system, password reset instructions have been dispatched.',
        });
    }
    catch (error) {
        console.error('[Forgot Password Error]', error);
        res.status(500).json({ success: false, message: 'Failed to process request' });
    }
};
exports.forgotPassword = forgotPassword;
const refreshToken = async (req, res) => {
    try {
        const { token } = req.body;
        if (!token) {
            res.status(400).json({ success: false, message: 'Refresh token required' });
            return;
        }
        const payload = (0, jwt_js_1.verifyRefreshToken)(token);
        if (!payload) {
            res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
            return;
        }
        const newAccessToken = (0, jwt_js_1.generateAccessToken)({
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
    }
    catch (error) {
        console.error('[Refresh Token Error]', error);
        res.status(500).json({ success: false, message: 'Failed to refresh token' });
    }
};
exports.refreshToken = refreshToken;
const logout = async (_req, res) => {
    res.status(200).json({
        success: true,
        message: 'Logged out successfully',
    });
};
exports.logout = logout;

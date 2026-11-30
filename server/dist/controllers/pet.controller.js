"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.withdrawPet = exports.submitPetForReview = exports.updatePet = exports.getPetById = exports.getMyPets = exports.createPet = exports.getPublicPets = exports.isDbAvailable = exports.memoryPets = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Pet_js_1 = require("../models/Pet.js");
const pet_validator_js_1 = require("../validators/pet.validator.js");
exports.memoryPets = new Map();
const isDbAvailable = () => mongoose_1.default.connection.readyState === 1;
exports.isDbAvailable = isDbAvailable;
const getPublicPets = async (req, res) => {
    try {
        const { species, city, gender, size, q, page = '1', limit = '20' } = req.query;
        const query = { listingStatus: 'approved' };
        if (species && species !== 'all') {
            query.species = species;
        }
        if (city && city !== 'All Cities') {
            query.city = new RegExp(city, 'i');
        }
        if (gender && gender !== 'all') {
            query.gender = gender;
        }
        if (size && size !== 'all') {
            query.size = size;
        }
        if (q) {
            const searchRegex = new RegExp(q, 'i');
            query.$or = [{ name: searchRegex }, { breed: searchRegex }, { city: searchRegex }, { generalArea: searchRegex }];
        }
        const pageNum = parseInt(page, 10) || 1;
        const limitNum = parseInt(limit, 10) || 20;
        let pets = [];
        let total = 0;
        if ((0, exports.isDbAvailable)()) {
            try {
                pets = await Pet_js_1.Pet.find(query)
                    .sort({ createdAt: -1 })
                    .skip((pageNum - 1) * limitNum)
                    .limit(limitNum);
                total = await Pet_js_1.Pet.countDocuments(query);
            }
            catch {
                pets = Array.from(exports.memoryPets.values()).filter((p) => p.listingStatus === 'approved');
                total = pets.length;
            }
        }
        else {
            pets = Array.from(exports.memoryPets.values()).filter((p) => p.listingStatus === 'approved');
            total = pets.length;
        }
        res.status(200).json({
            success: true,
            data: pets,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
            },
        });
    }
    catch (error) {
        console.error('[GetPublicPets Error]', error);
        res.status(500).json({ success: false, message: 'Failed to search pet listings' });
    }
};
exports.getPublicPets = getPublicPets;
const createPet = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Authentication required' });
            return;
        }
        const parseResult = pet_validator_js_1.createPetSchema.safeParse(req.body);
        if (!parseResult.success) {
            res.status(400).json({
                success: false,
                message: parseResult.error.errors[0]?.message || 'Invalid pet information',
                errors: parseResult.error.errors,
            });
            return;
        }
        const data = parseResult.data;
        const initialStatus = data.isDraft ? 'draft' : 'pending_review';
        const petRecord = {
            ...data,
            ownerId: req.user.userId,
            listingStatus: initialStatus,
            moderationFeedback: null,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        let savedPet = null;
        if ((0, exports.isDbAvailable)()) {
            try {
                const petDoc = new Pet_js_1.Pet(petRecord);
                savedPet = await petDoc.save();
            }
            catch {
                savedPet = {
                    _id: `pet-mem-${Date.now()}`,
                    ...petRecord,
                };
                exports.memoryPets.set(savedPet._id.toString(), savedPet);
            }
        }
        else {
            savedPet = {
                _id: `pet-mem-${Date.now()}`,
                ...petRecord,
            };
            exports.memoryPets.set(savedPet._id.toString(), savedPet);
        }
        res.status(201).json({
            success: true,
            message: data.isDraft ? 'Draft saved successfully' : 'Pet submitted for moderation review',
            data: savedPet,
        });
    }
    catch (error) {
        console.error('[CreatePet Error]', error);
        res.status(500).json({ success: false, message: 'Failed to create pet listing' });
    }
};
exports.createPet = createPet;
const getMyPets = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Authentication required' });
            return;
        }
        let pets = [];
        if ((0, exports.isDbAvailable)()) {
            try {
                pets = await Pet_js_1.Pet.find({ ownerId: req.user.userId }).sort({ createdAt: -1 });
            }
            catch {
                pets = Array.from(exports.memoryPets.values()).filter((p) => p.ownerId.toString() === req.user?.userId);
            }
        }
        else {
            pets = Array.from(exports.memoryPets.values()).filter((p) => p.ownerId.toString() === req.user?.userId);
        }
        res.status(200).json({
            success: true,
            data: pets,
        });
    }
    catch (error) {
        console.error('[GetMyPets Error]', error);
        res.status(500).json({ success: false, message: 'Failed to fetch your pet listings' });
    }
};
exports.getMyPets = getMyPets;
const getPetById = async (req, res) => {
    try {
        const { id } = req.params;
        let pet = null;
        if ((0, exports.isDbAvailable)()) {
            try {
                pet = await Pet_js_1.Pet.findById(id).populate('ownerId', 'fullName city avatarUrl');
            }
            catch {
                pet = exports.memoryPets.get(id);
            }
        }
        else {
            pet = exports.memoryPets.get(id);
        }
        if (!pet) {
            res.status(404).json({ success: false, message: 'Pet listing not found' });
            return;
        }
        // Privacy & Security Check: If pet is not approved, only the owner or an admin may view it
        if (pet.listingStatus !== 'approved') {
            const isOwner = req.user && pet.ownerId.toString() === req.user.userId;
            const isAdmin = req.user && req.user.roles.includes('admin');
            if (!isOwner && !isAdmin) {
                res.status(403).json({
                    success: false,
                    message: 'This pet listing is currently undergoing moderation review and is not publicly visible.',
                });
                return;
            }
        }
        res.status(200).json({
            success: true,
            data: pet,
        });
    }
    catch (error) {
        console.error('[GetPetById Error]', error);
        res.status(500).json({ success: false, message: 'Failed to fetch pet details' });
    }
};
exports.getPetById = getPetById;
const updatePet = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Authentication required' });
            return;
        }
        const { id } = req.params;
        let pet = null;
        if ((0, exports.isDbAvailable)()) {
            try {
                pet = await Pet_js_1.Pet.findById(id);
            }
            catch {
                pet = exports.memoryPets.get(id);
            }
        }
        else {
            pet = exports.memoryPets.get(id);
        }
        if (!pet) {
            res.status(404).json({ success: false, message: 'Pet listing not found' });
            return;
        }
        // Owner authorization guard
        if (pet.ownerId.toString() !== req.user.userId && !req.user.roles.includes('admin')) {
            res.status(403).json({ success: false, message: 'You are not authorized to modify this listing' });
            return;
        }
        const parseResult = pet_validator_js_1.updatePetSchema.safeParse(req.body);
        if (!parseResult.success) {
            res.status(400).json({
                success: false,
                message: parseResult.error.errors[0]?.message || 'Invalid updates',
            });
            return;
        }
        Object.assign(pet, parseResult.data, { updatedAt: new Date() });
        if ((0, exports.isDbAvailable)() && typeof pet.save === 'function') {
            await pet.save();
        }
        else {
            exports.memoryPets.set(id, pet);
        }
        res.status(200).json({
            success: true,
            message: 'Pet listing updated successfully',
            data: pet,
        });
    }
    catch (error) {
        console.error('[UpdatePet Error]', error);
        res.status(500).json({ success: false, message: 'Failed to update pet listing' });
    }
};
exports.updatePet = updatePet;
const submitPetForReview = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Authentication required' });
            return;
        }
        const { id } = req.params;
        let pet = null;
        if ((0, exports.isDbAvailable)()) {
            try {
                pet = await Pet_js_1.Pet.findById(id);
            }
            catch {
                pet = exports.memoryPets.get(id);
            }
        }
        else {
            pet = exports.memoryPets.get(id);
        }
        if (!pet) {
            res.status(404).json({ success: false, message: 'Pet listing not found' });
            return;
        }
        if (pet.ownerId.toString() !== req.user.userId) {
            res.status(403).json({ success: false, message: 'Unauthorized' });
            return;
        }
        pet.listingStatus = 'pending_review';
        pet.updatedAt = new Date();
        if ((0, exports.isDbAvailable)() && typeof pet.save === 'function') {
            await pet.save();
        }
        else {
            exports.memoryPets.set(id, pet);
        }
        res.status(200).json({
            success: true,
            message: 'Pet submitted for admin review',
            data: pet,
        });
    }
    catch (error) {
        console.error('[SubmitPet Error]', error);
        res.status(500).json({ success: false, message: 'Failed to submit listing' });
    }
};
exports.submitPetForReview = submitPetForReview;
const withdrawPet = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Authentication required' });
            return;
        }
        const { id } = req.params;
        let pet = null;
        if ((0, exports.isDbAvailable)()) {
            try {
                pet = await Pet_js_1.Pet.findById(id);
            }
            catch {
                pet = exports.memoryPets.get(id);
            }
        }
        else {
            pet = exports.memoryPets.get(id);
        }
        if (!pet) {
            res.status(404).json({ success: false, message: 'Pet listing not found' });
            return;
        }
        if (pet.ownerId.toString() !== req.user.userId && !req.user.roles.includes('admin')) {
            res.status(403).json({ success: false, message: 'Unauthorized' });
            return;
        }
        pet.listingStatus = 'withdrawn';
        pet.updatedAt = new Date();
        if ((0, exports.isDbAvailable)() && typeof pet.save === 'function') {
            await pet.save();
        }
        else {
            exports.memoryPets.set(id, pet);
        }
        res.status(200).json({
            success: true,
            message: 'Pet listing withdrawn',
            data: pet,
        });
    }
    catch (error) {
        console.error('[WithdrawPet Error]', error);
        res.status(500).json({ success: false, message: 'Failed to withdraw listing' });
    }
};
exports.withdrawPet = withdrawPet;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMyApplications = exports.getApplicationById = exports.getApplicationsForPet = exports.submitApplication = exports.memoryApplications = void 0;
const AdoptionApplication_js_1 = require("../models/AdoptionApplication.js");
const Pet_js_1 = require("../models/Pet.js");
const pet_controller_js_1 = require("./pet.controller.js");
const application_validator_js_1 = require("../validators/application.validator.js");
exports.memoryApplications = new Map();
const submitApplication = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Authentication required' });
            return;
        }
        const { id: petId } = req.params;
        let pet = null;
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                pet = await Pet_js_1.Pet.findById(petId);
            }
            catch {
                pet = pet_controller_js_1.memoryPets.get(petId);
            }
        }
        else {
            pet = pet_controller_js_1.memoryPets.get(petId);
        }
        if (!pet) {
            res.status(404).json({ success: false, message: 'Pet listing not found' });
            return;
        }
        // Safety Rule: Owner cannot adopt their own pet
        if (pet.ownerId.toString() === req.user.userId) {
            res.status(400).json({
                success: false,
                message: 'You cannot submit an adoption application for your own pet',
            });
            return;
        }
        const parseResult = application_validator_js_1.createApplicationSchema.safeParse(req.body);
        if (!parseResult.success) {
            res.status(400).json({
                success: false,
                message: parseResult.error.errors[0]?.message || 'Invalid application data',
                errors: parseResult.error.errors,
            });
            return;
        }
        // Duplicate Check: Disallow multiple active applications for the same pet
        let existingApp = null;
        const activeStatuses = ['submitted', 'under_review', 'shortlisted', 'approved_for_handover'];
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                existingApp = await AdoptionApplication_js_1.AdoptionApplication.findOne({
                    petId,
                    applicantId: req.user.userId,
                    applicationStatus: { $in: activeStatuses },
                });
            }
            catch {
                existingApp = Array.from(exports.memoryApplications.values()).find((a) => a.petId === petId &&
                    a.applicantId === req.user?.userId &&
                    activeStatuses.includes(a.applicationStatus));
            }
        }
        else {
            existingApp = Array.from(exports.memoryApplications.values()).find((a) => a.petId === petId &&
                a.applicantId === req.user?.userId &&
                activeStatuses.includes(a.applicationStatus));
        }
        if (existingApp) {
            res.status(409).json({
                success: false,
                message: 'You already have an active adoption application for this pet',
            });
            return;
        }
        const appRecord = {
            petId,
            applicantId: req.user.userId,
            ...parseResult.data,
            applicationStatus: 'submitted',
            reviewerNotes: null,
            statusChangedAt: new Date(),
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        let savedApp = null;
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                const doc = new AdoptionApplication_js_1.AdoptionApplication(appRecord);
                savedApp = await doc.save();
            }
            catch {
                savedApp = {
                    _id: `app-mem-${Date.now()}`,
                    ...appRecord,
                };
                exports.memoryApplications.set(savedApp._id.toString(), savedApp);
            }
        }
        else {
            savedApp = {
                _id: `app-mem-${Date.now()}`,
                ...appRecord,
            };
            exports.memoryApplications.set(savedApp._id.toString(), savedApp);
        }
        res.status(201).json({
            success: true,
            message: 'Adoption application submitted successfully',
            data: savedApp,
        });
    }
    catch (error) {
        console.error('[SubmitApplication Error]', error);
        res.status(500).json({ success: false, message: 'Failed to submit adoption application' });
    }
};
exports.submitApplication = submitApplication;
const getApplicationsForPet = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Authentication required' });
            return;
        }
        const { id: petId } = req.params;
        let pet = null;
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                pet = await Pet_js_1.Pet.findById(petId);
            }
            catch {
                pet = pet_controller_js_1.memoryPets.get(petId);
            }
        }
        else {
            pet = pet_controller_js_1.memoryPets.get(petId);
        }
        if (!pet) {
            res.status(404).json({ success: false, message: 'Pet listing not found' });
            return;
        }
        // Owner authorization
        if (pet.ownerId.toString() !== req.user.userId && !req.user.roles.includes('admin')) {
            res.status(403).json({ success: false, message: 'Only the listing owner can review applications' });
            return;
        }
        let apps = [];
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                apps = await AdoptionApplication_js_1.AdoptionApplication.find({ petId })
                    .populate('applicantId', 'fullName email phone city avatarUrl')
                    .sort({ createdAt: -1 });
            }
            catch {
                apps = Array.from(exports.memoryApplications.values()).filter((a) => a.petId === petId);
            }
        }
        else {
            apps = Array.from(exports.memoryApplications.values()).filter((a) => a.petId === petId);
        }
        res.status(200).json({
            success: true,
            data: apps,
        });
    }
    catch (error) {
        console.error('[GetApplicationsForPet Error]', error);
        res.status(500).json({ success: false, message: 'Failed to fetch applications for pet' });
    }
};
exports.getApplicationsForPet = getApplicationsForPet;
const getApplicationById = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Authentication required' });
            return;
        }
        const { id } = req.params;
        let application = null;
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                application = await AdoptionApplication_js_1.AdoptionApplication.findById(id)
                    .populate('petId')
                    .populate('applicantId', 'fullName email phone city avatarUrl');
            }
            catch {
                application = exports.memoryApplications.get(id);
            }
        }
        else {
            application = exports.memoryApplications.get(id);
        }
        if (!application) {
            res.status(404).json({ success: false, message: 'Application not found' });
            return;
        }
        res.status(200).json({
            success: true,
            data: application,
        });
    }
    catch (error) {
        console.error('[GetApplicationById Error]', error);
        res.status(500).json({ success: false, message: 'Failed to fetch application details' });
    }
};
exports.getApplicationById = getApplicationById;
const getMyApplications = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Authentication required' });
            return;
        }
        let apps = [];
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                apps = await AdoptionApplication_js_1.AdoptionApplication.find({ applicantId: req.user.userId })
                    .populate('petId', 'name species breed images city generalArea listingStatus')
                    .sort({ createdAt: -1 });
            }
            catch {
                apps = Array.from(exports.memoryApplications.values()).filter((a) => a.applicantId === req.user?.userId);
            }
        }
        else {
            apps = Array.from(exports.memoryApplications.values()).filter((a) => a.applicantId === req.user?.userId);
        }
        res.status(200).json({
            success: true,
            data: apps,
        });
    }
    catch (error) {
        console.error('[GetMyApplications Error]', error);
        res.status(500).json({ success: false, message: 'Failed to fetch adoption applications' });
    }
};
exports.getMyApplications = getMyApplications;

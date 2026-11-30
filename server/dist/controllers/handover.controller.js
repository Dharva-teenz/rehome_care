"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateApplicationStatus = exports.confirmHandover = exports.getHandover = exports.createHandover = exports.memoryHandovers = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Handover_js_1 = require("../models/Handover.js");
const AdoptionApplication_js_1 = require("../models/AdoptionApplication.js");
const Pet_js_1 = require("../models/Pet.js");
const pet_controller_js_1 = require("./pet.controller.js");
const application_controller_js_1 = require("./application.controller.js");
exports.memoryHandovers = new Map();
const getReferenceId = (value) => {
    if (value === null || value === undefined)
        return undefined;
    if (typeof value === 'string')
        return value;
    if (value instanceof mongoose_1.default.Types.ObjectId)
        return value.toString();
    if (typeof value === 'object' && '_id' in value) {
        return getReferenceId(value._id);
    }
    return undefined;
};
const hasAdminRole = (roles) => Array.isArray(roles) && roles.some((role) => role === 'admin');
const isPetOwnerForApplication = async (application, userId, fromDb) => {
    const populatedOwnerId = getReferenceId(application?.petId?.ownerId);
    if (populatedOwnerId) {
        return populatedOwnerId === userId;
    }
    const petId = getReferenceId(application?.petId);
    if (!petId) {
        return false;
    }
    if (fromDb && (0, pet_controller_js_1.isDbAvailable)()) {
        try {
            const pet = await Pet_js_1.Pet.findById(petId);
            const ownerId = getReferenceId(pet?.ownerId);
            if (ownerId) {
                return ownerId === userId;
            }
            const memoryPet = pet_controller_js_1.memoryPets.get(petId);
            return getReferenceId(memoryPet?.ownerId) === userId;
        }
        catch {
            const pet = pet_controller_js_1.memoryPets.get(petId);
            return getReferenceId(pet?.ownerId) === userId;
        }
    }
    const pet = pet_controller_js_1.memoryPets.get(petId);
    return getReferenceId(pet?.ownerId) === userId;
};
const createHandover = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Authentication required' });
            return;
        }
        const { applicationId } = req.params;
        const { agreedDate, locationDescription, safetyChecklistAcknowledged } = req.body;
        if (!agreedDate || !locationDescription) {
            res.status(400).json({ success: false, message: 'Agreed date and meeting location required' });
            return;
        }
        let application = null;
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                application = await AdoptionApplication_js_1.AdoptionApplication.findById(applicationId);
            }
            catch {
                application = application_controller_js_1.memoryApplications.get(applicationId) ?? null;
            }
            if (!application) {
                application = application_controller_js_1.memoryApplications.get(applicationId) ?? null;
            }
        }
        else {
            application = application_controller_js_1.memoryApplications.get(applicationId) ?? null;
        }
        if (!application) {
            res.status(404).json({ success: false, message: 'Application not found' });
            return;
        }
        let pet = null;
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                pet = await Pet_js_1.Pet.findById(getReferenceId(application.petId) ?? application.petId);
            }
            catch {
                pet = pet_controller_js_1.memoryPets.get(getReferenceId(application.petId) ?? '');
            }
            if (!pet) {
                pet = pet_controller_js_1.memoryPets.get(getReferenceId(application.petId) ?? '');
            }
        }
        else {
            pet = pet_controller_js_1.memoryPets.get(getReferenceId(application.petId) ?? '');
        }
        if (!pet) {
            res.status(404).json({ success: false, message: 'Pet listing not found' });
            return;
        }
        const isOwner = getReferenceId(pet.ownerId) === req.user.userId;
        if (!isOwner && !hasAdminRole(req.user.roles)) {
            res.status(403).json({ success: false, message: 'Only the pet owner can schedule the handover' });
            return;
        }
        const handoverRecord = {
            petId: pet._id,
            applicationId: application._id,
            ownerId: pet.ownerId,
            adopterId: application.applicantId,
            agreedDate: new Date(agreedDate),
            locationDescription,
            safetyChecklistAcknowledged: !!safetyChecklistAcknowledged,
            ownerConfirmed: false,
            adopterConfirmed: false,
            completionStatus: 'scheduled',
        };
        let savedHandover = null;
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                const doc = new Handover_js_1.Handover(handoverRecord);
                savedHandover = await doc.save();
            }
            catch {
                savedHandover = {
                    _id: `handover-mem-${Date.now()}`,
                    ...handoverRecord,
                };
                exports.memoryHandovers.set(savedHandover._id.toString(), savedHandover);
            }
        }
        else {
            savedHandover = {
                _id: `handover-mem-${Date.now()}`,
                ...handoverRecord,
            };
            exports.memoryHandovers.set(savedHandover._id.toString(), savedHandover);
        }
        application.applicationStatus = 'approved_for_handover';
        if ((0, pet_controller_js_1.isDbAvailable)() && typeof application.save === 'function') {
            try {
                await application.save();
            }
            catch {
                application_controller_js_1.memoryApplications.set(getReferenceId(application._id) ?? applicationId, application);
            }
        }
        else {
            application_controller_js_1.memoryApplications.set(getReferenceId(application._id) ?? applicationId, application);
        }
        res.status(201).json({
            success: true,
            message: 'Handover scheduled and safety checklist generated',
            data: savedHandover,
        });
    }
    catch (error) {
        console.error('[CreateHandover Error]', error);
        res.status(500).json({ success: false, message: 'Failed to schedule handover' });
    }
};
exports.createHandover = createHandover;
const getHandover = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Authentication required' });
            return;
        }
        const { id } = req.params;
        let handover = null;
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                handover = await Handover_js_1.Handover.findById(id)
                    .populate('petId', 'name breed species images')
                    .populate('ownerId', 'fullName city')
                    .populate('adopterId', 'fullName city phone');
            }
            catch {
                handover = exports.memoryHandovers.get(id);
            }
        }
        else {
            handover = exports.memoryHandovers.get(id);
        }
        if (!handover) {
            res.status(404).json({ success: false, message: 'Handover record not found' });
            return;
        }
        const isOwner = getReferenceId(handover.ownerId) === req.user.userId;
        const isAdopter = getReferenceId(handover.adopterId) === req.user.userId;
        const isAdmin = hasAdminRole(req.user.roles);
        if (!isOwner && !isAdopter && !isAdmin) {
            res.status(403).json({ success: false, message: 'Access denied' });
            return;
        }
        res.status(200).json({
            success: true,
            data: handover,
        });
    }
    catch (error) {
        console.error('[GetHandover Error]', error);
        res.status(500).json({ success: false, message: 'Failed to retrieve handover details' });
    }
};
exports.getHandover = getHandover;
const confirmHandover = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Authentication required' });
            return;
        }
        const { id } = req.params;
        let handover = null;
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                handover = await Handover_js_1.Handover.findById(id);
            }
            catch {
                handover = exports.memoryHandovers.get(id);
            }
        }
        else {
            handover = exports.memoryHandovers.get(id);
        }
        if (!handover) {
            res.status(404).json({ success: false, message: 'Handover record not found' });
            return;
        }
        const isOwner = getReferenceId(handover.ownerId) === req.user.userId;
        const isAdopter = getReferenceId(handover.adopterId) === req.user.userId;
        if (!isOwner && !isAdopter) {
            res.status(403).json({ success: false, message: 'Only agreed parties can confirm handover' });
            return;
        }
        if (isOwner) {
            handover.ownerConfirmed = true;
            handover.ownerConfirmedAt = new Date();
        }
        if (isAdopter) {
            handover.adopterConfirmed = true;
            handover.adopterConfirmedAt = new Date();
        }
        let isFullyCompleted = false;
        if (handover.ownerConfirmed && handover.adopterConfirmed) {
            handover.completionStatus = 'completed';
            handover.completedAt = new Date();
            isFullyCompleted = true;
            if ((0, pet_controller_js_1.isDbAvailable)()) {
                try {
                    await Pet_js_1.Pet.findByIdAndUpdate(handover.petId, {
                        listingStatus: 'adopted',
                        adoptedAt: new Date(),
                    });
                    await AdoptionApplication_js_1.AdoptionApplication.findByIdAndUpdate(handover.applicationId, {
                        applicationStatus: 'completed',
                    });
                }
                catch {
                    const p = pet_controller_js_1.memoryPets.get(getReferenceId(handover.petId) ?? '');
                    if (p)
                        p.listingStatus = 'adopted';
                    const applicationKey = getReferenceId(handover.applicationId);
                    const memoryApplication = applicationKey
                        ? application_controller_js_1.memoryApplications.get(applicationKey)
                        : undefined;
                    if (memoryApplication)
                        memoryApplication.applicationStatus = 'completed';
                }
            }
            else {
                const p = pet_controller_js_1.memoryPets.get(getReferenceId(handover.petId) ?? '');
                if (p)
                    p.listingStatus = 'adopted';
                const applicationKey = getReferenceId(handover.applicationId);
                const memoryApplication = applicationKey ? application_controller_js_1.memoryApplications.get(applicationKey) : undefined;
                if (memoryApplication)
                    memoryApplication.applicationStatus = 'completed';
            }
        }
        if ((0, pet_controller_js_1.isDbAvailable)() && typeof handover.save === 'function') {
            await handover.save();
        }
        else {
            exports.memoryHandovers.set(id, handover);
        }
        res.status(200).json({
            success: true,
            data: handover,
            message: isFullyCompleted
                ? 'Handover mutually confirmed! Pet adoption is officially completed.'
                : isOwner
                    ? 'Owner confirmation recorded. Waiting for adopter confirmation.'
                    : 'Adopter confirmation recorded. Waiting for owner confirmation.',
        });
    }
    catch (error) {
        console.error('[ConfirmHandover Error]', error);
        res.status(500).json({ success: false, message: 'Failed to confirm handover' });
    }
};
exports.confirmHandover = confirmHandover;
const updateApplicationStatus = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Authentication required' });
            return;
        }
        const { id } = req.params;
        const { status, reviewerNotes } = req.body;
        const validStatuses = ['under_review', 'shortlisted', 'declined', 'withdrawn'];
        if (!validStatuses.includes(status)) {
            res.status(400).json({ success: false, message: 'Invalid status' });
            return;
        }
        let application = null;
        let fromDb = false;
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                application = await AdoptionApplication_js_1.AdoptionApplication.findById(id);
                fromDb = !!application;
            }
            catch {
                application = application_controller_js_1.memoryApplications.get(id) ?? null;
            }
            if (!application) {
                application = application_controller_js_1.memoryApplications.get(id) ?? null;
            }
        }
        else {
            application = application_controller_js_1.memoryApplications.get(id) ?? null;
        }
        if (!application) {
            res.status(404).json({ success: false, message: 'Application not found' });
            return;
        }
        const isOwner = await isPetOwnerForApplication(application, req.user.userId, fromDb);
        if (!isOwner && !hasAdminRole(req.user.roles)) {
            res.status(403).json({
                success: false,
                message: 'Only the pet owner or an admin can update application status',
            });
            return;
        }
        application.applicationStatus = status;
        if (reviewerNotes) {
            application.reviewerNotes = reviewerNotes;
        }
        application.statusChangedAt = new Date();
        application.updatedAt = new Date();
        const applicationKey = getReferenceId(application._id) ?? id;
        if ((0, pet_controller_js_1.isDbAvailable)() && typeof application.save === 'function') {
            try {
                await application.save();
            }
            catch {
                application_controller_js_1.memoryApplications.set(applicationKey, application);
            }
        }
        else {
            application_controller_js_1.memoryApplications.set(applicationKey, application);
        }
        res.status(200).json({
            success: true,
            message: `Application marked as ${status}`,
            data: application,
        });
    }
    catch (error) {
        console.error('[UpdateStatus Error]', error);
        res.status(500).json({ success: false, message: 'Failed to update status' });
    }
};
exports.updateApplicationStatus = updateApplicationStatus;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateApplicationStatus = exports.confirmHandover = exports.getHandover = exports.createHandover = exports.memoryHandovers = void 0;
const Handover_js_1 = require("../models/Handover.js");
const AdoptionApplication_js_1 = require("../models/AdoptionApplication.js");
const Pet_js_1 = require("../models/Pet.js");
const pet_controller_js_1 = require("./pet.controller.js");
const application_controller_js_1 = require("./application.controller.js");
exports.memoryHandovers = new Map();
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
                application = application_controller_js_1.memoryApplications.get(applicationId);
            }
        }
        else {
            application = application_controller_js_1.memoryApplications.get(applicationId);
        }
        if (!application) {
            res.status(404).json({ success: false, message: 'Application not found' });
            return;
        }
        let pet = null;
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                pet = await Pet_js_1.Pet.findById(application.petId);
            }
            catch {
                pet = pet_controller_js_1.memoryPets.get(application.petId.toString());
            }
        }
        else {
            pet = pet_controller_js_1.memoryPets.get(application.petId.toString());
        }
        if (!pet) {
            res.status(404).json({ success: false, message: 'Pet listing not found' });
            return;
        }
        // Only the pet owner can schedule the handover
        if (pet.ownerId.toString() !== req.user.userId && !req.user.roles.includes('admin')) {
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
                application.applicationStatus = 'approved_for_handover';
                await application.save();
            }
            catch {
                savedHandover = {
                    _id: `handover-mem-${Date.now()}`,
                    ...handoverRecord,
                };
                exports.memoryHandovers.set(savedHandover._id.toString(), savedHandover);
                application.applicationStatus = 'approved_for_handover';
            }
        }
        else {
            savedHandover = {
                _id: `handover-mem-${Date.now()}`,
                ...handoverRecord,
            };
            exports.memoryHandovers.set(savedHandover._id.toString(), savedHandover);
            application.applicationStatus = 'approved_for_handover';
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
        // Access guard: only owner, adopter, or admin can access handover details
        const isOwner = handover.ownerId.toString() === req.user.userId || handover.ownerId?._id?.toString() === req.user.userId;
        const isAdopter = handover.adopterId.toString() === req.user.userId || handover.adopterId?._id?.toString() === req.user.userId;
        const isAdmin = req.user.roles.includes('admin');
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
        const isOwner = handover.ownerId.toString() === req.user.userId;
        const isAdopter = handover.adopterId.toString() === req.user.userId;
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
        // Dual Confirmation Rule: Both sides must confirm to complete adoption
        let isFullyCompleted = false;
        if (handover.ownerConfirmed && handover.adopterConfirmed) {
            handover.completionStatus = 'completed';
            handover.completedAt = new Date();
            isFullyCompleted = true;
            // Update Pet status to 'adopted'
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
                    const p = pet_controller_js_1.memoryPets.get(handover.petId.toString());
                    if (p)
                        p.listingStatus = 'adopted';
                }
            }
            else {
                const p = pet_controller_js_1.memoryPets.get(handover.petId.toString());
                if (p)
                    p.listingStatus = 'adopted';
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
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                application = await AdoptionApplication_js_1.AdoptionApplication.findById(id);
            }
            catch {
                application = null;
            }
        }
        if (!application) {
            res.status(404).json({ success: false, message: 'Application not found' });
            return;
        }
        application.applicationStatus = status;
        if (reviewerNotes) {
            application.reviewerNotes = reviewerNotes;
        }
        application.statusChangedAt = new Date();
        if ((0, pet_controller_js_1.isDbAvailable)() && typeof application.save === 'function') {
            await application.save();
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

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveReport = exports.getReports = exports.rejectPet = exports.approvePet = exports.getPendingPets = exports.getDashboardMetrics = void 0;
const User_js_1 = require("../models/User.js");
const Pet_js_1 = require("../models/Pet.js");
const AdoptionApplication_js_1 = require("../models/AdoptionApplication.js");
const Handover_js_1 = require("../models/Handover.js");
const Report_js_1 = require("../models/Report.js");
const pet_controller_js_1 = require("./pet.controller.js");
const application_controller_js_1 = require("./application.controller.js");
const report_controller_js_1 = require("./report.controller.js");
const getDashboardMetrics = async (req, res) => {
    try {
        let totalUsers = 0;
        let pendingPets = 0;
        let availablePets = 0;
        let totalApplications = 0;
        let completedAdoptions = 0;
        let openReports = 0;
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                [
                    totalUsers,
                    pendingPets,
                    availablePets,
                    totalApplications,
                    completedAdoptions,
                    openReports,
                ] = await Promise.all([
                    User_js_1.User.countDocuments({ accountStatus: 'active' }),
                    Pet_js_1.Pet.countDocuments({ listingStatus: 'pending_review' }),
                    Pet_js_1.Pet.countDocuments({ listingStatus: 'approved' }),
                    AdoptionApplication_js_1.AdoptionApplication.countDocuments(),
                    Handover_js_1.Handover.countDocuments({ completionStatus: 'completed' }),
                    Report_js_1.Report.countDocuments({ status: 'open' }),
                ]);
            }
            catch {
                const petsList = Array.from(pet_controller_js_1.memoryPets.values());
                pendingPets = petsList.filter((p) => p.listingStatus === 'pending_review').length;
                availablePets = petsList.filter((p) => p.listingStatus === 'approved').length;
                totalApplications = application_controller_js_1.memoryApplications.size;
                openReports = Array.from(report_controller_js_1.memoryReports.values()).filter((r) => r.status === 'open').length;
                totalUsers = 4;
            }
        }
        else {
            const petsList = Array.from(pet_controller_js_1.memoryPets.values());
            pendingPets = petsList.filter((p) => p.listingStatus === 'pending_review').length;
            availablePets = petsList.filter((p) => p.listingStatus === 'approved').length;
            totalApplications = application_controller_js_1.memoryApplications.size;
            openReports = Array.from(report_controller_js_1.memoryReports.values()).filter((r) => r.status === 'open').length;
            totalUsers = 4;
        }
        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                pendingPets,
                availablePets,
                totalApplications,
                completedAdoptions,
                openReports,
            },
        });
    }
    catch (error) {
        console.error('[GetDashboardMetrics Error]', error);
        res.status(500).json({ success: false, message: 'Failed to retrieve dashboard metrics' });
    }
};
exports.getDashboardMetrics = getDashboardMetrics;
const getPendingPets = async (req, res) => {
    try {
        let pets = [];
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                pets = await Pet_js_1.Pet.find({ listingStatus: 'pending_review' })
                    .populate('ownerId', 'fullName email phone city avatarUrl')
                    .sort({ createdAt: -1 });
            }
            catch {
                pets = Array.from(pet_controller_js_1.memoryPets.values()).filter((p) => p.listingStatus === 'pending_review');
            }
        }
        else {
            pets = Array.from(pet_controller_js_1.memoryPets.values()).filter((p) => p.listingStatus === 'pending_review');
        }
        res.status(200).json({
            success: true,
            data: pets,
        });
    }
    catch (error) {
        console.error('[GetPendingPets Error]', error);
        res.status(500).json({ success: false, message: 'Failed to fetch pending pets' });
    }
};
exports.getPendingPets = getPendingPets;
const approvePet = async (req, res) => {
    try {
        const { id } = req.params;
        let pet = null;
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                pet = await Pet_js_1.Pet.findById(id);
            }
            catch {
                pet = pet_controller_js_1.memoryPets.get(id);
            }
        }
        else {
            pet = pet_controller_js_1.memoryPets.get(id);
        }
        if (!pet) {
            res.status(404).json({ success: false, message: 'Pet listing not found' });
            return;
        }
        pet.listingStatus = 'approved';
        pet.moderatedBy = req.user?.userId;
        pet.moderatedAt = new Date();
        pet.moderationFeedback = null;
        pet.updatedAt = new Date();
        if ((0, pet_controller_js_1.isDbAvailable)() && typeof pet.save === 'function') {
            await pet.save();
        }
        else {
            pet_controller_js_1.memoryPets.set(id, pet);
        }
        res.status(200).json({
            success: true,
            message: 'Pet listing approved and published publicly',
            data: pet,
        });
    }
    catch (error) {
        console.error('[ApprovePet Error]', error);
        res.status(500).json({ success: false, message: 'Failed to approve listing' });
    }
};
exports.approvePet = approvePet;
const rejectPet = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;
        if (!reason || reason.trim().length < 5) {
            res.status(400).json({
                success: false,
                message: 'A rejection reason (min 5 characters) is required for transparency',
            });
            return;
        }
        let pet = null;
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                pet = await Pet_js_1.Pet.findById(id);
            }
            catch {
                pet = pet_controller_js_1.memoryPets.get(id);
            }
        }
        else {
            pet = pet_controller_js_1.memoryPets.get(id);
        }
        if (!pet) {
            res.status(404).json({ success: false, message: 'Pet listing not found' });
            return;
        }
        pet.listingStatus = 'rejected';
        pet.moderatedBy = req.user?.userId;
        pet.moderatedAt = new Date();
        pet.moderationFeedback = reason.trim();
        pet.updatedAt = new Date();
        if ((0, pet_controller_js_1.isDbAvailable)() && typeof pet.save === 'function') {
            await pet.save();
        }
        else {
            pet_controller_js_1.memoryPets.set(id, pet);
        }
        res.status(200).json({
            success: true,
            message: 'Pet listing rejected with feedback provided',
            data: pet,
        });
    }
    catch (error) {
        console.error('[RejectPet Error]', error);
        res.status(500).json({ success: false, message: 'Failed to reject listing' });
    }
};
exports.rejectPet = rejectPet;
const getReports = async (req, res) => {
    try {
        let reports = [];
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                reports = await Report_js_1.Report.find()
                    .populate('reporterId', 'fullName email city')
                    .sort({ createdAt: -1 });
            }
            catch {
                reports = Array.from(report_controller_js_1.memoryReports.values());
            }
        }
        else {
            reports = Array.from(report_controller_js_1.memoryReports.values());
        }
        res.status(200).json({
            success: true,
            data: reports,
        });
    }
    catch (error) {
        console.error('[GetReports Error]', error);
        res.status(500).json({ success: false, message: 'Failed to fetch reports' });
    }
};
exports.getReports = getReports;
const resolveReport = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, resolutionNotes } = req.body;
        const validStatuses = ['investigating', 'resolved', 'dismissed'];
        if (!validStatuses.includes(status)) {
            res.status(400).json({ success: false, message: 'Invalid report status' });
            return;
        }
        let report = null;
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                report = await Report_js_1.Report.findById(id);
            }
            catch {
                report = report_controller_js_1.memoryReports.get(id);
            }
        }
        else {
            report = report_controller_js_1.memoryReports.get(id);
        }
        if (!report) {
            res.status(404).json({ success: false, message: 'Report record not found' });
            return;
        }
        report.status = status;
        report.reviewedBy = req.user?.userId;
        if (resolutionNotes) {
            report.resolutionNotes = resolutionNotes;
        }
        report.updatedAt = new Date();
        if ((0, pet_controller_js_1.isDbAvailable)() && typeof report.save === 'function') {
            await report.save();
        }
        else {
            report_controller_js_1.memoryReports.set(id, report);
        }
        res.status(200).json({
            success: true,
            message: `Report status updated to ${status}`,
            data: report,
        });
    }
    catch (error) {
        console.error('[ResolveReport Error]', error);
        res.status(500).json({ success: false, message: 'Failed to update report' });
    }
};
exports.resolveReport = resolveReport;

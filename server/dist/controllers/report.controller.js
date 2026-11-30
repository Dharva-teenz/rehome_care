"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createReport = exports.memoryReports = void 0;
const Report_js_1 = require("../models/Report.js");
const pet_controller_js_1 = require("./pet.controller.js");
exports.memoryReports = new Map();
const createReport = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Authentication required' });
            return;
        }
        const { targetType, targetId, category, description } = req.body;
        if (!targetType || !targetId || !category || !description) {
            res.status(400).json({ success: false, message: 'Missing required report fields' });
            return;
        }
        const reportRecord = {
            reporterId: req.user.userId,
            targetType,
            targetId,
            category,
            description: description.trim(),
            status: 'open',
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        let savedReport = null;
        if ((0, pet_controller_js_1.isDbAvailable)()) {
            try {
                const doc = new Report_js_1.Report(reportRecord);
                savedReport = await doc.save();
            }
            catch {
                savedReport = {
                    _id: `rep-mem-${Date.now()}`,
                    ...reportRecord,
                };
                exports.memoryReports.set(savedReport._id.toString(), savedReport);
            }
        }
        else {
            savedReport = {
                _id: `rep-mem-${Date.now()}`,
                ...reportRecord,
            };
            exports.memoryReports.set(savedReport._id.toString(), savedReport);
        }
        res.status(201).json({
            success: true,
            message: 'Safety report submitted. Our welfare moderators will investigate promptly.',
            data: savedReport,
        });
    }
    catch (error) {
        console.error('[CreateReport Error]', error);
        res.status(500).json({ success: false, message: 'Failed to submit report' });
    }
};
exports.createReport = createReport;

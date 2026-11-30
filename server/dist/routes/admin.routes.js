"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const admin_controller_js_1 = require("../controllers/admin.controller.js");
const auth_middleware_js_1 = require("../middleware/auth.middleware.js");
const router = (0, express_1.Router)();
// All Admin Endpoints strictly require token and admin role!
router.use(auth_middleware_js_1.authenticate);
router.use(auth_middleware_js_1.requireAdmin);
router.get('/dashboard', admin_controller_js_1.getDashboardMetrics);
router.get('/pets/pending', admin_controller_js_1.getPendingPets);
router.post('/pets/:id/approve', admin_controller_js_1.approvePet);
router.post('/pets/:id/reject', admin_controller_js_1.rejectPet);
router.get('/reports', admin_controller_js_1.getReports);
router.patch('/reports/:id', admin_controller_js_1.resolveReport);
exports.default = router;

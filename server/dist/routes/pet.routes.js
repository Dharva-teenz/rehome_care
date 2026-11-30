"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const pet_controller_js_1 = require("../controllers/pet.controller.js");
const application_controller_js_1 = require("../controllers/application.controller.js");
const handover_controller_js_1 = require("../controllers/handover.controller.js");
const favorite_controller_js_1 = require("../controllers/favorite.controller.js");
const upload_controller_js_1 = require("../controllers/upload.controller.js");
const auth_middleware_js_1 = require("../middleware/auth.middleware.js");
const router = (0, express_1.Router)();
// Public Discovery & Favorites
router.get('/', pet_controller_js_1.getPublicPets);
router.post('/favorites/toggle', auth_middleware_js_1.authenticate, favorite_controller_js_1.toggleFavorite);
router.get('/favorites/me', auth_middleware_js_1.authenticate, favorite_controller_js_1.getMyFavorites);
// Handover Endpoints (placed before /:id)
router.post('/applications/:applicationId/handover', auth_middleware_js_1.authenticate, handover_controller_js_1.createHandover);
router.get('/handovers/:id', auth_middleware_js_1.authenticate, handover_controller_js_1.getHandover);
router.post('/handovers/:id/confirm', auth_middleware_js_1.authenticate, handover_controller_js_1.confirmHandover);
// Application Status & Details (placed before /:id)
router.get('/applications/:id', auth_middleware_js_1.authenticate, application_controller_js_1.getApplicationById);
router.patch('/applications/:id/status', auth_middleware_js_1.authenticate, handover_controller_js_1.updateApplicationStatus);
// User Self Listings & Applications (placed before /:id)
router.get('/me/listings', auth_middleware_js_1.authenticate, pet_controller_js_1.getMyPets);
router.get('/me/applications', auth_middleware_js_1.authenticate, application_controller_js_1.getMyApplications);
router.get('/uploads/signature', auth_middleware_js_1.authenticate, upload_controller_js_1.getUploadSignature);
// Pet Actions
router.post('/', auth_middleware_js_1.authenticate, pet_controller_js_1.createPet);
router.post('/:id/applications', auth_middleware_js_1.authenticate, application_controller_js_1.submitApplication);
router.get('/:id/applications', auth_middleware_js_1.authenticate, application_controller_js_1.getApplicationsForPet);
router.post('/:id/submit', auth_middleware_js_1.authenticate, pet_controller_js_1.submitPetForReview);
router.post('/:id/withdraw', auth_middleware_js_1.authenticate, pet_controller_js_1.withdrawPet);
router.patch('/:id', auth_middleware_js_1.authenticate, pet_controller_js_1.updatePet);
router.get('/:id', pet_controller_js_1.getPetById);
exports.default = router;

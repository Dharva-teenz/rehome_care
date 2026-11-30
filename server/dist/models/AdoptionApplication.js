"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdoptionApplication = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const adoptionApplicationSchema = new mongoose_1.Schema({
    petId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Pet', required: true, index: true },
    applicantId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    introduction: { type: String, required: true },
    livingSituation: {
        homeType: { type: String, enum: ['apartment', 'independent_house', 'farmhouse', 'other'], required: true },
        isOwnOrRent: { type: String, enum: ['own', 'rent'], required: true },
        hasOutdoorSpace: { type: Boolean, default: false },
    },
    experience: { type: String, required: true },
    householdDetails: {
        adultsCount: { type: Number, default: 1 },
        childrenCount: { type: Number, default: 0 },
        allMembersAgree: { type: Boolean, required: true },
        otherPetsInHome: { type: String, default: 'None' },
    },
    careCommitment: {
        dailyHoursAvailable: { type: Number, required: true },
        careArrangementWhenAway: { type: String, required: true },
    },
    reasonForAdoption: { type: String, required: true },
    agreementToTerms: { type: Boolean, required: true },
    applicationStatus: {
        type: String,
        enum: ['submitted', 'under_review', 'shortlisted', 'approved_for_handover', 'declined', 'withdrawn', 'completed'],
        default: 'submitted',
        index: true,
    },
    reviewerNotes: { type: String, default: null },
    statusChangedAt: { type: Date, default: Date.now },
}, { timestamps: true });
// Prevent duplicate active applications from the same user for the same pet
adoptionApplicationSchema.index({ petId: 1, applicantId: 1 }, { unique: true, partialFilterExpression: { applicationStatus: { $in: ['submitted', 'under_review', 'shortlisted', 'approved_for_handover'] } } });
exports.AdoptionApplication = mongoose_1.default.model('AdoptionApplication', adoptionApplicationSchema);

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
exports.Pet = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const petSchema = new mongoose_1.Schema({
    ownerId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    species: { type: String, enum: ['dog', 'cat', 'rabbit', 'bird', 'other'], required: true, index: true },
    breed: { type: String, default: 'Mixed Breed', trim: true },
    ageYears: { type: Number, default: 0, min: 0 },
    ageMonths: { type: Number, default: 0, min: 0, max: 11 },
    gender: { type: String, enum: ['male', 'female', 'unknown'], required: true },
    size: { type: String, enum: ['small', 'medium', 'large', 'extra_large'], required: true },
    description: { type: String, required: true },
    images: [
        {
            url: { type: String, required: true },
            publicId: { type: String },
            isPrimary: { type: Boolean, default: false },
        },
    ],
    city: { type: String, required: true, trim: true, index: true },
    generalArea: { type: String, required: true, trim: true },
    healthDetails: {
        isVaccinated: { type: Boolean, default: false },
        vaccinationDetails: { type: String, default: '' },
        isSterilized: { type: Boolean, default: false },
        medicalConditions: { type: String, default: '' },
        specialCareNeeds: { type: String, default: '' },
    },
    temperament: [{ type: String }],
    rehomingReason: { type: String, required: true },
    urgency: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    listingStatus: {
        type: String,
        enum: ['draft', 'pending_review', 'approved', 'changes_requested', 'rejected', 'in_progress', 'adopted', 'withdrawn'],
        default: 'pending_review',
        index: true,
    },
    moderationFeedback: { type: String, default: null },
    moderatedBy: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', default: null },
    moderatedAt: { type: Date, default: null },
    adoptedAt: { type: Date, default: null },
}, { timestamps: true });
petSchema.index({ city: 1, species: 1, listingStatus: 1 });
exports.Pet = mongoose_1.default.model('Pet', petSchema);

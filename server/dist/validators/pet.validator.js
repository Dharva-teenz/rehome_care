"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updatePetSchema = exports.createPetSchema = void 0;
const zod_1 = require("zod");
exports.createPetSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Pet name is required').trim(),
    species: zod_1.z.enum(['dog', 'cat', 'rabbit', 'bird', 'other']),
    breed: zod_1.z.string().default('Mixed Breed').transform((val) => val.trim() || 'Mixed Breed'),
    ageYears: zod_1.z.coerce.number().min(0, 'Age years must be 0 or greater').default(0),
    ageMonths: zod_1.z.coerce.number().min(0).max(11, 'Months must be between 0 and 11').default(0),
    gender: zod_1.z.enum(['male', 'female', 'unknown']),
    size: zod_1.z.enum(['small', 'medium', 'large', 'extra_large']),
    description: zod_1.z.string().min(10, 'Please provide at least 10 characters description'),
    images: zod_1.z
        .array(zod_1.z.object({
        url: zod_1.z.string().url('Image must be a valid URL'),
        publicId: zod_1.z.string().optional(),
        isPrimary: zod_1.z.boolean().default(false),
    }))
        .min(1, 'At least one photo is required')
        .max(6, 'Maximum 6 photos allowed'),
    city: zod_1.z.string().min(2, 'City is required').trim(),
    generalArea: zod_1.z.string().min(2, 'General area is required').trim(),
    healthDetails: zod_1.z
        .object({
        isVaccinated: zod_1.z.boolean().default(false),
        vaccinationDetails: zod_1.z.string().default(''),
        isSterilized: zod_1.z.boolean().default(false),
        medicalConditions: zod_1.z.string().default(''),
        specialCareNeeds: zod_1.z.string().default(''),
    })
        .default({
        isVaccinated: false,
        vaccinationDetails: '',
        isSterilized: false,
        medicalConditions: '',
        specialCareNeeds: '',
    }),
    temperament: zod_1.z.array(zod_1.z.string()).default([]),
    rehomingReason: zod_1.z.string().min(5, 'Please provide reason for rehoming'),
    urgency: zod_1.z.enum(['low', 'medium', 'high']).default('medium'),
    isDraft: zod_1.z.boolean().default(false),
});
exports.updatePetSchema = exports.createPetSchema.partial();

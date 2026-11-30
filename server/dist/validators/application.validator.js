"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApplicationSchema = void 0;
const zod_1 = require("zod");
exports.createApplicationSchema = zod_1.z.object({
    introduction: zod_1.z.string().min(10, 'Please introduce yourself and your household (min 10 characters)'),
    livingSituation: zod_1.z.object({
        homeType: zod_1.z.enum(['apartment', 'independent_house', 'farmhouse', 'other']),
        isOwnOrRent: zod_1.z.enum(['own', 'rent']),
        hasOutdoorSpace: zod_1.z.boolean().default(false),
    }),
    experience: zod_1.z.string().min(5, 'Please describe your previous pet care experience'),
    householdDetails: zod_1.z.object({
        adultsCount: zod_1.z.coerce.number().min(1, 'At least 1 adult required').default(1),
        childrenCount: zod_1.z.coerce.number().min(0).default(0),
        allMembersAgree: zod_1.z.boolean().refine((val) => val === true, {
            message: 'All household members must agree to the adoption',
        }),
        otherPetsInHome: zod_1.z.string().default('None'),
    }),
    careCommitment: zod_1.z.object({
        dailyHoursAvailable: zod_1.z.coerce.number().min(1, 'Please specify daily hours available for pet care'),
        careArrangementWhenAway: zod_1.z.string().min(5, 'Please specify care arrangements when away'),
    }),
    reasonForAdoption: zod_1.z.string().min(10, 'Please describe why you wish to adopt this pet'),
    agreementToTerms: zod_1.z.boolean().refine((val) => val === true, {
        message: 'You must agree to responsible adoption practices',
    }),
});

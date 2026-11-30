import { z } from 'zod';

export const createApplicationSchema = z.object({
  introduction: z.string().min(10, 'Please introduce yourself and your household (min 10 characters)'),
  livingSituation: z.object({
    homeType: z.enum(['apartment', 'independent_house', 'farmhouse', 'other']),
    isOwnOrRent: z.enum(['own', 'rent']),
    hasOutdoorSpace: z.boolean().default(false),
  }),
  experience: z.string().min(5, 'Please describe your previous pet care experience'),
  householdDetails: z.object({
    adultsCount: z.coerce.number().min(1, 'At least 1 adult required').default(1),
    childrenCount: z.coerce.number().min(0).default(0),
    allMembersAgree: z.boolean().refine((val) => val === true, {
      message: 'All household members must agree to the adoption',
    }),
    otherPetsInHome: z.string().default('None'),
  }),
  careCommitment: z.object({
    dailyHoursAvailable: z.coerce.number().min(1, 'Please specify daily hours available for pet care'),
    careArrangementWhenAway: z.string().min(5, 'Please specify care arrangements when away'),
  }),
  reasonForAdoption: z.string().min(10, 'Please describe why you wish to adopt this pet'),
  agreementToTerms: z.boolean().refine((val) => val === true, {
    message: 'You must agree to responsible adoption practices',
  }),
});

export type CreateApplicationInput = z.infer<typeof createApplicationSchema>;

import { z } from 'zod';

export const createPetSchema = z.object({
  name: z.string().min(1, 'Pet name is required').trim(),
  species: z.enum(['dog', 'cat', 'rabbit', 'bird', 'other']),
  breed: z.string().default('Mixed Breed').transform((val) => val.trim() || 'Mixed Breed'),
  ageYears: z.coerce.number().min(0, 'Age years must be 0 or greater').default(0),
  ageMonths: z.coerce.number().min(0).max(11, 'Months must be between 0 and 11').default(0),
  gender: z.enum(['male', 'female', 'unknown']),
  size: z.enum(['small', 'medium', 'large', 'extra_large']),
  description: z.string().min(10, 'Please provide at least 10 characters description'),
  images: z
    .array(
      z.object({
        url: z.string().url('Image must be a valid URL'),
        publicId: z.string().optional(),
        isPrimary: z.boolean().default(false),
      })
    )
    .min(1, 'At least one photo is required')
    .max(6, 'Maximum 6 photos allowed'),
  city: z.string().min(2, 'City is required').trim(),
  generalArea: z.string().min(2, 'General area is required').trim(),
  healthDetails: z
    .object({
      isVaccinated: z.boolean().default(false),
      vaccinationDetails: z.string().default(''),
      isSterilized: z.boolean().default(false),
      medicalConditions: z.string().default(''),
      specialCareNeeds: z.string().default(''),
    })
    .default({
      isVaccinated: false,
      vaccinationDetails: '',
      isSterilized: false,
      medicalConditions: '',
      specialCareNeeds: '',
    }),
  temperament: z.array(z.string()).default([]),
  rehomingReason: z.string().min(5, 'Please provide reason for rehoming'),
  urgency: z.enum(['low', 'medium', 'high']).default('medium'),
  isDraft: z.boolean().default(false),
});

export const updatePetSchema = createPetSchema.partial();

export type CreatePetInput = z.infer<typeof createPetSchema>;
export type UpdatePetInput = z.infer<typeof updatePetSchema>;

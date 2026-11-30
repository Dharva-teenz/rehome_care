import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IPetImage {
  url: string;
  publicId?: string;
  isPrimary?: boolean;
}

export interface IPetHealth {
  isVaccinated: boolean;
  vaccinationDetails?: string;
  isSterilized: boolean;
  medicalConditions?: string;
  specialCareNeeds?: string;
}

export interface IPet extends Document {
  ownerId: Types.ObjectId;
  name: string;
  species: 'dog' | 'cat' | 'rabbit' | 'bird' | 'other';
  breed: string;
  ageYears: number;
  ageMonths: number;
  gender: 'male' | 'female' | 'unknown';
  size: 'small' | 'medium' | 'large' | 'extra_large';
  description: string;
  images: IPetImage[];
  city: string;
  generalArea: string;
  healthDetails: IPetHealth;
  temperament: string[];
  rehomingReason: string;
  urgency: 'low' | 'medium' | 'high';
  listingStatus: 'draft' | 'pending_review' | 'approved' | 'changes_requested' | 'rejected' | 'in_progress' | 'adopted' | 'withdrawn';
  moderationFeedback?: string;
  moderatedBy?: Types.ObjectId;
  moderatedAt?: Date;
  adoptedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const petSchema = new Schema<IPet>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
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
    moderatedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    moderatedAt: { type: Date, default: null },
    adoptedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

petSchema.index({ city: 1, species: 1, listingStatus: 1 });

export const Pet = mongoose.model<IPet>('Pet', petSchema);

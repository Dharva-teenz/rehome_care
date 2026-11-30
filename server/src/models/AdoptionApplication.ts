import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IAdoptionApplication extends Document {
  petId: Types.ObjectId;
  applicantId: Types.ObjectId;
  introduction: string;
  livingSituation: {
    homeType: 'apartment' | 'independent_house' | 'farmhouse' | 'other';
    isOwnOrRent: 'own' | 'rent';
    hasOutdoorSpace: boolean;
  };
  experience: string;
  householdDetails: {
    adultsCount: number;
    childrenCount: number;
    allMembersAgree: boolean;
    otherPetsInHome: string;
  };
  careCommitment: {
    dailyHoursAvailable: number;
    careArrangementWhenAway: string;
  };
  reasonForAdoption: string;
  agreementToTerms: boolean;
  applicationStatus: 'submitted' | 'under_review' | 'shortlisted' | 'approved_for_handover' | 'declined' | 'withdrawn' | 'completed';
  reviewerNotes?: string;
  statusChangedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const adoptionApplicationSchema = new Schema<IAdoptionApplication>(
  {
    petId: { type: Schema.Types.ObjectId, ref: 'Pet', required: true, index: true },
    applicantId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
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
  },
  { timestamps: true }
);

// Prevent duplicate active applications from the same user for the same pet
adoptionApplicationSchema.index(
  { petId: 1, applicantId: 1 },
  { unique: true, partialFilterExpression: { applicationStatus: { $in: ['submitted', 'under_review', 'shortlisted', 'approved_for_handover'] } } }
);

export const AdoptionApplication = mongoose.model<IAdoptionApplication>('AdoptionApplication', adoptionApplicationSchema);

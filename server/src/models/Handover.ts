import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IHandover extends Document {
  petId: Types.ObjectId;
  applicationId: Types.ObjectId;
  ownerId: Types.ObjectId;
  adopterId: Types.ObjectId;
  agreedDate: Date;
  locationDescription: string;
  safetyChecklistAcknowledged: boolean;
  ownerConfirmed: boolean;
  ownerConfirmedAt?: Date;
  adopterConfirmed: boolean;
  adopterConfirmedAt?: Date;
  completionStatus: 'scheduled' | 'completed' | 'cancelled';
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const handoverSchema = new Schema<IHandover>(
  {
    petId: { type: Schema.Types.ObjectId, ref: 'Pet', required: true, index: true },
    applicationId: { type: Schema.Types.ObjectId, ref: 'AdoptionApplication', required: true, index: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    adopterId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    agreedDate: { type: Date, required: true },
    locationDescription: { type: String, required: true },
    safetyChecklistAcknowledged: { type: Boolean, default: false },
    ownerConfirmed: { type: Boolean, default: false },
    ownerConfirmedAt: { type: Date, default: null },
    adopterConfirmed: { type: Boolean, default: false },
    adopterConfirmedAt: { type: Date, default: null },
    completionStatus: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled'],
      default: 'scheduled',
      index: true,
    },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Handover = mongoose.model<IHandover>('Handover', handoverSchema);

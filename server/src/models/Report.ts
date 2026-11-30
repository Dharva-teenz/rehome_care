import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IReport extends Document {
  reporterId: Types.ObjectId;
  targetType: 'pet' | 'user' | 'application';
  targetId: string;
  category:
    | 'suspicious_listing'
    | 'sales_commercial_activity'
    | 'welfare_concern'
    | 'misleading_details'
    | 'harassment'
    | 'fraud'
    | 'other';
  description: string;
  status: 'open' | 'investigating' | 'resolved' | 'dismissed';
  reviewedBy?: Types.ObjectId;
  resolutionNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const reportSchema = new Schema<IReport>(
  {
    reporterId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    targetType: { type: String, enum: ['pet', 'user', 'application'], required: true },
    targetId: { type: String, required: true, index: true },
    category: {
      type: String,
      enum: [
        'suspicious_listing',
        'sales_commercial_activity',
        'welfare_concern',
        'misleading_details',
        'harassment',
        'fraud',
        'other',
      ],
      required: true,
      index: true,
    },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ['open', 'investigating', 'resolved', 'dismissed'],
      default: 'open',
      index: true,
    },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    resolutionNotes: { type: String, default: null },
  },
  { timestamps: true }
);

export const Report = mongoose.model<IReport>('Report', reportSchema);

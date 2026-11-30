import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  fullName: string;
  email: string;
  phone: string;
  passwordHash: string;
  roles: ('user' | 'admin')[];
  city: string;
  preferredLanguage: 'en' | 'ta';
  avatarUrl?: string;
  emailVerified: boolean;
  accountStatus: 'active' | 'suspended' | 'deleted';
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    phone: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    roles: { type: [String], enum: ['user', 'admin'], default: ['user'] },
    city: { type: String, required: true, trim: true, index: true },
    preferredLanguage: { type: String, enum: ['en', 'ta'], default: 'en' },
    avatarUrl: { type: String, default: null },
    emailVerified: { type: Boolean, default: false },
    accountStatus: { type: String, enum: ['active', 'suspended', 'deleted'], default: 'active' },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', userSchema);

import mongoose, { Schema, type Document } from 'mongoose';

export type StudentType = 'School Student' | 'College Student' | 'Other';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  studentType: StudentType;
  theme: 'light' | 'dark';
  deadlineReminders: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
    },
    studentType: {
      type: String,
      enum: ['School Student', 'College Student', 'Other'],
      default: 'College Student',
    },
    theme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'light',
    },
    deadlineReminders: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const UserModel = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

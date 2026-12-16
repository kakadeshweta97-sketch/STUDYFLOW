import mongoose, { Schema, type Document, type Types } from 'mongoose';
import type { PriorityLevel } from './Task.ts';

export type AssignmentStatus = 'Not Started' | 'In Progress' | 'Submitted';

export interface IAssignment extends Document {
  userId: Types.ObjectId;
  title: string;
  subject: string;
  description: string;
  assignedDate: string;
  deadline: string;
  priority: PriorityLevel;
  status: AssignmentStatus;
  submittedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const AssignmentSchema = new Schema<IAssignment>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Assignment title is required'],
      trim: true,
      maxlength: 140,
    },
    subject: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 2000,
    },
    assignedDate: {
      type: String,
      required: true,
    },
    deadline: {
      type: String,
      required: true,
    },
    priority: {
      type: String,
      enum: ['High', 'Medium', 'Low'],
      required: true,
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['Not Started', 'In Progress', 'Submitted'],
      default: 'Not Started',
    },
    submittedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

AssignmentSchema.index({ userId: 1, deadline: 1 });

export const AssignmentModel =
  mongoose.models.Assignment || mongoose.model<IAssignment>('Assignment', AssignmentSchema);

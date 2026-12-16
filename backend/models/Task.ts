import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type TaskCategory = 'Assignment' | 'Study' | 'Examination' | 'Project' | 'Personal' | 'Other';
export type PriorityLevel = 'High' | 'Medium' | 'Low';
export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';

export interface ITask extends Document {
  userId: Types.ObjectId;
  title: string;
  description: string;
  category: TaskCategory;
  priority: PriorityLevel;
  startDate: string;
  dueDate: string;
  status: TaskStatus;
  notes: string;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema = new Schema<ITask>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 2000,
    },
    category: {
      type: String,
      enum: ['Assignment', 'Study', 'Examination', 'Project', 'Personal', 'Other'],
      required: true,
    },
    priority: {
      type: String,
      enum: ['High', 'Medium', 'Low'],
      required: true,
      default: 'Medium',
    },
    startDate: {
      type: String,
      required: true,
    },
    dueDate: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Completed'],
      default: 'Pending',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: 2000,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

TaskSchema.index({ userId: 1, dueDate: 1 });
TaskSchema.index({ userId: 1, status: 1 });

export const TaskModel = mongoose.models.Task || mongoose.model<ITask>('Task', TaskSchema);

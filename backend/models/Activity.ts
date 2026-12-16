import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type ActivityAction = 'created' | 'updated' | 'completed' | 'deleted' | 'submitted';
export type ActivityEntityType = 'task' | 'assignment';

export interface IActivity extends Document {
  userId: Types.ObjectId;
  action: ActivityAction;
  entityType: ActivityEntityType;
  entityTitle: string;
  createdAt: Date;
}

const ActivitySchema = new Schema<IActivity>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    action: {
      type: String,
      enum: ['created', 'updated', 'completed', 'deleted', 'submitted'],
      required: true,
    },
    entityType: {
      type: String,
      enum: ['task', 'assignment'],
      required: true,
    },
    entityTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ActivitySchema.index({ userId: 1, createdAt: -1 });

export const ActivityModel =
  mongoose.models.Activity || mongoose.model<IActivity>('Activity', ActivitySchema);

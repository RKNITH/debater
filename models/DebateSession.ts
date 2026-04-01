import mongoose, { Document, Schema } from 'mongoose';

export interface IMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface IDebateSession extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  topic: string;
  category: 'philosophy' | 'psychology' | 'sociology';
  messages: IMessage[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<IMessage>({
  role: {
    type: String,
    enum: ['user', 'assistant'],
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const DebateSessionSchema = new Schema<IDebateSession>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    topic: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['philosophy', 'psychology', 'sociology'],
      required: true,
    },
    messages: [MessageSchema],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
DebateSessionSchema.index({ userId: 1, createdAt: -1 });
DebateSessionSchema.index({ userId: 1, isActive: 1 });
DebateSessionSchema.index({ category: 1 });

const DebateSession =
  mongoose.models.DebateSession ||
  mongoose.model<IDebateSession>('DebateSession', DebateSessionSchema);

export default DebateSession;

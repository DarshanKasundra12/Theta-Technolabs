import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const TicketSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [50, 'Title cannot exceed 50 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: ['open', 'in_progress', 'resolved'],
        message: '{VALUE} is not a valid status. Must be: open, in_progress, resolved',
      },
      default: 'open',
    },
    priority: {
      type: String,
      enum: {
        values: ['low', 'medium', 'high', 'urgent'],
        message: '{VALUE} is not a valid priority. Must be: low, medium, high, urgent',
      },
      default: 'medium',
    },
    category: {
      type: String,
      enum: {
        values: ['technical', 'payment', 'account', 'general'],
        message: '{VALUE} is not a valid category. Must be: technical, payment, account, general',
      },
      default: 'general',
    },
  },
  {
    timestamps: true,
  }
);

export const Ticket = model('Ticket', TicketSchema);

import { Schema, model, type InferSchemaType, type Model } from "mongoose";

export type MessageStatus = "sent" | "delivered" | "read";

const messageSchema = new Schema(
  {
    conversationId: {
      type: Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },
    senderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 4000,
    },
    status: {
      type: String,
      enum: ["sent", "delivered", "read"],
      default: "sent",
      required: true,
    },
    deliveredAt: { type: Date, default: null },
    readAt: { type: Date, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Chronological history per conversation.
messageSchema.index({ conversationId: 1, createdAt: 1 });

export type MessageDocument = InferSchemaType<typeof messageSchema> & {
  _id: Schema.Types.ObjectId;
  createdAt: Date;
};

export interface MessageDTO {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  status: MessageStatus;
  createdAt: string;
  deliveredAt?: string;
  readAt?: string;
}

export const Message: Model<MessageDocument> = model<MessageDocument>("Message", messageSchema);

export function toMessageDTO(doc: {
  _id: unknown;
  conversationId: unknown;
  senderId: unknown;
  content: string;
  status: MessageStatus;
  createdAt: Date;
  deliveredAt?: Date | null;
  readAt?: Date | null;
}): MessageDTO {
  return {
    id: String(doc._id),
    conversationId: String(doc.conversationId),
    senderId: String(doc.senderId),
    content: doc.content,
    status: doc.status,
    createdAt: doc.createdAt.toISOString(),
    ...(doc.deliveredAt ? { deliveredAt: doc.deliveredAt.toISOString() } : {}),
    ...(doc.readAt ? { readAt: doc.readAt.toISOString() } : {}),
  };
}

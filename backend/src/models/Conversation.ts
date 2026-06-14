import { Schema, model, type HydratedDocument, type InferSchemaType, type Model } from "mongoose";

const conversationSchema = new Schema(
  {
    participantIds: {
      type: [{ type: Schema.Types.ObjectId, ref: "User" }],
      required: true,
      validate: {
        validator: (ids: unknown[]) => Array.isArray(ids) && ids.length === 2,
        message: "A conversation must have exactly two participants",
      },
    },
    // Canonical "minId_maxId" key — the real uniqueness guarantee for a pair.
    // (A unique index on the participantIds array would be multikey and wrong.)
    pairKey: {
      type: String,
      required: true,
      unique: true,
    },
    lastMessageAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    lastMessagePreview: {
      type: String,
      maxlength: 120,
      default: null,
    },
  },
  { timestamps: true }
);

// Per-user list query ordered by recency (multikey, non-unique).
conversationSchema.index({ participantIds: 1, lastMessageAt: -1 });

export type ConversationDocument = InferSchemaType<typeof conversationSchema> & {
  _id: Schema.Types.ObjectId;
};

export type ConversationHydrated = HydratedDocument<ConversationDocument>;

export const Conversation: Model<ConversationDocument> = model<ConversationDocument>(
  "Conversation",
  conversationSchema
);

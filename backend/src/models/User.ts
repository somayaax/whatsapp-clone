import { Schema, model, type InferSchemaType, type Model } from "mongoose";

const userSchema = new Schema(
  {
    identifier: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 32,
      match: /^[a-zA-Z0-9_]+$/,
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 64,
    },
    passwordHash: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

// Text index supports header search (FR-008)
userSchema.index({ displayName: "text", identifier: "text" });

export type UserDocument = InferSchemaType<typeof userSchema> & { _id: Schema.Types.ObjectId };

export interface UserPublic {
  id: string;
  identifier: string;
  displayName: string;
  online?: boolean;
}

export const User: Model<UserDocument> = model<UserDocument>("User", userSchema);

export function toUserPublic(doc: {
  _id: unknown;
  identifier: string;
  displayName: string;
}): UserPublic {
  return {
    id: String(doc._id),
    identifier: doc.identifier,
    displayName: doc.displayName,
  };
}

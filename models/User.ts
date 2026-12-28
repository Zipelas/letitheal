import { type Document, Schema, model, models } from 'mongoose';
import 'server-only';

export interface UserDoc extends Document {
  firstName?: string;
  lastName?: string;
  address?: {
    street?: string;
    city?: string;
    postalCode?: string;
  };
  githubId?: string;
  phone?: string;
  email: string;
  role: 'user' | 'admin';
  termsAccepted: boolean;
  termsAcceptedAt?: Date;
  passwordHash?: string; // if using credentials; ignore if using OAuth
  createdAt: Date;
  updatedAt: Date;
  profileImageUrl?: string;
  profileImagePublicId?: string;
}

const UserSchema = new Schema<UserDoc>(
  {
    firstName: {
      type: String,
      trim: true,
      required: function () {
        return !this.githubId;
      },
    },
    lastName: {
      type: String,
      trim: true,
      required: function () {
        return !this.githubId;
      },
    },
    address: {
      street: {
        type: String,
        trim: true,
        required: function () {
          return !this.githubId;
        },
      },
      city: {
        type: String,
        trim: true,
        required: function () {
          return !this.githubId;
        },
      },
      postalCode: {
        type: String,
        trim: true,
        required: function () {
          return !this.githubId;
        },
      },
    },
    githubId: { type: String, unique: true, sparse: true },
    phone: { type: String, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: (v: string) => /.+@.+\..+/.test(v),
        message: 'Invalid email address',
      },
    },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    termsAccepted: { type: Boolean, required: true, default: false },
    termsAcceptedAt: { type: Date },
    passwordHash: { type: String },
    profileImageUrl: { type: String, trim: true },
    profileImagePublicId: { type: String, trim: true },
  },
  { timestamps: true },
);

// Index handled via `unique: true` on the email field; avoid duplicate schema.index

// In dev, Next.js HMR can keep an old compiled model.
// Ensure we re-register the model when schema changes.
if (process.env.NODE_ENV !== 'production' && models.User) {
  delete (models as Record<string, unknown>).User;
}

const User = models.User || model<UserDoc>('User', UserSchema);
export default User;

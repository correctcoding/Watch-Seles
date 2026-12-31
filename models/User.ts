// User model: customers and admins. Login by phone (or email) + password.
import { Schema, model, models, type Model, type Types } from "mongoose";

export interface AddressDoc {
  label: string;
  recipientName: string;
  phone: string;
  address: string;
  area: "inside_dhaka" | "outside_dhaka";
}

export interface UserDoc {
  _id: Types.ObjectId;
  name: string;
  phone: string;
  email?: string;
  passwordHash: string;
  role: "customer" | "admin";
  addresses: AddressDoc[];
  mustChangePassword: boolean;
  isBlocked: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const addressSchema = new Schema<AddressDoc>(
  {
    label: { type: String, default: "Home" },
    recipientName: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    area: { type: String, enum: ["inside_dhaka", "outside_dhaka"], required: true },
  },
  { _id: false },
);

const userSchema = new Schema<UserDoc>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true },
    email: { type: String, trim: true, lowercase: true, sparse: true, unique: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["customer", "admin"], default: "customer" },
    addresses: { type: [addressSchema], default: [] },
    mustChangePassword: { type: Boolean, default: false },
    isBlocked: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const User: Model<UserDoc> =
  (models.User as Model<UserDoc>) || model<UserDoc>("User", userSchema);

// Store settings — one document (key "main"). Payment numbers, delivery
// charges and texts live here so the owner can change them without code.
import { Schema, model, models, type Model } from "mongoose";

export interface PaymentChannelDoc {
  enabled: boolean;
  number: string;
  accountType: "personal" | "agent" | "merchant";
  instructionsBn: string;
}

export interface SettingsDoc {
  key: "main";
  bkash: PaymentChannelDoc;
  nagad: PaymentChannelDoc;
  deliveryChargeInsideDhaka: number;
  deliveryChargeOutsideDhaka: number;
  whatsappNumber: string;
  phoneNumber: string;
  address: string;
  facebookUrl: string;
}

const channelSchema = new Schema<PaymentChannelDoc>(
  {
    enabled: { type: Boolean, default: false },
    number: { type: String, default: "" },
    accountType: {
      type: String,
      enum: ["personal", "agent", "merchant"],
      default: "personal",
    },
    instructionsBn: { type: String, default: "" },
  },
  { _id: false },
);

const settingsSchema = new Schema<SettingsDoc>(
  {
    key: { type: String, default: "main", unique: true },
    bkash: { type: channelSchema, default: () => ({}) },
    nagad: { type: channelSchema, default: () => ({}) },
    deliveryChargeInsideDhaka: { type: Number, default: 70 },
    deliveryChargeOutsideDhaka: { type: Number, default: 130 },
    whatsappNumber: { type: String, default: "" },
    phoneNumber: { type: String, default: "" },
    address: { type: String, default: "" },
    facebookUrl: { type: String, default: "" },
  },
  { timestamps: true },
);

export const Settings: Model<SettingsDoc> =
  (models.Settings as Model<SettingsDoc>) ||
  model<SettingsDoc>("Settings", settingsSchema);

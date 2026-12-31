// Order model. Items are snapshots so later product edits never change an
// old order. Active Transaction IDs are unique (partial index below) —
// a rejected/cancelled order releases its TrxID.
import { Schema, model, models, type Model, type Types } from "mongoose";

export const ORDER_STATUSES = [
  "payment_review",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "rejected",
  "returned",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderItemDoc {
  product: Types.ObjectId;
  name: string;
  sku: string;
  color: string;
  unitPrice: number;
  quantity: number;
  image: string;
}

export interface OrderDoc {
  _id: Types.ObjectId;
  orderNumber: string;
  user?: Types.ObjectId;
  customer: { name: string; phone: string };
  address: string;
  area: "inside_dhaka" | "outside_dhaka";
  items: OrderItemDoc[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  deliveryCharge: number;
  advanceAmount: number; // paid in advance: charge (+ full price if COD off)
  codAmount: number; // to collect on delivery (0 when COD is off)
  payment: {
    method: "bkash" | "nagad";
    accountNumberPaidTo: string; // snapshot of the number shown at checkout
    senderNumber: string;
    trxId: string;
    trxIdActive: boolean; // false once rejected/cancelled → TrxID released
    status: "pending" | "verified" | "rejected";
    verifiedBy?: Types.ObjectId;
    verifiedAt?: Date;
    advanceOutcome?: "kept" | "refunded"; // on cancel/return
  };
  status: OrderStatus;
  statusHistory: { status: OrderStatus; at: Date; note?: string }[];
  stockRestored: boolean; // guarantees stock is given back at most once
  idempotencyKey: string;
  adminNote?: string;
  courierName?: string;
  trackingCode?: string;
  createdAt: Date;
  updatedAt: Date;
}

const orderSchema = new Schema<OrderDoc>(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: Schema.Types.ObjectId, ref: "User" },
    customer: {
      name: { type: String, required: true },
      phone: { type: String, required: true, index: true },
    },
    address: { type: String, required: true },
    area: { type: String, enum: ["inside_dhaka", "outside_dhaka"], required: true },
    items: {
      type: [
        new Schema<OrderItemDoc>(
          {
            product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
            name: { type: String, required: true },
            sku: { type: String, required: true },
            color: { type: String, default: "" },
            unitPrice: { type: Number, required: true },
            quantity: { type: Number, required: true, min: 1 },
            image: { type: String, default: "" },
          },
          { _id: false },
        ),
      ],
      required: true,
    },
    subtotal: { type: Number, required: true },
    discount: { type: Number, required: true, default: 0 },
    couponCode: { type: String },
    deliveryCharge: { type: Number, required: true },
    advanceAmount: { type: Number, required: true },
    codAmount: { type: Number, required: true },
    payment: {
      method: { type: String, enum: ["bkash", "nagad"], required: true },
      accountNumberPaidTo: { type: String, required: true },
      senderNumber: { type: String, required: true },
      trxId: { type: String, required: true, trim: true },
      trxIdActive: { type: Boolean, default: true },
      status: { type: String, enum: ["pending", "verified", "rejected"], default: "pending" },
      verifiedBy: { type: Schema.Types.ObjectId, ref: "User" },
      verifiedAt: { type: Date },
      advanceOutcome: { type: String, enum: ["kept", "refunded"] },
    },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "payment_review",
      index: true,
    },
    statusHistory: {
      type: [
        new Schema(
          {
            status: { type: String, enum: ORDER_STATUSES, required: true },
            at: { type: Date, required: true },
            note: { type: String },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    stockRestored: { type: Boolean, default: false },
    idempotencyKey: { type: String, required: true, unique: true },
    adminNote: { type: String },
    courierName: { type: String },
    trackingCode: { type: String },
  },
  { timestamps: true },
);

orderSchema.index({ createdAt: -1 });
// A TrxID may exist only once among ACTIVE orders.
orderSchema.index(
  { "payment.trxId": 1 },
  { unique: true, partialFilterExpression: { "payment.trxIdActive": true } },
);

export const Order: Model<OrderDoc> =
  (models.Order as Model<OrderDoc>) || model<OrderDoc>("Order", orderSchema);

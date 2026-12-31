// Audit log: who changed what (payment verification, price, stock, status).
import { Schema, model, models, type Model, type Types } from "mongoose";

export interface AuditLogDoc {
  actor: Types.ObjectId | null; // null = system
  actorName: string;
  action: string; // e.g. "order.verify_payment", "product.update"
  targetType: string;
  targetId: string;
  note?: string;
  before?: unknown;
  after?: unknown;
  createdAt: Date;
}

const auditLogSchema = new Schema<AuditLogDoc>(
  {
    actor: { type: Schema.Types.ObjectId, ref: "User", default: null },
    actorName: { type: String, default: "system" },
    action: { type: String, required: true, index: true },
    targetType: { type: String, required: true },
    targetId: { type: String, required: true },
    note: { type: String },
    before: { type: Schema.Types.Mixed },
    after: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

auditLogSchema.index({ createdAt: -1 });

export const AuditLog: Model<AuditLogDoc> =
  (models.AuditLog as Model<AuditLogDoc>) ||
  model<AuditLogDoc>("AuditLog", auditLogSchema);

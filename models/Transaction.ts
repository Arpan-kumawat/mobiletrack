import mongoose, { Schema, Document, Model } from "mongoose";
import { PAYMENT_METHODS } from "@/lib/validations";

export interface ITransaction extends Document {
  transactionId: string;
  type: "purchase" | "sale";
  phone: mongoose.Types.ObjectId;
  customer: mongoose.Types.ObjectId;
  amount: number;
  paymentMethod: (typeof PAYMENT_METHODS)[number];
  upiRef?: string;
  receiptNumber?: string;
  date: Date;
  staffNote?: string;
  receiptGenerated: boolean;
  createdAt: Date;
}

const TransactionSchema = new Schema<ITransaction>(
  {
    transactionId: { type: String, unique: true, required: true },
    type: { type: String, enum: ["purchase", "sale"], required: true },
    phone: { type: Schema.Types.ObjectId, ref: "Phone", required: true },
    customer: { type: Schema.Types.ObjectId, ref: "Customer", required: true },
    amount: { type: Number, required: true },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    upiRef: String,
    receiptNumber: String,
    date: { type: Date, default: Date.now },
    staffNote: String,
    receiptGenerated: { type: Boolean, default: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

TransactionSchema.index({ type: 1, date: -1 });
TransactionSchema.index({ paymentMethod: 1 });

const Transaction: Model<ITransaction> =
  mongoose.models.Transaction ||
  mongoose.model<ITransaction>("Transaction", TransactionSchema);

export default Transaction;

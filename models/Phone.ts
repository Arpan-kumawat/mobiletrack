import mongoose, { Schema, Document, Model } from "mongoose";
import { PHONE_CONDITIONS, PHONE_STATUSES } from "@/lib/validations";

export interface IImage {
  url: string;
  publicId: string;
}

export interface IPhone extends Omit<Document, "model"> {
  phoneId: string;
  brand: string;
  model: string;
  color: string;
  storage: string;
  ram: string;
  condition: (typeof PHONE_CONDITIONS)[number];
  imei1: string;
  imei2?: string;
  purchasePrice: number;
  sellingPrice: number;
  status: (typeof PHONE_STATUSES)[number];
  images: IImage[];
  accessories: string[];
  notes?: string;
  purchaseTransactionId?: mongoose.Types.ObjectId;
  saleTransactionId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ImageSchema = new Schema<IImage>(
  { url: String, publicId: String },
  { _id: false }
);

const PhoneSchema = new Schema<IPhone>(
  {
    phoneId: { type: String, unique: true, required: true },
    brand: { type: String, required: true },
    model: { type: String, required: true },
    color: { type: String, required: true },
    storage: { type: String, required: true },
    ram: { type: String, required: true },
    condition: { type: String, enum: PHONE_CONDITIONS, required: true },
    imei1: { type: String, required: true },
    imei2: String,
    purchasePrice: { type: Number, required: true },
    sellingPrice: { type: Number, default: 0 },
    status: { type: String, enum: PHONE_STATUSES, default: "in_stock" },
    images: [ImageSchema],
    accessories: [String],
    notes: String,
    purchaseTransactionId: { type: Schema.Types.ObjectId, ref: "Transaction" },
    saleTransactionId: { type: Schema.Types.ObjectId, ref: "Transaction" },
  },
  { timestamps: true }
);

PhoneSchema.index({ brand: 1, model: 1 });
PhoneSchema.index({ imei1: 1 });
PhoneSchema.index({ status: 1 });
PhoneSchema.index({ createdAt: -1 });

const Phone: Model<IPhone> =
  mongoose.models.Phone || mongoose.model<IPhone>("Phone", PhoneSchema);

export default Phone;

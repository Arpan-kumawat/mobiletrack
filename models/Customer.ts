import mongoose, { Schema, Document, Model } from "mongoose";
import { ID_TYPES } from "@/lib/validations";

export interface IImage {
  url: string;
  publicId: string;
}

export interface ICustomerTransaction {
  type: "buy" | "sell";
  phoneId: string;
  date: Date;
  amount: number;
}

export interface ICustomer extends Document {
  customerId: string;
  name: string;
  phone: string;
  address: string;
  idType: (typeof ID_TYPES)[number];
  idNumber: string;
  idImages: IImage[];
  selfieImage?: IImage;
  verifiedByStaff: boolean;
  transactions: ICustomerTransaction[];
  createdAt: Date;
}

const ImageSchema = new Schema<IImage>(
  { url: String, publicId: String },
  { _id: false }
);

const CustomerTransactionSchema = new Schema<ICustomerTransaction>(
  {
    type: { type: String, enum: ["buy", "sell"] },
    phoneId: String,
    date: Date,
    amount: Number,
  },
  { _id: false }
);

const CustomerSchema = new Schema<ICustomer>(
  {
    customerId: { type: String, unique: true, required: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    idType: { type: String, enum: ID_TYPES, required: true },
    idNumber: { type: String, required: true },
    idImages: [ImageSchema],
    selfieImage: ImageSchema,
    verifiedByStaff: { type: Boolean, default: false },
    transactions: [CustomerTransactionSchema],
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

CustomerSchema.index({ name: 1 });
CustomerSchema.index({ phone: 1 });
CustomerSchema.index({ idNumber: 1 });

const Customer: Model<ICustomer> =
  mongoose.models.Customer ||
  mongoose.model<ICustomer>("Customer", CustomerSchema);

export default Customer;

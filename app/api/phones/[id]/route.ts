import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/api-helpers";
import Phone from "@/models/Phone";
import Transaction from "@/models/Transaction";
import mongoose from "mongoose";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(async () => {
    const query = mongoose.Types.ObjectId.isValid(params.id)
      ? { _id: params.id }
      : { phoneId: params.id };

    const phone = await Phone.findOne(query).lean();
    if (!phone) {
      return NextResponse.json({ error: "Phone not found" }, { status: 404 });
    }

    const [purchaseTxn, saleTxn] = await Promise.all([
      phone.purchaseTransactionId
        ? Transaction.findById(phone.purchaseTransactionId)
            .populate("customer")
            .lean()
        : null,
      phone.saleTransactionId
        ? Transaction.findById(phone.saleTransactionId)
            .populate("customer")
            .lean()
        : null,
    ]);

    return NextResponse.json({ phone, purchaseTxn, saleTxn });
  });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(async () => {
    const phone = await Phone.findByIdAndDelete(params.id);
    if (!phone) {
      return NextResponse.json({ error: "Phone not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  });
}

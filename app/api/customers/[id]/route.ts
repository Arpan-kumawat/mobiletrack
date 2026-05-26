import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/api-helpers";
import Customer from "@/models/Customer";
import Transaction from "@/models/Transaction";
import mongoose from "mongoose";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(async () => {
    const query = mongoose.Types.ObjectId.isValid(params.id)
      ? { _id: params.id }
      : { customerId: params.id };

    const customer = await Customer.findOne(query).lean();
    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    const transactions = await Transaction.find({ customer: customer._id })
      .populate("phone", "phoneId brand model imei1")
      .sort({ date: -1 })
      .lean();

    return NextResponse.json({ customer, transactions });
  });
}

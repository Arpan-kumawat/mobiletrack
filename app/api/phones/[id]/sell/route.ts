import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/api-helpers";
import Phone from "@/models/Phone";
import Customer from "@/models/Customer";
import Transaction from "@/models/Transaction";
import { generateId } from "@/lib/id-generator";
import { sanitizeString } from "@/lib/utils";
import { nowIST } from "@/lib/timezone";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(async () => {
    const phone = await Phone.findById(params.id);
    if (!phone) {
      return NextResponse.json({ error: "Phone not found" }, { status: 404 });
    }
    if (phone.status === "sold") {
      return NextResponse.json({ error: "Phone already sold" }, { status: 400 });
    }

    const body = await req.json();
    const { customer: customerData, transaction: txnData, isNewCustomer, customerId: existingCustomerId } = body;

    let customer;
    if (isNewCustomer) {
      const custId = await generateId("CUS", "customer");
      customer = await Customer.create({
        customerId: custId,
        name: sanitizeString(customerData.name),
        phone: sanitizeString(customerData.phone),
        address: sanitizeString(customerData.address),
        idType: customerData.idType,
        idNumber: sanitizeString(customerData.idNumber),
        idImages: customerData.idImages || [],
        selfieImage: customerData.selfieImage,
        verifiedByStaff: customerData.verifiedByStaff || false,
        transactions: [],
      });
    } else {
      customer = await Customer.findById(existingCustomerId);
      if (!customer) {
        return NextResponse.json({ error: "Customer not found" }, { status: 404 });
      }
    }

    const transactionId = await generateId("TXN", "transaction");
    const transaction = await Transaction.create({
      transactionId,
      type: "sale",
      phone: phone._id,
      customer: customer._id,
      amount: txnData.amount,
      paymentMethod: txnData.paymentMethod,
      upiRef: txnData.upiRef,
      receiptNumber: txnData.receiptNumber,
      date: nowIST(),
      staffNote: txnData.staffNote,
      receiptGenerated: true,
    });

    phone.status = "sold";
    phone.sellingPrice = txnData.amount;
    phone.saleTransactionId = transaction._id;
    await phone.save();

    await Customer.findByIdAndUpdate(customer._id, {
      $push: {
        transactions: {
          type: "buy",
          phoneId: phone.phoneId,
          date: nowIST(),
          amount: txnData.amount,
        },
      },
    });

    const populated = await Transaction.findById(transaction._id)
      .populate("phone")
      .populate("customer")
      .lean();

    return NextResponse.json({ phone, transaction: populated });
  });
}

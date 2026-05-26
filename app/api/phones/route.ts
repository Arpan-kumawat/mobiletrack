import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/api-helpers";
import Phone from "@/models/Phone";
import Customer from "@/models/Customer";
import Transaction from "@/models/Transaction";
import { generateId } from "@/lib/id-generator";
import { sanitizeString, PAGE_SIZE } from "@/lib/utils";
import { validateIMEI } from "@/lib/validations";
import { nowIST } from "@/lib/timezone";

export async function GET(req: NextRequest) {
  return withAuth(async () => {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";
    const brand = searchParams.get("brand") || "";
    const condition = searchParams.get("condition") || "";

    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;
    if (brand) filter.brand = new RegExp(brand, "i");
    if (condition) filter.condition = condition;
    if (search) {
      filter.$or = [
        { brand: new RegExp(search, "i") },
        { model: new RegExp(search, "i") },
        { imei1: new RegExp(search, "i") },
        { phoneId: new RegExp(search, "i") },
      ];
    }

    const skip = (page - 1) * PAGE_SIZE;
    const [phones, total] = await Promise.all([
      Phone.find(filter).sort({ createdAt: -1 }).skip(skip).limit(PAGE_SIZE).lean(),
      Phone.countDocuments(filter),
    ]);

    const brands = await Phone.distinct("brand");

    return NextResponse.json({
      phones,
      total,
      totalPages: Math.ceil(total / PAGE_SIZE),
      brands,
    });
  });
}

export async function POST(req: NextRequest) {
  return withAuth(async () => {
    const body = await req.json();
    const {
      phone: phoneData,
      customer: customerData,
      transaction: txnData,
      isNewCustomer,
      customerId: existingCustomerId,
    } = body;

    if (!validateIMEI(phoneData.imei1)) {
      return NextResponse.json({ error: "Invalid IMEI 1" }, { status: 400 });
    }

    const phoneId = await generateId("PH", "phone");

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

    const phone = await Phone.create({
      phoneId,
      brand: sanitizeString(phoneData.brand),
      model: sanitizeString(phoneData.model),
      color: sanitizeString(phoneData.color),
      storage: sanitizeString(phoneData.storage),
      ram: sanitizeString(phoneData.ram),
      condition: phoneData.condition,
      imei1: phoneData.imei1.replace(/\D/g, ""),
      imei2: phoneData.imei2?.replace(/\D/g, "") || undefined,
      purchasePrice: phoneData.purchasePrice,
      sellingPrice: phoneData.sellingPrice || 0,
      status: "in_stock",
      images: phoneData.images || [],
      accessories: phoneData.accessories || [],
      notes: phoneData.notes ? sanitizeString(phoneData.notes) : undefined,
    });

    const transactionId = await generateId("TXN", "transaction");
    const transaction = await Transaction.create({
      transactionId,
      type: "purchase",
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

    phone.purchaseTransactionId = transaction._id;
    await phone.save();

    await Customer.findByIdAndUpdate(customer._id, {
      $push: {
        transactions: {
          type: "sell",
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

    return NextResponse.json({ phone, transaction: populated }, { status: 201 });
  });
}

import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/api-helpers";
import Customer from "@/models/Customer";
import { generateId } from "@/lib/id-generator";
import { sanitizeString, PAGE_SIZE } from "@/lib/utils";

export async function GET(req: NextRequest) {
  return withAuth(async () => {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = parseInt(searchParams.get("limit") || String(PAGE_SIZE), 10);
    const search = searchParams.get("search") || "";
    const role = searchParams.get("role") || "";

    const filter: Record<string, unknown> = {};
    if (search) {
      filter.$or = [
        { name: new RegExp(search, "i") },
        { phone: new RegExp(search, "i") },
        { idNumber: new RegExp(search, "i") },
        { customerId: new RegExp(search, "i") },
      ];
    }

    if (role === "buyers") {
      filter["transactions.type"] = "buy";
    } else if (role === "sellers") {
      filter["transactions.type"] = "sell";
    }

    const skip = (page - 1) * limit;
    const [customers, total] = await Promise.all([
      Customer.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Customer.countDocuments(filter),
    ]);

    return NextResponse.json({
      customers,
      total,
      totalPages: Math.ceil(total / limit),
    });
  });
}

export async function POST(req: NextRequest) {
  return withAuth(async () => {
    const body = await req.json();
    const customerId = await generateId("CUS", "customer");

    const customer = await Customer.create({
      customerId,
      name: sanitizeString(body.name),
      phone: sanitizeString(body.phone),
      address: sanitizeString(body.address),
      idType: body.idType,
      idNumber: sanitizeString(body.idNumber),
      idImages: body.idImages || [],
      selfieImage: body.selfieImage,
      verifiedByStaff: body.verifiedByStaff || false,
      transactions: [],
    });

    return NextResponse.json({ customer }, { status: 201 });
  });
}

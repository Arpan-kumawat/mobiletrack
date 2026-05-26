import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/api-helpers";
import Transaction from "@/models/Transaction";
import { formatIST } from "@/lib/timezone";

export async function GET(req: NextRequest) {
  return withAuth(async () => {
    const { searchParams } = new URL(req.url);
    const format = searchParams.get("format") || "csv";
    const type = searchParams.get("type") || "";
    const from = searchParams.get("from");
    const to = searchParams.get("to");

    const filter: Record<string, unknown> = {};
    if (type) filter.type = type;
    if (from || to) {
      filter.date = {};
      if (from) (filter.date as Record<string, Date>).$gte = new Date(from);
      if (to) {
        const end = new Date(to);
        end.setHours(23, 59, 59, 999);
        (filter.date as Record<string, Date>).$lte = end;
      }
    }

    const transactions = await Transaction.find(filter)
      .sort({ date: -1 })
      .populate("phone", "phoneId brand model")
      .populate("customer", "name phone")
      .lean();

    if (format === "csv") {
      const headers = [
        "Transaction ID",
        "Type",
        "Date",
        "Phone ID",
        "Brand/Model",
        "Customer",
        "Phone",
        "Amount",
        "Payment Method",
      ];
      const rows = transactions.map((t) => {
        const phone = t.phone as { phoneId?: string; brand?: string; model?: string };
        const customer = t.customer as { name?: string; phone?: string };
        return [
          t.transactionId,
          t.type,
          formatIST(t.date),
          phone?.phoneId ?? "",
          `${phone?.brand ?? ""} ${phone?.model ?? ""}`.trim(),
          customer?.name ?? "",
          customer?.phone ?? "",
          t.amount,
          t.paymentMethod,
        ]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(",");
      });

      const csv = [headers.join(","), ...rows].join("\n");
      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": "attachment; filename=transactions.csv",
        },
      });
    }

    return NextResponse.json({ transactions });
  });
}

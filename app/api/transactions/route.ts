import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/api-helpers";
import Transaction from "@/models/Transaction";
import { PAGE_SIZE } from "@/lib/utils";
import { startOfDayIST } from "@/lib/timezone";

export async function GET(req: NextRequest) {
  return withAuth(async () => {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const type = searchParams.get("type") || "";
    const paymentMethod = searchParams.get("paymentMethod") || "";
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const summary = searchParams.get("summary");

    const filter: Record<string, unknown> = {};
    if (type) filter.type = type;
    if (paymentMethod) filter.paymentMethod = paymentMethod;
    if (from || to) {
      filter.date = {};
      if (from) (filter.date as Record<string, Date>).$gte = new Date(from);
      if (to) {
        const end = new Date(to);
        end.setHours(23, 59, 59, 999);
        (filter.date as Record<string, Date>).$lte = end;
      }
    }

    if (summary === "daily") {
      const todayStart = startOfDayIST();
      const agg = await Transaction.aggregate([
        { $match: { date: { $gte: todayStart } } },
        {
          $group: {
            _id: "$type",
            count: { $sum: 1 },
            total: { $sum: "$amount" },
          },
        },
      ]);
      return NextResponse.json({ summary: agg });
    }

    if (summary === "monthly") {
      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);
      const agg = await Transaction.aggregate([
        { $match: { date: { $gte: monthStart } } },
        {
          $group: {
            _id: { type: "$type", day: { $dayOfMonth: "$date" } },
            total: { $sum: "$amount" },
          },
        },
      ]);
      return NextResponse.json({ summary: agg });
    }

    const skip = (page - 1) * PAGE_SIZE;
    const [transactions, total] = await Promise.all([
      Transaction.find(filter)
        .sort({ date: -1 })
        .skip(skip)
        .limit(PAGE_SIZE)
        .populate("phone", "phoneId brand model")
        .populate("customer", "name phone customerId")
        .lean(),
      Transaction.countDocuments(filter),
    ]);

    return NextResponse.json({
      transactions,
      total,
      totalPages: Math.ceil(total / PAGE_SIZE),
    });
  });
}

import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api-helpers";
import Phone from "@/models/Phone";
import Transaction from "@/models/Transaction";
import { startOfDayIST, startOfMonthIST } from "@/lib/timezone";

export async function GET() {
  return withAuth(async () => {
    const todayStart = startOfDayIST();
    const monthStart = startOfMonthIST();

    const [
      inStock,
      sold,
      todayPurchases,
      todaySales,
      monthSales,
      recentTransactions,
      oldStock,
    ] = await Promise.all([
      Phone.countDocuments({ status: "in_stock" }),
      Phone.countDocuments({ status: "sold" }),
      Transaction.countDocuments({
        type: "purchase",
        date: { $gte: todayStart },
      }),
      Transaction.countDocuments({
        type: "sale",
        date: { $gte: todayStart },
      }),
      Transaction.aggregate([
        {
          $match: {
            type: "sale",
            date: { $gte: monthStart },
          },
        },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Transaction.find()
        .sort({ date: -1 })
        .limit(10)
        .populate("phone", "phoneId brand model")
        .populate("customer", "name phone customerId")
        .lean(),
      Phone.find({
        status: "in_stock",
        createdAt: { $lt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      })
        .select("phoneId brand model createdAt")
        .limit(10)
        .lean(),
    ]);

    return NextResponse.json({
      stats: {
        inStock,
        sold,
        todayPurchases,
        todaySales,
        monthRevenue: monthSales[0]?.total ?? 0,
      },
      recentTransactions,
      oldStock,
    });
  });
}

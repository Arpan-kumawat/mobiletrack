import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api-helpers";
import Phone from "@/models/Phone";
import Transaction from "@/models/Transaction";

export async function GET() {
  return withAuth(async () => {
    const soldPhones = await Phone.find({ status: "sold" })
      .select("phoneId brand model purchasePrice sellingPrice createdAt updatedAt")
      .lean();

    const profitData = soldPhones.map((p) => ({
      phoneId: p.phoneId,
      brand: p.brand,
      model: p.model,
      profit: (p.sellingPrice || 0) - p.purchasePrice,
      holdingDays: Math.ceil(
        (new Date(p.updatedAt).getTime() - new Date(p.createdAt).getTime()) /
          (1000 * 60 * 60 * 24)
      ),
    }));

    const monthlyRevenue = await Transaction.aggregate([
      { $match: { type: "sale" } },
      {
        $group: {
          _id: {
            year: { $year: "$date" },
            month: { $month: "$date" },
          },
          revenue: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      { $limit: 12 },
    ]);

    const brandStats = await Phone.aggregate([
      { $group: { _id: "$brand", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    const avgHolding =
      profitData.length > 0
        ? profitData.reduce((s, p) => s + p.holdingDays, 0) / profitData.length
        : 0;

    const totalProfit = profitData.reduce((s, p) => s + p.profit, 0);

    return NextResponse.json({
      profitData,
      monthlyRevenue,
      brandStats,
      avgHolding: Math.round(avgHolding),
      totalProfit,
    });
  });
}

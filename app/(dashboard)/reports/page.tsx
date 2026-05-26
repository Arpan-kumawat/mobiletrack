"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { PageHeader } from "@/components/layout/page-header";

const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

interface ReportData {
  profitData: Array<{
    phoneId: string;
    brand: string;
    model: string;
    profit: number;
    holdingDays: number;
  }>;
  monthlyRevenue: Array<{
    _id: { year: number; month: number };
    revenue: number;
    count: number;
  }>;
  brandStats: Array<{ _id: string; count: number }>;
  avgHolding: number;
  totalProfit: number;
}

const emptyReport: ReportData = {
  profitData: [],
  monthlyRevenue: [],
  brandStats: [],
  avgHolding: 0,
  totalProfit: 0,
};

export default function ReportsPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/reports")
      .then(async (r) => {
        const json = await r.json();
        if (!r.ok) throw new Error(json.error ?? "Failed to load reports");
        setData({
          profitData: json.profitData ?? [],
          monthlyRevenue: json.monthlyRevenue ?? [],
          brandStats: json.brandStats ?? [],
          avgHolding: json.avgHolding ?? 0,
          totalProfit: json.totalProfit ?? 0,
        });
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to load reports");
        setData(emptyReport);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const revenueChart = (data?.monthlyRevenue ?? []).map((m) => ({
    name: `${monthNames[m._id.month - 1]} ${m._id.year}`,
    revenue: m.revenue,
  }));

  const brandChart = (data?.brandStats ?? []).map((b) => ({
    name: b._id,
    value: b.count,
  }));

  const topProfit = [...(data?.profitData ?? [])]
    .sort((a, b) => b.profit - a.profit)
    .slice(0, 10);

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" description="Analytics and business insights" />
      {error && (
        <p className="text-sm text-destructive rounded-md border border-destructive/50 bg-destructive/10 p-3">
          {error}
        </p>
      )}

      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Total Profit (Sold)</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">
              {formatCurrency(data?.totalProfit ?? 0)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Avg Holding Period</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{data?.avgHolding ?? 0} days</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Monthly Revenue (Sales)</CardTitle></CardHeader>
        <CardContent className="h-64">
          {revenueChart.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueChart}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-muted-foreground text-sm text-center py-12">No sales data yet</p>
          )}
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>Most Traded Brands</CardTitle></CardHeader>
          <CardContent className="h-64">
            {brandChart.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={brandChart}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {brandChart.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-muted-foreground text-sm text-center py-12">No data</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Top Profit per Phone</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {topProfit.map((p) => (
                <div key={p.phoneId} className="flex justify-between text-sm border-b pb-2">
                  <span>{p.phoneId} — {p.brand} {p.model}</span>
                  <span className={p.profit >= 0 ? "text-green-600" : "text-red-600"}>
                    {formatCurrency(p.profit)}
                  </span>
                </div>
              ))}
              {!topProfit.length && (
                <p className="text-muted-foreground text-sm">No sold phones yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/ui/stat-card";
import { PageHeader } from "@/components/layout/page-header";
import { formatCurrency } from "@/lib/utils";
import { formatIST } from "@/lib/timezone";
import {
  Smartphone,
  Package,
  ShoppingCart,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";

interface DashboardData {
  stats: {
    inStock: number;
    sold: number;
    todayPurchases: number;
    todaySales: number;
    monthRevenue: number;
  };
  recentTransactions: Array<{
    _id: string;
    transactionId: string;
    type: string;
    amount: number;
    date: string;
    phone?: { phoneId: string; brand: string; model: string };
    customer?: { name: string; phone: string };
  }>;
  oldStock: Array<{
    _id: string;
    phoneId: string;
    brand: string;
    model: string;
    createdAt: string;
  }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  const stats = data?.stats;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of your shop today"
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="In Stock"
          value={stats?.inStock ?? 0}
          icon={Package}
          accent="blue"
          delay="0.05s"
        />
        <StatCard
          title="Sold"
          value={stats?.sold ?? 0}
          icon={Smartphone}
          accent="green"
          delay="0.1s"
        />
        <StatCard
          title="Today"
          value={
            <span className="text-lg">
              {(stats?.todayPurchases ?? 0) + (stats?.todaySales ?? 0)} txns
            </span>
          }
          subtitle={
            <>
              <span>Bought: <strong>{stats?.todayPurchases ?? 0}</strong></span>
              <span className="mx-2">·</span>
              <span>Sold: <strong>{stats?.todaySales ?? 0}</strong></span>
            </>
          }
          icon={ShoppingCart}
          accent="violet"
          delay="0.15s"
        />
        <StatCard
          title="Month Revenue"
          value={formatCurrency(stats?.monthRevenue ?? 0)}
          icon={TrendingUp}
          accent="amber"
          delay="0.2s"
        />
      </div>

      {(data?.oldStock?.length ?? 0) > 0 && (
        <Card className="border-amber-400/30 bg-amber-500/5" hover={false}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-base">
              <AlertTriangle className="h-5 w-5" />
              Unsold 30+ Days
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {data!.oldStock.map((p) => (
                <li
                  key={p._id}
                  className="flex justify-between text-sm p-2 rounded-lg hover:bg-white/40 dark:hover:bg-white/5 transition-colors"
                >
                  <Link href={`/phones/${p._id}`} className="text-primary hover:underline font-medium">
                    {p.phoneId} — {p.brand} {p.model}
                  </Link>
                  <span className="text-muted-foreground">
                    {formatIST(p.createdAt, "dd MMM yyyy")}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <Card hover={false}>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {data?.recentTransactions?.map((t, i) => (
              <div
                key={t._id}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-white/40 dark:hover:bg-white/5 transition-all duration-200 border border-transparent hover:border-white/20"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div>
                  <p className="font-medium text-sm">{t.transactionId}</p>
                  <p className="text-xs text-muted-foreground">
                    {t.phone?.brand} {t.phone?.model} • {t.customer?.name}
                  </p>
                </div>
                <div className="text-right">
                  <Badge variant={t.type === "sale" ? "success" : "secondary"}>
                    {t.type}
                  </Badge>
                  <p className="text-sm font-semibold mt-1">
                    {formatCurrency(t.amount)}
                  </p>
                </div>
              </div>
            ))}
            {!data?.recentTransactions?.length && (
              <p className="text-muted-foreground text-sm text-center py-6">No transactions yet</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

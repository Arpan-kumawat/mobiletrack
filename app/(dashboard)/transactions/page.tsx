"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/pagination";
import { formatCurrency } from "@/lib/utils";
import { formatIST } from "@/lib/timezone";
import { Download } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PAYMENT_METHODS } from "@/lib/validations";
import { PageHeader } from "@/components/layout/page-header";

interface Transaction {
  _id: string;
  transactionId: string;
  type: string;
  amount: number;
  paymentMethod: string;
  date: string;
  phone?: { phoneId: string; brand: string; model: string; _id?: string };
  customer?: { name: string; phone: string };
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [type, setType] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [dailySummary, setDailySummary] = useState<Array<{ _id: string; count: number; total: number }>>([]);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page) });
    if (type) params.set("type", type);
    if (paymentMethod) params.set("paymentMethod", paymentMethod);
    if (from) params.set("from", from);
    if (to) params.set("to", to);

    const [listRes, summaryRes] = await Promise.all([
      fetch(`/api/transactions?${params}`),
      fetch("/api/transactions?summary=daily"),
    ]);

    const listData = await listRes.json();
    const summaryData = await summaryRes.json();

    setTransactions(listData.transactions ?? []);
    setTotalPages(listData.totalPages ?? 1);
    setDailySummary(summaryData.summary ?? []);
    setLoading(false);
  }, [page, type, paymentMethod, from, to]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const exportCsv = () => {
    const params = new URLSearchParams({ format: "csv" });
    if (type) params.set("type", type);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    window.open(`/api/transactions/export?${params}`, "_blank");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions"
        description="All purchases and sales"
        action={
          <Button variant="outline" onClick={exportCsv}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        }
      />

      {dailySummary.length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          {dailySummary.map((s) => (
            <div key={s._id} className="glass-card p-4">
              <p className="text-sm text-muted-foreground capitalize">Today {s._id}</p>
              <p className="text-lg font-bold">{formatCurrency(s.total)}</p>
              <p className="text-xs text-muted-foreground">{s.count} transactions</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Select value={type || "all"} onValueChange={(v) => { setType(v === "all" ? "" : v); setPage(1); }}>
          <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="purchase">Purchase</SelectItem>
            <SelectItem value="sale">Sale</SelectItem>
          </SelectContent>
        </Select>
        <Select value={paymentMethod || "all"} onValueChange={(v) => { setPaymentMethod(v === "all" ? "" : v); setPage(1); }}>
          <SelectTrigger><SelectValue placeholder="Payment" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Methods</SelectItem>
            {PAYMENT_METHODS.map((m) => (
              <SelectItem key={m} value={m}>{m}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} />
        <Input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} />
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      ) : (
        <div className="glass-panel divide-y divide-white/10">
          {transactions.map((t) => (
            <div key={t._id} className="flex items-center justify-between p-4 hover:bg-white/40 dark:hover:bg-white/5 transition-all duration-200">
              <div>
                <p className="font-medium text-sm">{t.transactionId}</p>
                <p className="text-xs text-muted-foreground">
                  {t.phone?.brand} {t.phone?.model}
                  {t.phone?._id && (
                    <Link href={`/phones/${t.phone._id}`} className="text-primary ml-1">
                      ({t.phone.phoneId})
                    </Link>
                  )}
                </p>
                <p className="text-xs text-muted-foreground">{t.customer?.name} • {formatIST(t.date)}</p>
              </div>
              <div className="text-right">
                <Badge variant={t.type === "sale" ? "success" : "secondary"}>{t.type}</Badge>
                <p className="font-medium mt-1">{formatCurrency(t.amount)}</p>
                <p className="text-xs text-muted-foreground">{t.paymentMethod}</p>
              </div>
            </div>
          ))}
          {!transactions.length && (
            <p className="p-8 text-center text-muted-foreground">No transactions</p>
          )}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}

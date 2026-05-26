"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/pagination";
import { debounce } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Customer {
  _id: string;
  customerId: string;
  name: string;
  phone: string;
  idType: string;
  idNumber: string;
  verifiedByStaff: boolean;
  transactions: { type: string }[];
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page) });
    if (search) params.set("search", search);
    if (role) params.set("role", role);

    const res = await fetch(`/api/customers?${params}`);
    const data = await res.json();
    setCustomers(data.customers ?? []);
    setTotalPages(data.totalPages ?? 1);
    setLoading(false);
  }, [page, search, role]);

  const debouncedSearch = useCallback(debounce((v: string) => {
    setSearch(v);
    setPage(1);
  }, 300), []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const getRole = (c: Customer) => {
    const types = new Set(c.transactions?.map((t) => t.type) ?? []);
    if (types.has("buy") && types.has("sell")) return "Both";
    if (types.has("buy")) return "Buyer";
    if (types.has("sell")) return "Seller";
    return "—";
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="Buyers and sellers in your shop"
        action={
          <Button asChild>
            <Link href="/customers/new">
              <Plus className="h-4 w-4 mr-2" />
              Add Customer
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          placeholder="Search name, phone, ID..."
          onChange={(e) => debouncedSearch(e.target.value)}
        />
        <Select value={role || "all"} onValueChange={(v) => { setRole(v === "all" ? "" : v); setPage(1); }}>
          <SelectTrigger><SelectValue placeholder="Filter role" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="buyers">Buyers</SelectItem>
            <SelectItem value="sellers">Sellers</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      ) : (
        <div className="glass-panel divide-y divide-white/10">
          {customers.map((c) => (
            <Link
              key={c._id}
              href={`/customers/${c._id}`}
              className="flex items-center justify-between p-4 hover:bg-white/40 dark:hover:bg-white/5 transition-all duration-200 hover:pl-5"
            >
              <div>
                <p className="font-medium">{c.name}</p>
                <p className="text-sm text-muted-foreground">{c.phone} • {c.customerId}</p>
                <p className="text-xs text-muted-foreground">{c.idType}: {c.idNumber}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <Badge variant="outline">{getRole(c)}</Badge>
                {c.verifiedByStaff && (
                  <Badge variant="success">Verified</Badge>
                )}
              </div>
            </Link>
          ))}
          {!customers.length && (
            <p className="p-8 text-center text-muted-foreground">No customers found</p>
          )}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}

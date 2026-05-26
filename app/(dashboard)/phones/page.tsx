"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/pagination";
import { formatCurrency, debounce } from "@/lib/utils";
import { formatIST } from "@/lib/timezone";
import { Plus, Eye } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PHONE_CONDITIONS } from "@/lib/validations";

interface Phone {
  _id: string;
  phoneId: string;
  brand: string;
  model: string;
  imei1: string;
  purchasePrice: number;
  sellingPrice: number;
  status: string;
  condition: string;
  images: { url: string }[];
  createdAt: string;
}

export default function PhonesPage() {
  const [phones, setPhones] = useState<Phone[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [brand, setBrand] = useState("");
  const [condition, setCondition] = useState("");
  const [brands, setBrands] = useState<string[]>([]);

  const fetchPhones = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page) });
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    if (brand) params.set("brand", brand);
    if (condition) params.set("condition", condition);

    const res = await fetch(`/api/phones?${params}`);
    const data = await res.json();
    setPhones(data.phones ?? []);
    setTotalPages(data.totalPages ?? 1);
    setBrands(data.brands ?? []);
    setLoading(false);
  }, [page, search, status, brand, condition]);

  const debouncedSearch = useCallback(debounce((v: string) => {
    setSearch(v);
    setPage(1);
  }, 300), []);

  useEffect(() => {
    fetchPhones();
  }, [fetchPhones]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Phone Inventory"
        description="Manage your stock and listings"
        action={
          <Button asChild>
            <Link href="/phones/new">
              <Plus className="h-4 w-4 mr-2" />
              Add Phone
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Input
          placeholder="Search brand, model, IMEI..."
          onChange={(e) => debouncedSearch(e.target.value)}
        />
        <Select value={status || "all"} onValueChange={(v) => { setStatus(v === "all" ? "" : v); setPage(1); }}>
          <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="in_stock">In Stock</SelectItem>
            <SelectItem value="sold">Sold</SelectItem>
          </SelectContent>
        </Select>
        <Select value={brand || "all"} onValueChange={(v) => { setBrand(v === "all" ? "" : v); setPage(1); }}>
          <SelectTrigger><SelectValue placeholder="Brand" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Brands</SelectItem>
            {brands.map((b) => (
              <SelectItem key={b} value={b}>{b}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={condition || "all"} onValueChange={(v) => { setCondition(v === "all" ? "" : v); setPage(1); }}>
          <SelectTrigger><SelectValue placeholder="Condition" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Conditions</SelectItem>
            {PHONE_CONDITIONS.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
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
        <div className="glass-panel overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/30 dark:bg-white/5 backdrop-blur-sm">
              <tr>
                <th className="p-3 text-left">Phone</th>
                <th className="p-3 text-left hidden sm:table-cell">IMEI</th>
                <th className="p-3 text-left">Buy</th>
                <th className="p-3 text-left">Sell</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left hidden md:table-cell">Date</th>
                <th className="p-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {phones.map((phone) => (
                <tr key={phone._id} className="border-t border-white/10 hover:bg-white/30 dark:hover:bg-white/5 transition-colors">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-10 rounded overflow-hidden bg-muted shrink-0">
                        {phone.images?.[0] ? (
                          <Image src={phone.images[0].url} alt="" fill className="object-cover" sizes="40px" />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center text-xs text-muted-foreground">—</div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{phone.phoneId}</p>
                        <p className="text-xs text-muted-foreground">{phone.brand} {phone.model}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 hidden sm:table-cell font-mono text-xs">{phone.imei1}</td>
                  <td className="p-3">{formatCurrency(phone.purchasePrice)}</td>
                  <td className="p-3">{formatCurrency(phone.sellingPrice)}</td>
                  <td className="p-3">
                    <Badge variant={phone.status === "sold" ? "secondary" : "success"}>
                      {phone.status === "sold" ? "Sold" : "In Stock"}
                    </Badge>
                  </td>
                  <td className="p-3 hidden md:table-cell text-muted-foreground">
                    {formatIST(phone.createdAt, "dd MMM yy")}
                  </td>
                  <td className="p-3">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/phones/${phone._id}`}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!phones.length && (
            <p className="p-8 text-center text-muted-foreground">No phones found</p>
          )}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}

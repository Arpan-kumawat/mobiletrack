"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ImageLightbox } from "@/components/image-lightbox";
import { formatCurrency } from "@/lib/utils";
import { formatIST } from "@/lib/timezone";
import { ArrowLeft } from "lucide-react";

export default function CustomerDetailPage() {
  const params = useParams();
  const [data, setData] = useState<{
    customer: Record<string, unknown>;
    transactions: Array<Record<string, unknown>>;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/customers/${params.id}`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48" />
      </div>
    );
  }

  if (!data?.customer) return <p>Customer not found</p>;

  const customer = data.customer as {
    customerId: string;
    name: string;
    phone: string;
    address: string;
    idType: string;
    idNumber: string;
    verifiedByStaff: boolean;
    idImages: { url: string }[];
    selfieImage?: { url: string };
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/customers"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <h1 className="text-2xl font-bold">{customer.name}</h1>
        {customer.verifiedByStaff && <Badge variant="success">Staff Verified</Badge>}
      </div>

      <Card>
        <CardHeader><CardTitle>{customer.customerId}</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p><span className="text-muted-foreground">Phone:</span> {customer.phone}</p>
          <p><span className="text-muted-foreground">Address:</span> {customer.address}</p>
          <p><span className="text-muted-foreground">{customer.idType}:</span> {customer.idNumber}</p>
        </CardContent>
      </Card>

      {(customer.idImages?.length > 0 || customer.selfieImage) && (
        <Card>
          <CardHeader><CardTitle>ID Documents</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {customer.idImages?.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-2">ID Card</p>
                <ImageLightbox images={customer.idImages.map((i) => ({ url: i.url }))} />
              </div>
            )}
            {customer.selfieImage && (
              <div>
                <p className="text-sm font-medium mb-2">Selfie</p>
                <ImageLightbox images={[{ url: customer.selfieImage.url }]} />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle>Transaction History</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {data.transactions.map((t) => {
            const phone = t.phone as { _id?: string; phoneId?: string; brand?: string; model?: string };
            return (
              <div key={t._id as string} className="flex justify-between border-b pb-2 last:border-0">
                <div>
                  <Badge variant={t.type === "sale" ? "success" : "secondary"}>
                    {t.type === "sale" ? "Bought from shop" : "Sold to shop"}
                  </Badge>
                  <p className="text-sm mt-1">
                    {phone?.brand} {phone?.model}
                    {phone?._id && (
                      <Link href={`/phones/${phone._id}`} className="text-primary ml-2 hover:underline">
                        {phone.phoneId}
                      </Link>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">{formatIST(t.date as string)}</p>
                </div>
                <p className="font-medium">{formatCurrency(t.amount as number)}</p>
              </div>
            );
          })}
          {!data.transactions.length && (
            <p className="text-muted-foreground text-sm">No transactions</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

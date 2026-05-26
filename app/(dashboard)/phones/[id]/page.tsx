"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ImageLightbox } from "@/components/image-lightbox";
import { ReceiptActions } from "@/components/receipts/receipt-actions";
import type { ReceiptData } from "@/components/receipts/receipt-document";
import { formatCurrency } from "@/lib/utils";
import { formatIST } from "@/lib/timezone";
import { ArrowLeft, ShoppingBag, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import toast from "react-hot-toast";

export default function PhoneDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [data, setData] = useState<{
    phone: Record<string, unknown>;
    purchaseTxn: Record<string, unknown> | null;
    saleTxn: Record<string, unknown> | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReceipt, setShowReceipt] = useState<ReceiptData | null>(null);

  useEffect(() => {
    fetch(`/api/phones/${params.id}`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [params.id]);

  const handleDelete = async () => {
    const res = await fetch(`/api/phones/${params.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Phone deleted");
      router.push("/phones");
    } else {
      toast.error("Failed to delete");
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48" />
      </div>
    );
  }

  if (!data?.phone) {
    return <p>Phone not found</p>;
  }

  const phone = data.phone as {
    _id: string;
    phoneId: string;
    brand: string;
    model: string;
    color: string;
    storage: string;
    ram: string;
    condition: string;
    imei1: string;
    imei2?: string;
    purchasePrice: number;
    sellingPrice: number;
    status: string;
    accessories: string[];
    notes?: string;
    images: { url: string }[];
    createdAt: string;
  };

  const buildReceipt = (txn: Record<string, unknown>, type: "purchase" | "sale"): ReceiptData => {
    const customer = txn.customer as { name: string; phone: string; idType: string; idNumber: string };
    return {
      shopName: "MobileTrack Shop",
      transactionId: txn.transactionId as string,
      type,
      date: txn.date as string,
      phone: {
        phoneId: phone.phoneId,
        brand: phone.brand,
        model: phone.model,
        color: phone.color,
        storage: phone.storage,
        ram: phone.ram,
        imei1: phone.imei1,
        imei2: phone.imei2,
      },
      customer: {
        name: customer?.name ?? "",
        phone: customer?.phone ?? "",
        idType: customer?.idType ?? "",
        idNumber: customer?.idNumber ?? "",
      },
      amount: txn.amount as number,
      paymentMethod: txn.paymentMethod as string,
      upiRef: txn.upiRef as string | undefined,
    };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/phones"><ArrowLeft className="h-4 w-4 mr-1" /> Back</Link>
        </Button>
        <h1 className="text-2xl font-bold flex-1">{phone.phoneId}</h1>
        <Badge variant={phone.status === "sold" ? "secondary" : "success"}>
          {phone.status === "sold" ? "Sold" : "In Stock"}
        </Badge>
        {phone.status === "in_stock" && (
          <Button asChild>
            <Link href={`/phones/${phone._id}/sell`}>
              <ShoppingBag className="h-4 w-4 mr-2" /> Mark as Sold
            </Link>
          </Button>
        )}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="sm"><Trash2 className="h-4 w-4" /></Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete phone?</AlertDialogTitle>
              <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <Card>
        <CardHeader><CardTitle>{phone.brand} {phone.model}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            <div><span className="text-muted-foreground">Color:</span> {phone.color}</div>
            <div><span className="text-muted-foreground">Storage:</span> {phone.storage}</div>
            <div><span className="text-muted-foreground">RAM:</span> {phone.ram}</div>
            <div><span className="text-muted-foreground">Condition:</span> {phone.condition}</div>
            <div><span className="text-muted-foreground">Buy:</span> {formatCurrency(phone.purchasePrice)}</div>
            <div><span className="text-muted-foreground">Sell:</span> {formatCurrency(phone.sellingPrice)}</div>
            <div className="col-span-2"><span className="text-muted-foreground">IMEI 1:</span> <span className="font-mono">{phone.imei1}</span></div>
            {phone.imei2 && <div className="col-span-2"><span className="text-muted-foreground">IMEI 2:</span> <span className="font-mono">{phone.imei2}</span></div>}
          </div>
          {phone.accessories?.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {phone.accessories.map((a) => (
                <Badge key={a} variant="outline">{a}</Badge>
              ))}
            </div>
          )}
          {phone.notes && <p className="text-sm text-muted-foreground">{phone.notes}</p>}
          <ImageLightbox images={phone.images?.map((i) => ({ url: i.url })) ?? []} />
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        {data.purchaseTxn && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Purchase Details</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              <p>From: {(data.purchaseTxn.customer as { name: string })?.name}</p>
              <p>Date: {formatIST(data.purchaseTxn.date as string)}</p>
              <p>Amount: {formatCurrency(data.purchaseTxn.amount as number)}</p>
              <Button size="sm" variant="outline" onClick={() => setShowReceipt(buildReceipt(data.purchaseTxn!, "purchase"))}>
                View Receipt
              </Button>
            </CardContent>
          </Card>
        )}
        {data.saleTxn && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Sale Details</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              <p>To: {(data.saleTxn.customer as { name: string })?.name}</p>
              <p>Date: {formatIST(data.saleTxn.date as string)}</p>
              <p>Amount: {formatCurrency(data.saleTxn.amount as number)}</p>
              <p>Profit: {formatCurrency((data.saleTxn.amount as number) - phone.purchasePrice)}</p>
              <Button size="sm" variant="outline" onClick={() => setShowReceipt(buildReceipt(data.saleTxn!, "sale"))}>
                View Receipt
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Timeline</CardTitle></CardHeader>
        <CardContent className="text-sm space-y-3">
          <div className="flex gap-3">
            <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
            <div>
              <p className="font-medium">Added to inventory</p>
              <p className="text-muted-foreground">{formatIST(phone.createdAt)}</p>
            </div>
          </div>
          {data.purchaseTxn && (
            <div className="flex gap-3">
              <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0" />
              <div>
                <p className="font-medium">Purchased from seller</p>
                <p className="text-muted-foreground">{formatIST(data.purchaseTxn.date as string)}</p>
              </div>
            </div>
          )}
          {data.saleTxn && (
            <div className="flex gap-3">
              <div className="w-2 h-2 rounded-full bg-green-500 mt-1.5 shrink-0" />
              <div>
                <p className="font-medium">Sold to buyer</p>
                <p className="text-muted-foreground">{formatIST(data.saleTxn.date as string)}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {showReceipt && (
        <Card>
          <CardHeader className="flex flex-row justify-between">
            <CardTitle>Receipt</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setShowReceipt(null)}>Close</Button>
          </CardHeader>
          <CardContent>
            <ReceiptActions data={showReceipt} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}

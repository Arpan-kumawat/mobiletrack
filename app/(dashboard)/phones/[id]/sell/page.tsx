"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CustomerSearch, type CustomerOption } from "@/components/forms/customer-search";
import { IdVerification } from "@/components/forms/id-verification";
import { PAYMENT_METHODS, ID_TYPES } from "@/lib/validations";
import { ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";

export default function SellPhonePage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerOption | null>(null);
  const [showNewCustomer, setShowNewCustomer] = useState(false);

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
    idType: "Aadhaar" as (typeof ID_TYPES)[number],
    idNumber: "",
    idImages: [] as { url: string; publicId: string }[],
    selfieImage: undefined as { url: string; publicId: string } | undefined,
    verifiedByStaff: false,
  });

  const [txn, setTxn] = useState({
    amount: "",
    paymentMethod: "Cash" as (typeof PAYMENT_METHODS)[number],
    upiRef: "",
    receiptNumber: "",
    staffNote: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedCustomer && !showNewCustomer) {
      toast.error("Select or create a buyer");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/phones/${params.id}/sell`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isNewCustomer: showNewCustomer || !selectedCustomer,
          customerId: selectedCustomer?._id,
          customer: showNewCustomer || !selectedCustomer ? customer : undefined,
          transaction: {
            amount: Number(txn.amount),
            paymentMethod: txn.paymentMethod,
            upiRef: txn.upiRef,
            receiptNumber: txn.receiptNumber,
            staffNote: txn.staffNote,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success("Phone sold! Receipt generated.");
      router.push(`/phones/${params.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sale failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/phones/${params.id}`}><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <h1 className="text-2xl font-bold">Mark as Sold</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Sale Details</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Selling Price (₹) *</Label>
              <Input type="number" value={txn.amount} onChange={(e) => setTxn({ ...txn, amount: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label>Payment Method *</Label>
              <Select value={txn.paymentMethod} onValueChange={(v) => setTxn({ ...txn, paymentMethod: v as typeof txn.paymentMethod })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>UPI Reference</Label>
              <Input value={txn.upiRef} onChange={(e) => setTxn({ ...txn, upiRef: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Receipt Number</Label>
              <Input value={txn.receiptNumber} onChange={(e) => setTxn({ ...txn, receiptNumber: e.target.value })} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Buyer</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {!showNewCustomer ? (
              <CustomerSearch
                selected={selectedCustomer}
                onSelect={setSelectedCustomer}
                onCreateNew={() => { setShowNewCustomer(true); setSelectedCustomer(null); }}
              />
            ) : (
              <>
                <Button type="button" variant="outline" size="sm" onClick={() => setShowNewCustomer(false)}>
                  Search existing instead
                </Button>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Name *</Label>
                    <Input value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone *</Label>
                    <Input value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} required />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label>Address *</Label>
                    <Input value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} required />
                  </div>
                  <div className="space-y-2">
                    <Label>ID Number *</Label>
                    <Input value={customer.idNumber} onChange={(e) => setCustomer({ ...customer, idNumber: e.target.value })} required />
                  </div>
                </div>
                <IdVerification
                  customerFolder="new"
                  idType={customer.idType}
                  idNumber={customer.idNumber}
                  onIdTypeChange={(v) => setCustomer({ ...customer, idType: v })}
                  onIdNumberChange={(v) => setCustomer({ ...customer, idNumber: v })}
                  onNameChange={(v) => setCustomer({ ...customer, name: v })}
                  idImages={customer.idImages}
                  onIdImagesChange={(imgs) => setCustomer({ ...customer, idImages: imgs })}
                  selfieImage={customer.selfieImage}
                  onSelfieChange={(img) => setCustomer({ ...customer, selfieImage: img })}
                  verifiedByStaff={customer.verifiedByStaff}
                  onVerifiedChange={(v) => setCustomer({ ...customer, verifiedByStaff: v })}
                />
              </>
            )}
          </CardContent>
        </Card>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Processing..." : "Complete Sale & Generate Receipt"}
        </Button>
      </form>
    </div>
  );
}

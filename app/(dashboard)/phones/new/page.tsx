"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ImageUpload } from "@/components/forms/image-upload";
import { CustomerSearch, type CustomerOption } from "@/components/forms/customer-search";
import { IdVerification } from "@/components/forms/id-verification";
import {
  PHONE_CONDITIONS,
  ACCESSORY_OPTIONS,
  PAYMENT_METHODS,
  ID_TYPES,
  validateIMEI,
} from "@/lib/validations";
import toast from "react-hot-toast";

export default function NewPhonePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerOption | null>(null);
  const [showNewCustomer, setShowNewCustomer] = useState(false);

  const [phone, setPhone] = useState({
    brand: "",
    model: "",
    color: "",
    storage: "",
    ram: "",
    condition: "Good" as (typeof PHONE_CONDITIONS)[number],
    imei1: "",
    imei2: "",
    purchasePrice: "",
    sellingPrice: "",
    accessories: [] as string[],
    notes: "",
    images: [] as { url: string; publicId: string }[],
  });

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
    staffNote: "",
  });

  const customerFolder = selectedCustomer?.customerId ?? "new";

  const toggleAccessory = (item: string) => {
    setPhone((p) => ({
      ...p,
      accessories: p.accessories.includes(item)
        ? p.accessories.filter((a) => a !== item)
        : [...p.accessories, item],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateIMEI(phone.imei1)) {
      toast.error("Invalid IMEI 1 — must pass Luhn check (15 digits)");
      return;
    }

    if (!selectedCustomer && !showNewCustomer) {
      toast.error("Select or create a seller");
      return;
    }

    if (showNewCustomer && !customer.name) {
      toast.error("Fill seller details");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/phones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: {
            ...phone,
            purchasePrice: Number(phone.purchasePrice),
            sellingPrice: Number(phone.sellingPrice) || 0,
          },
          isNewCustomer: showNewCustomer || !selectedCustomer,
          customerId: selectedCustomer?._id,
          customer: showNewCustomer || !selectedCustomer ? customer : undefined,
          transaction: {
            amount: Number(txn.amount) || Number(phone.purchasePrice),
            paymentMethod: txn.paymentMethod,
            upiRef: txn.upiRef,
            staffNote: txn.staffNote,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success("Phone added successfully!");
      router.push(`/phones/${data.phone._id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add phone");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold">Add New Phone (Purchase)</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Phone Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Brand *</Label>
                <Input value={phone.brand} onChange={(e) => setPhone({ ...phone, brand: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Model *</Label>
                <Input value={phone.model} onChange={(e) => setPhone({ ...phone, model: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Color *</Label>
                <Input value={phone.color} onChange={(e) => setPhone({ ...phone, color: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Storage *</Label>
                <Input value={phone.storage} onChange={(e) => setPhone({ ...phone, storage: e.target.value })} placeholder="128GB" required />
              </div>
              <div className="space-y-2">
                <Label>RAM *</Label>
                <Input value={phone.ram} onChange={(e) => setPhone({ ...phone, ram: e.target.value })} placeholder="8GB" required />
              </div>
              <div className="space-y-2">
                <Label>Condition *</Label>
                <Select value={phone.condition} onValueChange={(v) => setPhone({ ...phone, condition: v as typeof phone.condition })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PHONE_CONDITIONS.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>IMEI 1 *</Label>
                <Input value={phone.imei1} onChange={(e) => setPhone({ ...phone, imei1: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>IMEI 2</Label>
                <Input value={phone.imei2} onChange={(e) => setPhone({ ...phone, imei2: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Purchase Price (₹) *</Label>
                <Input type="number" value={phone.purchasePrice} onChange={(e) => setPhone({ ...phone, purchasePrice: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Expected Sell Price (₹)</Label>
                <Input type="number" value={phone.sellingPrice} onChange={(e) => setPhone({ ...phone, sellingPrice: e.target.value })} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Accessories</Label>
              <div className="flex flex-wrap gap-3">
                {ACCESSORY_OPTIONS.map((item) => (
                  <label key={item} className="flex items-center gap-2 text-sm">
                    <Checkbox checked={phone.accessories.includes(item)} onCheckedChange={() => toggleAccessory(item)} />
                    {item}
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea value={phone.notes} onChange={(e) => setPhone({ ...phone, notes: e.target.value })} />
            </div>

            <ImageUpload
              folder="phones/new"
              images={phone.images}
              onChange={(images) => setPhone({ ...phone, images })}
              maxFiles={6}
              label="Phone photos"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Seller (Customer)</CardTitle></CardHeader>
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
                  customerFolder={customerFolder}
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

        <Card>
          <CardHeader><CardTitle>Payment</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Amount Paid (₹) *</Label>
              <Input type="number" value={txn.amount} onChange={(e) => setTxn({ ...txn, amount: e.target.value })} placeholder={phone.purchasePrice || "Same as purchase price"} required />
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
              <Label>Staff Note</Label>
              <Input value={txn.staffNote} onChange={(e) => setTxn({ ...txn, staffNote: e.target.value })} />
            </div>
          </CardContent>
        </Card>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Saving..." : "Add Phone & Generate Receipt"}
        </Button>
      </form>
    </div>
  );
}

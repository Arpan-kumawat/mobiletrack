"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IdVerification } from "@/components/forms/id-verification";
import { ID_TYPES } from "@/lib/validations";
import { ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";

export default function NewCustomerPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(customer),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to create customer");

      toast.success("Customer added!");
      router.push(`/customers/${data.customer._id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add customer");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/customers">
            <ArrowLeft className="h-4 w-4 mr-1" /> Back
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">Add Customer</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Personal Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Phone *</Label>
                <Input
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Address *</Label>
                <Input
                  value={customer.address}
                  onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>ID Number *</Label>
                <Input
                  value={customer.idNumber}
                  onChange={(e) => setCustomer({ ...customer, idNumber: e.target.value })}
                  required
                />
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
          </CardContent>
        </Card>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Saving..." : "Save Customer"}
        </Button>
      </form>
    </div>
  );
}

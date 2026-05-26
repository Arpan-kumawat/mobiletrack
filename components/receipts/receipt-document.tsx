"use client";

import { formatIST } from "@/lib/timezone";
import { formatCurrency } from "@/lib/utils";

export interface ReceiptData {
  shopName: string;
  transactionId: string;
  type: "purchase" | "sale";
  date: string;
  phone: {
    phoneId: string;
    brand: string;
    model: string;
    color: string;
    storage: string;
    ram: string;
    imei1: string;
    imei2?: string;
  };
  customer: {
    name: string;
    phone: string;
    idType: string;
    idNumber: string;
  };
  amount: number;
  paymentMethod: string;
  upiRef?: string;
  receiptNumber?: string;
}

export function ReceiptDocument({ data }: { data: ReceiptData }) {
  const title = data.type === "purchase" ? "PURCHASE RECEIPT" : "SALE RECEIPT";

  return (
    <div
      id="receipt-content"
      className="bg-white text-black p-8 max-w-lg mx-auto text-sm"
    >
      <div className="text-center border-b pb-4 mb-4">
        <h1 className="text-xl font-bold">{data.shopName}</h1>
        <p className="text-xs text-gray-600">Second Hand Mobile Shop</p>
        <h2 className="text-lg font-semibold mt-2">{title}</h2>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex justify-between">
          <span>Transaction ID:</span>
          <span className="font-mono">{data.transactionId}</span>
        </div>
        <div className="flex justify-between">
          <span>Date:</span>
          <span>{formatIST(data.date)}</span>
        </div>
      </div>

      <div className="border rounded p-3 mb-4">
        <h3 className="font-semibold mb-2">Phone Details</h3>
        <p>ID: {data.phone.phoneId}</p>
        <p>
          {data.phone.brand} {data.phone.model}
        </p>
        <p>
          {data.phone.color} | {data.phone.storage} | {data.phone.ram}
        </p>
        <p>IMEI 1: {data.phone.imei1}</p>
        {data.phone.imei2 && <p>IMEI 2: {data.phone.imei2}</p>}
      </div>

      <div className="border rounded p-3 mb-4">
        <h3 className="font-semibold mb-2">
          {data.type === "purchase" ? "Seller" : "Buyer"}
        </h3>
        <p>{data.customer.name}</p>
        <p>Phone: {data.customer.phone}</p>
        <p>
          {data.customer.idType}: {data.customer.idNumber}
        </p>
      </div>

      <div className="border-t pt-4 space-y-2">
        <div className="flex justify-between text-lg font-bold">
          <span>Amount:</span>
          <span>{formatCurrency(data.amount)}</span>
        </div>
        <div className="flex justify-between">
          <span>Payment:</span>
          <span>{data.paymentMethod}</span>
        </div>
        {data.upiRef && (
          <div className="flex justify-between">
            <span>UPI Ref:</span>
            <span>{data.upiRef}</span>
          </div>
        )}
        {data.receiptNumber && (
          <div className="flex justify-between">
            <span>Receipt #:</span>
            <span>{data.receiptNumber}</span>
          </div>
        )}
      </div>

      <div className="mt-12 pt-8 border-t">
        <div className="flex justify-between">
          <div>
            <p className="text-xs text-gray-500">Customer Signature</p>
            <div className="border-b border-gray-400 w-40 mt-8" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Staff Signature</p>
            <div className="border-b border-gray-400 w-40 mt-8" />
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-gray-500 mt-6">
        Thank you for your business!
      </p>
    </div>
  );
}

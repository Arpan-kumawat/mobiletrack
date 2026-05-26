"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Download, MessageCircle } from "lucide-react";
import { ReceiptDocument, type ReceiptData } from "./receipt-document";
import toast from "react-hot-toast";

export function ReceiptActions({ data }: { data: ReceiptData }) {
  const receiptRef = useRef<HTMLDivElement>(null);

  const downloadPdf = async () => {
    try {
      const html2canvas = (await import("html2canvas")).default;
      const { jsPDF } = await import("jspdf");

      const element = document.getElementById("receipt-content");
      if (!element) return;

      const canvas = await html2canvas(element, { scale: 2 });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${data.transactionId}-receipt.pdf`);
      toast.success("Receipt downloaded");
    } catch {
      toast.error("Failed to generate PDF");
    }
  };

  const shareWhatsApp = () => {
    const text = encodeURIComponent(
      `*${data.shopName}*\n` +
        `${data.type === "purchase" ? "Purchase" : "Sale"} Receipt\n` +
        `Txn: ${data.transactionId}\n` +
        `Phone: ${data.phone.brand} ${data.phone.model} (${data.phone.phoneId})\n` +
        `IMEI: ${data.phone.imei1}\n` +
        `Amount: ₹${data.amount}\n` +
        `Payment: ${data.paymentMethod}\n` +
        `Customer: ${data.customer.name}`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  return (
    <div ref={receiptRef}>
      <ReceiptDocument data={data} />
      <div className="flex flex-wrap gap-2 mt-4 print:hidden">
        <Button onClick={downloadPdf}>
          <Download className="h-4 w-4 mr-2" />
          Download PDF
        </Button>
        <Button variant="outline" onClick={shareWhatsApp}>
          <MessageCircle className="h-4 w-4 mr-2" />
          Share on WhatsApp
        </Button>
      </div>
    </div>
  );
}

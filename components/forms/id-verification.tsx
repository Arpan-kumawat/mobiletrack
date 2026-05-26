"use client";

import { useState, useCallback } from "react";
import Tesseract from "tesseract.js";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  ID_TYPES,
  validateIdNumber,
} from "@/lib/validations";
import { ImageUpload } from "@/components/forms/image-upload";
import { Loader2, Scan } from "lucide-react";
import toast from "react-hot-toast";

interface IdVerificationProps {
  customerFolder: string;
  idType: (typeof ID_TYPES)[number];
  idNumber: string;
  onIdTypeChange: (v: (typeof ID_TYPES)[number]) => void;
  onIdNumberChange: (v: string) => void;
  onNameChange?: (v: string) => void;
  idImages: { url: string; publicId: string }[];
  onIdImagesChange: (imgs: { url: string; publicId: string }[]) => void;
  selfieImage?: { url: string; publicId: string };
  onSelfieChange: (img?: { url: string; publicId: string }) => void;
  verifiedByStaff: boolean;
  onVerifiedChange: (v: boolean) => void;
}

export function IdVerification({
  customerFolder,
  idType,
  idNumber,
  onIdTypeChange,
  onIdNumberChange,
  onNameChange,
  idImages,
  onIdImagesChange,
  selfieImage,
  onSelfieChange,
  verifiedByStaff,
  onVerifiedChange,
}: IdVerificationProps) {
  const [ocrLoading, setOcrLoading] = useState(false);

  const formatValid = idNumber.length > 0 ? validateIdNumber(idType, idNumber) : null;

  const runOcr = useCallback(async () => {
    if (!idImages[0]?.url) {
      toast.error("Upload ID front image first");
      return;
    }
    setOcrLoading(true);
    try {
      const { data } = await Tesseract.recognize(idImages[0].url, "eng");
      const text = data.text.replace(/\s+/g, " ").trim();

      const aadhaarMatch = text.match(/\d{4}\s?\d{4}\s?\d{4}/);
      const panMatch = text.match(/[A-Z]{5}[0-9]{4}[A-Z]/i);
      const nameMatch = text.match(/(?:Name|NAME)[:\s]+([A-Za-z\s]+)/i);

      if (aadhaarMatch && idType === "Aadhaar") {
        onIdNumberChange(aadhaarMatch[0].replace(/\s/g, ""));
      } else if (panMatch && idType === "PAN") {
        onIdNumberChange(panMatch[0].toUpperCase());
      }

      if (nameMatch && onNameChange) {
        onNameChange(nameMatch[1].trim());
      }

      toast.success("OCR extraction complete — please verify manually");
    } catch {
      toast.error("OCR failed — enter details manually");
    } finally {
      setOcrLoading(false);
    }
  }, [idImages, idType, onIdNumberChange, onNameChange]);

  return (
    <div className="space-y-4 glass-card rounded-2xl p-4">
      <h3 className="font-semibold">ID Verification</h3>

      <div className="flex flex-wrap gap-2 items-center">
        <Label>ID Type</Label>
        <select
          value={idType}
          onChange={(e) =>
            onIdTypeChange(e.target.value as (typeof ID_TYPES)[number])
          }
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        >
          {ID_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        {formatValid !== null && (
          <Badge variant={formatValid ? "success" : "destructive"}>
            {formatValid ? "Format Valid" : "Format Invalid"}
          </Badge>
        )}
      </div>

      <ImageUpload
        folder={`customers/${customerFolder}/id`}
        images={idImages}
        onChange={onIdImagesChange}
        maxFiles={2}
        label="ID card photos (front & back)"
      />

      <Button type="button" variant="outline" size="sm" onClick={runOcr} disabled={ocrLoading}>
        {ocrLoading ? (
          <Loader2 className="h-4 w-4 animate-spin mr-2" />
        ) : (
          <Scan className="h-4 w-4 mr-2" />
        )}
        Extract from ID (OCR)
      </Button>

      <ImageUpload
        folder={`customers/${customerFolder}/selfie`}
        images={selfieImage ? [selfieImage] : []}
        onChange={(imgs) => onSelfieChange(imgs[0])}
        maxFiles={1}
        label="Customer selfie"
      />

      <div className="flex items-center gap-2">
        <Checkbox
          id="verified"
          checked={verifiedByStaff}
          onCheckedChange={(c) => onVerifiedChange(!!c)}
        />
        <Label htmlFor="verified">Verified by staff (physical ID checked)</Label>
      </div>
    </div>
  );
}

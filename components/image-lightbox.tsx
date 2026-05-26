"use client";

import { useState } from "react";
import Image from "next/image";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { X } from "lucide-react";

interface ImageLightboxProps {
  images: { url: string; alt?: string }[];
  className?: string;
}

export function ImageLightbox({ images, className }: ImageLightboxProps) {
  const [selected, setSelected] = useState<string | null>(null);

  if (!images.length) return null;

  return (
    <>
      <div className={className ?? "flex flex-wrap gap-2"}>
        {images.map((img, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setSelected(img.url)}
            className="relative h-20 w-20 rounded-md overflow-hidden border hover:opacity-80"
          >
            <Image
              src={img.url}
              alt={img.alt ?? `Image ${i + 1}`}
              fill
              className="object-cover"
              sizes="80px"
            />
          </button>
        ))}
      </div>
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-3xl p-2">
          {selected && (
            <div className="relative w-full aspect-square">
              <Image
                src={selected}
                alt="Full size"
                fill
                className="object-contain"
                sizes="(max-width: 768px) 100vw, 768px"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

"use client";
// Product image gallery: thumbnails + tap/click to zoom on the main image.

import Image from "next/image";
import { useState } from "react";
import { ZoomIn, ZoomOut } from "lucide-react";
import type { ProductImage } from "@/types/catalog";

export default function ProductGallery({ images }: { images: ProductImage[] }) {
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const current = images[index];

  return (
    <div>
      <button
        type="button"
        className={`relative block aspect-square w-full overflow-hidden rounded-xs border border-line bg-panel ${zoomed ? "cursor-zoom-out" : "cursor-zoom-in"}`}
        onClick={() => setZoomed((z) => !z)}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;
          setOrigin(`${x}% ${y}%`);
        }}
        aria-label={zoomed ? "জুম বন্ধ করুন" : "ছবি জুম করুন"}
      >
        <Image
          src={current.src}
          alt={current.alt}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-transform duration-300"
          style={{
            transform: zoomed ? "scale(1.9)" : "scale(1)",
            transformOrigin: origin,
          }}
        />
        <span className="absolute bottom-3 right-3 rounded-xs bg-ink/70 p-2 text-ivory">
          {zoomed ? (
            <ZoomOut className="h-4 w-4" aria-hidden />
          ) : (
            <ZoomIn className="h-4 w-4" aria-hidden />
          )}
        </span>
      </button>

      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((img, i) => (
            <button
              key={img.src + i}
              type="button"
              onClick={() => {
                setIndex(i);
                setZoomed(false);
              }}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xs border ${i === index ? "border-gold" : "border-line"}`}
              aria-label={`ছবি ${i + 1}`}
            >
              <Image src={img.src} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

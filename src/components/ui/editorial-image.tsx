"use client";

import React, { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Explicit allowlist of approved local image files placed inside public/images/.
 * Prevents the browser from issuing HTTP 404 network requests for pending assets.
 * Add each exact web path (e.g., "/images/home/hero-learning-studio.webp") after approval.
 */
export const APPROVED_IMAGE_PATHS = new Set<string>([
  // Example: "/images/home/hero-learning-studio.webp",
]);

export function EditorialImage({
  src,
  alt,
  label,
  aspectClass = "aspect-[16/10]",
  className,
  priority = false,
}: {
  src: string;
  alt: string;
  label?: string;
  aspectClass?: string;
  className?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const isApproved = APPROVED_IMAGE_PATHS.has(src);

  if (!isApproved || failed) {
    return (
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-lg border border-[#DCE2E8] bg-[#10243A] flex items-end p-5",
          aspectClass,
          className
        )}
        role="img"
        aria-label={alt}
      >
        <div
          aria-hidden
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />
        <div className="relative space-y-1">
          <div className="h-0.5 w-8 bg-[#137F78]" />
          <p className="text-xs font-medium tracking-wide text-slate-200">{label ?? alt}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative w-full overflow-hidden rounded-lg border border-[#DCE2E8] bg-[#E9EDF1]", aspectClass, className)}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 40vw"
        priority={priority}
        className="object-cover"
        onError={() => setFailed(true)}
      />
    </div>
  );
}

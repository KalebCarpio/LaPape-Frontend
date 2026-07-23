"use client";

import { ImageOff } from "lucide-react";
import { useMemo, useState } from "react";

export default function ProductImage({
  src,
  alt,
  className = "",
  imgClassName = "h-full w-full object-cover",
  fallbackLabel = "Sin imagen",
  lazy = true,
}) {
  const [hasError, setHasError] = useState(false);
  const normalizedSrc = useMemo(() => String(src || "").trim(), [src]);
  const shouldRenderImage = normalizedSrc && !hasError;

  return (
    <div className={className}>
      {shouldRenderImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={normalizedSrc}
          alt={alt}
          loading={lazy ? "lazy" : "eager"}
          className={imgClassName}
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="grid h-full w-full place-items-center bg-[#FFFDF5] px-3 text-center text-[#C47A00]">
          <div>
            <ImageOff className="mx-auto h-6 w-6" />
            <p className="mt-2 text-xs font-semibold">{fallbackLabel}</p>
          </div>
        </div>
      )}
    </div>
  );
}

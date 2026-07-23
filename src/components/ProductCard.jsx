"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingCart, Sparkles, Star, TrendingUp } from "lucide-react";
import ProductImage from "@/components/products/ProductImage";
import { useCart } from "@/components/CartProvider";
import { formatCurrency, hasWholesalePricing } from "@/lib/pricing";

export default function ProductCard({
  id,
  title,
  price,
  originalPrice,
  finalPrice,
  badge,
  subtitle,
  description,
  image,
  helperText,
  highlight,
  showPopular = false,
  showNew = false,
  stock,
  category,
  wholesalePrice,
  wholesaleMinQuantity,
  onAdd,
  compact = false,
}) {
  const productHref = id ? `/catalogo/${id}` : "/catalogo";
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return undefined;
    const timeoutId = window.setTimeout(() => setAdded(false), 1600);
    return () => window.clearTimeout(timeoutId);
  }, [added]);

  const addDefault = () => {
    if (!id) return;

    addItem({
      id,
      name: title,
      title,
      normalPrice: Number(price || finalPrice || 0),
      price: Number(finalPrice || price || 0),
      finalPrice: Number(finalPrice || price || 0),
      imageUrl: image,
      image,
      stock,
      category,
      wholesalePrice,
      wholesaleMinQuantity,
    });
    setAdded(true);
  };

  const wholesaleAvailable = hasWholesalePricing({ wholesalePrice, wholesaleMinQuantity });
  const availableStock = Number(stock);

  return (
    <div
      className={`group border border-[#EAEAEA] bg-white transition-all hover:-translate-y-1 hover:shadow-[0_20px_44px_rgba(15,23,42,0.14)] ${
        compact
          ? "rounded-[24px] p-3 shadow-[0_10px_24px_rgba(15,23,42,0.07)]"
          : "rounded-[28px] p-4 shadow-[0_14px_32px_rgba(15,23,42,0.08)]"
      }`}
    >
      <div className="relative">
        <Link
          href={productHref}
          className={`block w-full overflow-hidden bg-[linear-gradient(135deg,#FFF9E6_0%,#FFF4C7_50%,#FFFFFF_100%)] ${
            compact ? "aspect-[5/3] rounded-[18px]" : "aspect-[4/3] rounded-[22px]"
          }`}
        >
          {image ? (
            <ProductImage
              src={image}
              alt={title}
              className="h-full w-full"
              imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="h-full w-full grid place-items-center text-[#d0d0d0]">
              <Star size={28} />
            </div>
          )}
        </Link>

        <div className={`absolute left-3 top-3 flex flex-wrap gap-2 ${compact ? "max-w-[85%]" : ""}`}>
          {badge ? (
            <span className="rounded-full bg-[#FFD54F] px-2.5 py-1 text-xs font-bold text-[#1C1C1C] shadow">
              {badge}
            </span>
          ) : null}
          {showPopular ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E9F3FF] px-2.5 py-1 text-xs font-semibold text-[#1D6FD1] shadow">
              <TrendingUp size={12} />
              Popular
            </span>
          ) : null}
          {showNew ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-1 text-xs font-semibold text-[#047857] shadow">
              <Sparkles size={12} />
              Nuevo
            </span>
          ) : null}
        </div>
      </div>

        <div className={compact ? "mt-3 space-y-2" : "mt-4 space-y-2"}>
        <div>
          <Link
            href={productHref}
            className={`${compact ? "text-base" : "text-lg"} line-clamp-2 font-bold text-[#1C1C1C] hover:text-[#1D6FD1]`}
          >
            {title}
          </Link>
          <div className={`mt-1 flex flex-wrap gap-2 text-xs font-medium text-[#888] ${compact ? "leading-4" : ""}`}>
            <span>{subtitle || "Papelería escolar"}</span>
            {category ? <span>• {category}</span> : null}
            {Number.isFinite(availableStock) ? (
              <span className={availableStock > 0 ? "text-[#047857]" : "text-[#BE123C]"}>
                • {availableStock > 0 ? `${availableStock} disponibles` : "Sin stock"}
              </span>
            ) : null}
          </div>
        </div>

        <p className={`${compact ? "line-clamp-2 min-h-[0] text-[13px] leading-5" : "min-h-[40px] text-sm leading-5"} text-[#667085]`}>
          {description || helperText || "Producto ideal para surtir tu próxima compra escolar, de oficina o creativa."}
        </p>

        {highlight ? (
          <div className="rounded-2xl bg-[#FFF9E6] px-3 py-2 text-xs font-medium text-[#8A5C00]">
            {highlight}
          </div>
        ) : null}

        {wholesaleAvailable ? (
          <div className="rounded-2xl bg-[#EEF5FF] px-3 py-2 text-xs font-medium text-[#1D6FD1]">
            Mayoreo desde {wholesaleMinQuantity} piezas a {formatCurrency(wholesalePrice)}
          </div>
        ) : null}

        <div className={`flex justify-between gap-3 pt-1 ${compact ? "items-center" : "items-end"}`}>
          <div className="text-[#1C1C1C]">
            {originalPrice && finalPrice && Number(originalPrice) > Number(finalPrice) ? (
              <div className="flex flex-col">
                <div className="text-xs text-[#888] line-through">${originalPrice}</div>
                <div>
                  <span className="text-sm align-top">$</span>
                  <span className="text-lg font-bold text-[#C08A00]">{finalPrice}</span>
                  <span className="ml-1 text-xs text-[#888]">IVA incl.</span>
                </div>
              </div>
            ) : (
              <div>
                <span className="text-sm align-top">$</span>
                <span className="text-lg font-bold">{price}</span>
                <span className="ml-1 text-xs text-[#888]">IVA incl.</span>
              </div>
            )}
          </div>

          <button
            onClick={onAdd ? onAdd : addDefault}
            disabled={availableStock <= 0}
            className={`inline-flex items-center gap-2 rounded-full bg-[#FFD54F] font-bold text-[#1C1C1C] transition-colors hover:bg-[#f6c842] disabled:cursor-not-allowed disabled:opacity-60 ${
              compact ? "px-3 py-2 text-xs" : "px-4 py-2.5 text-sm"
            }`}
          >
            <ShoppingCart size={16} />
            {availableStock > 0 ? (added ? "Agregado" : "Agregar") : "Sin stock"}
          </button>
        </div>

        <Link href={productHref} className={`inline-flex font-semibold text-[#1D6FD1] hover:text-[#1557A8] ${compact ? "text-xs" : "text-sm"}`}>
          Ver detalle
        </Link>
      </div>
    </div>
  );
}

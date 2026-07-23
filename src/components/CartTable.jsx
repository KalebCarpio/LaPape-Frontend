"use client";

import { useMemo } from "react";
import { Trash2, Minus, Plus } from "lucide-react";
import ProductImage from "@/components/products/ProductImage";
import { formatCurrency, getPricingBreakdown } from "@/lib/pricing";

export default function CartTable({ items = [], onQuantityChange, onRemoveItem }) {
  const updateQty = (item, delta) => {
    const nextQuantity = Math.max(1, item.quantity + delta);
    const maxQuantity = Number.isFinite(Number(item.stock)) ? Math.max(1, Number(item.stock)) : nextQuantity;
    onQuantityChange?.(item.id, Math.min(maxQuantity, nextQuantity));
  };

  const detailedItems = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        ...getPricingBreakdown(item, item.quantity),
      })),
    [items]
  );
  const subtotal = detailedItems.reduce((acc, it) => acc + it.subtotal, 0);

  return (
    <div className="w-full">
      <div className="grid grid-cols-12 gap-3 px-4 py-3 bg-[#F9FAFB] text-[11px] font-semibold text-[#666] sm:px-5">
        <div className="col-span-6">Producto</div>
        <div className="col-span-2 text-right">Precio</div>
        <div className="col-span-2 text-center">Cantidad</div>
        <div className="col-span-2 text-right">Subtotal</div>
      </div>

      <div className="divide-y divide-[#F0F0F0]">
        {detailedItems.map((it) => (
          <div key={it.id} className="grid grid-cols-12 gap-3 items-center px-4 py-3 bg-white sm:px-5">
            <div className="col-span-6 flex items-center gap-3">
              <div className="relative h-14 w-14 rounded-xl overflow-hidden ring-1 ring-black/5 bg-white">
                {it.image ? (
                  <ProductImage
                    src={it.image}
                    alt={it.title || it.name || "Producto del carrito"}
                    className="h-full w-full"
                    imgClassName="h-full w-full object-cover"
                    fallbackLabel="Sin imagen"
                  />
                ) : (
                  <div className="h-full w-full grid place-items-center text-[#d0d0d0]">🖼️</div>
                )}
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-[#1C1C1C]">{it.title}</div>
                <div className="text-xs text-[#888]">SKU: {it.sku}</div>
                {it.hasWholesale ? (
                  <div className="text-xs text-[#1D6FD1]">
                    {it.wholesaleApplied
                      ? "Mayoreo aplicado"
                      : `Mayoreo desde ${it.wholesaleMinQuantity} piezas`}
                  </div>
                ) : null}
                <button
                  onClick={() => onRemoveItem?.(it.id)}
                  className="mt-1 inline-flex items-center gap-1 text-xs text-[#EC5DBB] hover:text-[#D54AA8]"
                >
                  <Trash2 size={14} /> Quitar
                </button>
              </div>
            </div>

            <div className="col-span-2 text-right text-sm font-medium text-[#1C1C1C]">
              {formatCurrency(it.unitPrice)}
            </div>

            <div className="col-span-2">
              <div className="mx-auto flex h-9 w-24 items-center justify-between rounded-xl border border-[#E0E0E0] px-2">
                <button
                  onClick={() => updateQty(it, -1)}
                  className="p-1 rounded-lg hover:bg-[#F5F5F5]"
                  aria-label="Disminuir"
                >
                  <Minus size={16} />
                </button>
                <span className="w-8 text-center font-semibold text-[#1C1C1C]">{it.quantity}</span>
                <button
                  onClick={() => updateQty(it, +1)}
                  className="p-1 rounded-lg hover:bg-[#F5F5F5]"
                  aria-label="Aumentar"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div className="col-span-2 text-right text-sm font-bold text-[#1C1C1C]">
              {formatCurrency(it.subtotal)}
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end px-4 py-3 bg-[#F9FAFB] sm:px-5">
        <div className="text-right">
          <div className="text-sm text-[#666]">Subtotal</div>
          <div className="text-xl font-bold text-[#1C1C1C]">{formatCurrency(subtotal)}</div>
        </div>
      </div>
    </div>
  );
}

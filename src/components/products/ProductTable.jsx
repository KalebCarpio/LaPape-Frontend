"use client";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  Pencil,
  Power,
  Trash2,
  PackageSearch,
} from "lucide-react";
import ProductStatusBadge from "@/components/products/ProductStatusBadge";
import { CommercialEmptyState } from "@/components/commercial/CommercialUI";
import ProductImage from "@/components/products/ProductImage";

function formatCurrency(value) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(Number(value || 0));
}

function sortIcon(activeKey, currentKey, direction) {
  if (activeKey !== currentKey) return null;
  return direction === "asc" ? <ArrowUp size={14} /> : <ArrowDown size={14} />;
}

export default function ProductTable({
  products,
  sort,
  onSort,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
  canEdit = true,
  canDelete = true,
}) {
  if (products.length === 0) {
    return (
      <section className="rounded-3xl border border-dashed border-[#E5E7EB] bg-white/90 shadow-[0_18px_40px_rgba(15,23,42,0.06)]">
        <CommercialEmptyState
          icon={PackageSearch}
          title="No hay registros de inventario para mostrar"
          description="Ajusta los filtros o da de alta un producto para empezar a operar esta seccion."
        />
      </section>
    );
  }

  const headers = [
    { key: "name", label: "Nombre" },
    { key: "category", label: "Categoría" },
    { key: "brand", label: "Marca" },
    { key: "price", label: "Precio" },
    { key: "stock", label: "Stock" },
    { key: "isActive", label: "Estado" },
  ];

  return (
    <section className="overflow-hidden rounded-3xl border border-[#E5E7EB] bg-white/95 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
      <div className="overflow-x-auto">
        <table className="min-w-[1480px] border-collapse">
          <thead className="bg-[#FFF9E6]">
            <tr>
              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
                Imagen
              </th>
              {headers.map((header) => (
                <th key={header.key} className="px-5 py-4 text-left">
                  <button
                    type="button"
                    onClick={() => onSort(header.key)}
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]"
                  >
                    {header.label}
                    {sortIcon(sort.key, header.key, sort.direction)}
                  </button>
                </th>
              ))}
              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
                Sucursal
              </th>
              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
                Palabras de búsqueda
              </th>
              <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const lowStock = product.stock > 0 && product.stock <= 8;
              const noStock = product.stock === 0;

              return (
                <tr key={product.id} className="border-t border-[#F1F5F9] align-top">
                  <td className="px-5 py-4">
                    <div className="relative h-16 w-16 overflow-hidden rounded-2xl border border-[#F3F4F6] bg-[#FFFDF5]">
                      <ProductImage
                        src={product.imageUrl}
                        alt={product.name}
                        className="h-full w-full"
                        imgClassName="h-full w-full object-cover"
                      />
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div>
                      <p className="font-semibold text-[#1F2933]">{product.name}</p>
                      <p className="mt-1 max-w-xs text-sm text-[#6B7280] line-clamp-2">
                        {product.description || "Sin descripción registrada"}
                      </p>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-[#374151]">
                    {product.category || "Sin categoría"}
                  </td>
                  <td className="px-5 py-4 text-sm text-[#374151]">
                    {product.brand || "Sin marca"}
                  </td>
                  <td className="px-5 py-4 text-sm font-semibold text-[#1F2933]">
                    {formatCurrency(product.price)}
                  </td>
                  <td className="px-5 py-4">
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-[#1F2933]">{product.stock}</p>
                      {noStock ? (
                        <span className="inline-flex rounded-full bg-[#FFE4E6] px-2.5 py-1 text-xs font-semibold text-[#BE123C]">
                          Sin stock
                        </span>
                      ) : null}
                      {lowStock ? (
                        <span className="inline-flex rounded-full bg-[#FFF1D6] px-2.5 py-1 text-xs font-semibold text-[#B45309]">
                          Bajo stock
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <ProductStatusBadge active={product.isActive} />
                  </td>
                  <td className="px-5 py-4 text-sm text-[#374151]">
                    {product.branchName || "Sin sucursal"}
                  </td>
                  <td className="px-5 py-4 text-sm text-[#6B7280]">
                    {product.searchTerms || "Sin palabras clave"}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onView(product)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#D1E3FF] bg-[#EEF5FF] px-2.5 py-1.5 text-xs font-semibold text-[#1D6FD1] transition hover:bg-[#E0EDFF]"
                      >
                        <Eye size={13} />
                        Ver
                      </button>
                      {canEdit ? (
                        <>
                          <button
                            type="button"
                            onClick={() => onEdit(product)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#374151] transition hover:border-[#4A90E2] hover:text-[#1D6FD1]"
                          >
                            <Pencil size={13} />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleStatus(product)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#FDE68A] bg-[#FFF8DB] px-2.5 py-1.5 text-xs font-semibold text-[#8A5C00] transition hover:bg-[#FFF3BF]"
                          >
                            <Power size={13} />
                            {product.isActive ? "Desactivar" : "Activar"}
                          </button>
                        </>
                      ) : null}
                      {canDelete ? (
                        <button
                          type="button"
                          onClick={() => onDelete(product)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#FECACA] bg-[#FFF1F2] px-2.5 py-1.5 text-xs font-semibold text-[#BE123C] transition hover:bg-[#FFE4E6]"
                        >
                          <Trash2 size={13} />
                          Eliminar
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

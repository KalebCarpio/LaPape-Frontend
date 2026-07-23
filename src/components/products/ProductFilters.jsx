"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, RotateCcw, Search } from "lucide-react";
import { SecondaryButton } from "@/components/Buttons";
import { CommercialFilterCard } from "@/components/commercial/CommercialUI";

function buildActiveSummary(filters, branches) {
  const parts = [];

  if (filters.query) parts.push(`Búsqueda: ${filters.query}`);
  if (filters.category) parts.push(`Categoría: ${filters.category}`);
  if (filters.brand) parts.push(`Marca: ${filters.brand}`);
  if (filters.status !== "all") parts.push(filters.status === "active" ? "Activos" : "Inactivos");
  if (filters.stock !== "all") parts.push(filters.stock === "low" ? "Bajo stock" : "Sin stock");
  if (filters.branchId) {
    const branchName = branches.find((branch) => branch.id === filters.branchId)?.name;
    if (branchName) parts.push(`Sucursal: ${branchName}`);
  }

  return parts.length > 0 ? parts.join(" · ") : "Sin filtros activos";
}

export default function ProductFilters({
  filters,
  options,
  branches = [],
  onChange,
  onClear,
}) {
  const [expanded, setExpanded] = useState(false);
  const activeSummary = useMemo(() => buildActiveSummary(filters, branches), [branches, filters]);

  return (
    <CommercialFilterCard
      title="Búsqueda y filtros"
      subtitle={activeSummary}
      actions={
        <div className="flex flex-wrap gap-2">
          <SecondaryButton type="button" className="px-4 py-2.5 text-sm" onClick={onClear}>
            <RotateCcw size={15} />
            Limpiar filtros
          </SecondaryButton>
          <button
            type="button"
            onClick={() => setExpanded((current) => !current)}
            className="inline-flex items-center gap-2 rounded-full border border-[#F6E7B8] bg-[#FFF8DB] px-4 py-2.5 text-sm font-semibold text-[#8A5C00] transition hover:bg-[#FFF3BF]"
          >
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            {expanded ? "Contraer" : "Expandir"}
          </button>
        </div>
      }
    >
      {expanded ? (
        <div className="grid gap-4 lg:grid-cols-[2fr,1fr,1fr,1fr,1fr,1fr]">
          <label className="flex items-center gap-3 rounded-2xl border-2 border-[#E5E7EB] bg-[#FCFCFD] px-4 py-3 focus-within:border-[#4A90E2]">
            <Search size={18} className="text-[#6B7280]" />
            <input
              value={filters.query}
              onChange={(event) => onChange("query", event.target.value)}
              placeholder="Buscar por nombre o palabras clave"
              className="w-full bg-transparent text-sm text-[#1F2933] outline-none placeholder:text-[#9CA3AF]"
            />
          </label>

          <select
            value={filters.category}
            onChange={(event) => onChange("category", event.target.value)}
            className="h-12 rounded-2xl border-2 border-[#E5E7EB] bg-[#FCFCFD] px-4 text-sm text-[#1F2933] outline-none focus:border-[#4A90E2]"
          >
            <option value="">Todas las categorías</option>
            {options.categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={filters.brand}
            onChange={(event) => onChange("brand", event.target.value)}
            className="h-12 rounded-2xl border-2 border-[#E5E7EB] bg-[#FCFCFD] px-4 text-sm text-[#1F2933] outline-none focus:border-[#4A90E2]"
          >
            <option value="">Todas las marcas</option>
            {options.brands.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>

          <select
            value={filters.status}
            onChange={(event) => onChange("status", event.target.value)}
            className="h-12 rounded-2xl border-2 border-[#E5E7EB] bg-[#FCFCFD] px-4 text-sm text-[#1F2933] outline-none focus:border-[#4A90E2]"
          >
            <option value="all">Todos los estados</option>
            <option value="active">Activos</option>
            <option value="inactive">Inactivos</option>
          </select>

          <select
            value={filters.stock}
            onChange={(event) => onChange("stock", event.target.value)}
            className="h-12 rounded-2xl border-2 border-[#E5E7EB] bg-[#FCFCFD] px-4 text-sm text-[#1F2933] outline-none focus:border-[#4A90E2]"
          >
            <option value="all">Todo el stock</option>
            <option value="low">Bajo stock</option>
            <option value="out">Sin stock</option>
          </select>

          <select
            value={filters.branchId}
            onChange={(event) => onChange("branchId", event.target.value)}
            className="h-12 rounded-2xl border-2 border-[#E5E7EB] bg-[#FCFCFD] px-4 text-sm text-[#1F2933] outline-none focus:border-[#4A90E2]"
          >
            <option value="">Todas las sucursales</option>
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}
    </CommercialFilterCard>
  );
}

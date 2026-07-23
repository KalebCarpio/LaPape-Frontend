"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  CircleAlert,
  Download,
  Eye,
  History,
  LineChart,
  PackagePlus,
  RefreshCcw,
  SearchX,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import RoleLayout from "@/components/RoleLayout";
import { PrimaryButton, SecondaryButton } from "@/components/Buttons";
import {
  CommercialEmptyState,
  CommercialHero,
  CommercialPanel,
  CommercialSummaryGrid,
} from "@/components/commercial/CommercialUI";
import {
  ConfirmActionModal,
  DemandLevelBadge,
  Field,
  FiltersToolbar,
  MultiSeriesDemandChart,
  SharedInput,
  SharedSelect,
  TrendBadge,
  formatCurrency,
} from "@/components/business-intelligence/BusinessIntelligenceUI";
import {
  exportDemandReport,
  getDemandPredictionByProduct,
  getDemandPredictions,
  getProductSalesHistory,
  markProductForRestock,
  refreshDemandPredictions,
} from "@/lib/demand-prediction.service";

const PERIOD_OPTIONS = ["Proxima semana", "Proximo mes"];
const DEMAND_LEVELS = ["Baja", "Media", "Alta", "Muy alta"];
const TREND_ACTIONS = ["Ver detalles", "Ver historial", "Simular cambio", "Marcar para reabastecimiento"];

function mapPeriodLabel(period) {
  return period === "Proximo mes" ? "Meses" : "Semanas";
}

function DetailModal({ prediction, historyData, onClose }) {
  if (!prediction) return null;

  return (
    <ConfirmActionModal
      open
      title={prediction.product?.name || "Detalle"}
      subtitle={`Codigo ${prediction.product?.code || "N/A"} · Datos demostrativos`}
      confirmLabel="Cerrar"
      onClose={onClose}
      onConfirm={onClose}
    >
      <div />
    </ConfirmActionModal>
  );
}

function DemandDetailSheet({ open, prediction, historyData, onClose }) {
  if (!open || !prediction) return null;

  const chartData = historyData?.weekly || [];

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#111827]/45 px-4 py-6 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-[32px] border border-white/60 bg-[#FFFCF4] shadow-[0_30px_80px_rgba(15,23,42,0.28)]">
        <div className="flex items-start justify-between gap-4 border-b border-[#F6E7B8] px-6 py-5 sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C47A00]">Prediccion de demanda</p>
            <h2 className="mt-2 text-2xl font-bold text-[#1F2933]">{prediction.product?.name}</h2>
            <p className="mt-1 text-sm text-[#6B7280]">
              Codigo {prediction.product?.code} · Datos demostrativos listos para API real
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-11 w-11 place-items-center rounded-full border border-[#E5E7EB] bg-white text-[#4B5563] transition hover:border-[#F59E0B] hover:text-[#C47A00]"
          >
            ✕
          </button>
        </div>
        <div className="space-y-6 px-6 py-6 sm:px-8">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl bg-white p-5 shadow-[0_12px_28px_rgba(15,23,42,0.06)]">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">Precio</div>
              <div className="mt-2 text-2xl font-bold text-[#1F2933]">{formatCurrency(prediction.product?.price)}</div>
            </div>
            <div className="rounded-3xl bg-white p-5 shadow-[0_12px_28px_rgba(15,23,42,0.06)]">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">Existencia actual</div>
              <div className="mt-2 text-2xl font-bold text-[#1F2933]">{prediction.currentStock} pzs</div>
            </div>
            <div className="rounded-3xl bg-white p-5 shadow-[0_12px_28px_rgba(15,23,42,0.06)]">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">Reabastecimiento recomendado</div>
              <div className="mt-2 text-2xl font-bold text-[#1F2933]">{prediction.recommendedRestock} pzs</div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-[#E5E7EB] bg-white px-4 py-4">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8]">Categoria</div>
              <div className="mt-2 font-semibold text-[#1F2933]">{prediction.product?.category}</div>
            </div>
            <div className="rounded-2xl border border-[#E5E7EB] bg-white px-4 py-4">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8]">Marca</div>
              <div className="mt-2 font-semibold text-[#1F2933]">{prediction.product?.brand}</div>
            </div>
            <div className="rounded-2xl border border-[#E5E7EB] bg-white px-4 py-4">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8]">Temporada</div>
              <div className="mt-2 font-semibold text-[#1F2933]">{prediction.season}</div>
            </div>
            <div className="rounded-2xl border border-[#E5E7EB] bg-white px-4 py-4">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8]">Descuento activo</div>
              <div className="mt-2 font-semibold text-[#1F2933]">{prediction.discountActive ? "Si" : "No"}</div>
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-[1.1fr,0.9fr]">
            <div className="rounded-3xl border border-[#E5E7EB] bg-white">
              <div className="border-b border-[#F1F5F9] px-6 py-5">
                <h3 className="text-lg font-bold text-[#1F2933]">Grafica individual</h3>
                <p className="mt-1 text-sm text-[#6B7280]">Historico contra pronostico semanal simulado.</p>
              </div>
              <MultiSeriesDemandChart data={chartData} periodLabel="Semanas" />
            </div>
            <div className="space-y-4">
              <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5">
                <h3 className="text-lg font-bold text-[#1F2933]">Pronosticos</h3>
                <div className="mt-4 grid gap-3 text-sm text-[#4B5563]">
                  <div className="flex items-center justify-between">
                    <span>Promedio semanal</span>
                    <span className="font-semibold text-[#1F2933]">{prediction.averageWeeklySales} pzs</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Pronostico semanal</span>
                    <span className="font-semibold text-[#1F2933]">{prediction.estimatedNextWeekSales} pzs</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Pronostico mensual</span>
                    <span className="font-semibold text-[#1F2933]">{prediction.estimatedNextMonthSales} pzs</span>
                  </div>
                </div>
              </div>
              <div className="rounded-3xl border border-[#FFE9A8] bg-[#FFFDF4] p-5">
                <h3 className="text-lg font-bold text-[#1F2933]">Explicacion de la prediccion</h3>
                <p className="mt-3 text-sm leading-6 text-[#4B5563]">{prediction.explanation}</p>
              </div>
              <div className="rounded-3xl border border-[#CDEBD9] bg-[#F0FDF4] p-5 text-sm text-[#166534]">
                Datos demostrativos. Esta vista usa historicos y estimaciones simuladas en frontend.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DemandPredictionModule() {
  const [filters, setFilters] = useState({
    period: "Proxima semana",
    category: "",
    brand: "",
    demandLevel: "",
    season: "",
    discountFilter: "",
    search: "",
  });
  const [predictions, setPredictions] = useState([]);
  const [meta, setMeta] = useState({ categories: [], brands: [], seasons: [], total: 0 });
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");
  const [selectedPrediction, setSelectedPrediction] = useState(null);
  const [selectedHistory, setSelectedHistory] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  const loadPredictions = async (nextFilters = filters, nextStatus = "loaded") => {
    try {
      setStatus("loading");
      const response = await getDemandPredictions({
        ...nextFilters,
        period: nextFilters.period === "Proximo mes" ? "month" : "week",
      });
      setPredictions(response.items);
      setMeta(response.meta);
      setStatus(response.meta.total === 0 ? "empty" : response.items.length === 0 ? "no-match" : nextStatus);
    } catch (error) {
      setStatus("error");
      setMessage(error.message || "No se pudo cargar la prediccion simulada.");
    }
  };

  useEffect(() => {
    loadPredictions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const summaryItems = useMemo(() => {
    const estimatedUnits = predictions.reduce(
      (sum, item) => sum + (filters.period === "Proximo mes" ? item.estimatedNextMonthSales : item.estimatedNextWeekSales),
      0,
    );
    const highDemand = predictions.filter((item) => item.demandLevel === "Alta" || item.demandLevel === "Muy alta").length;
    const growth = predictions.filter((item) => item.trend === "En aumento").length;
    const totalRestock = predictions.reduce((sum, item) => sum + item.recommendedRestock, 0);

    return [
      {
        key: "units",
        label: "Unidades estimadas para vender",
        value: `${estimatedUnits}`,
        description: "Acumulado simulado segun el periodo elegido.",
        icon: Sparkles,
        bgClassName: "bg-[#FFF1B8]",
        iconClassName: "text-[#8A5C00]",
      },
      {
        key: "high",
        label: "Productos con demanda alta",
        value: `${highDemand}`,
        description: "Items que requieren monitoreo cercano.",
        icon: TrendingUp,
        bgClassName: "bg-[#FFF1F2]",
        iconClassName: "text-[#BE123C]",
      },
      {
        key: "growth",
        label: "Productos con tendencia creciente",
        value: `${growth}`,
        description: "Productos en aumento frente a su historico.",
        icon: ArrowUpRight,
        bgClassName: "bg-[#EEF5FF]",
        iconClassName: "text-[#1D4ED8]",
      },
      {
        key: "restock",
        label: "Cantidad total sugerida para reabastecer",
        value: `${totalRestock}`,
        description: "Sugerencia demostrativa para planeacion.",
        icon: PackagePlus,
        bgClassName: "bg-[#E8F7EE]",
        iconClassName: "text-[#15803D]",
      },
    ];
  }, [filters.period, predictions]);

  const chartData = useMemo(() => {
    return predictions.slice(0, 6).map((item) => ({
      label: item.product?.code?.replace("LAP-", "") || item.id,
      historical: item.averageWeeklySales,
      estimated: filters.period === "Proximo mes" ? item.estimatedNextMonthSales : item.estimatedNextWeekSales,
    }));
  }, [filters.period, predictions]);

  const handleChangeFilter = (key, value) => {
    const nextFilters = { ...filters, [key]: value };
    setFilters(nextFilters);
  };

  const applyFilters = async () => {
    await loadPredictions(filters, "loaded");
    setMessage("Filtros aplicados sobre datos locales.");
  };

  const handleRefresh = async () => {
    await refreshDemandPredictions();
    await loadPredictions(filters, "updated");
    setMessage("Actualizacion exitosa. La prediccion simulada se recalculo.");
  };

  const handleExport = async () => {
    await exportDemandReport({
      ...filters,
      period: filters.period === "Proximo mes" ? "month" : "week",
    });
    setMessage("Exportacion exitosa. El CSV se genero desde el frontend.");
  };

  const handleOpenDetail = async (productId) => {
    const detail = await getDemandPredictionByProduct(productId);
    const historyData = await getProductSalesHistory(productId);
    setSelectedPrediction(detail);
    setSelectedHistory(historyData);
  };

  const handleSimulateChange = async (productId) => {
    await refreshDemandPredictions();
    await handleOpenDetail(productId);
    await loadPredictions(filters, "updated");
    setMessage("Actualizacion exitosa. Se simulo un cambio en la proyeccion local.");
  };

  const handleRestock = (productId) => {
    setConfirmAction({
      title: "Marcar para reabastecimiento",
      subtitle: "Se actualizara solo el estado local de la prediccion seleccionada.",
      confirmLabel: "Marcar",
      execute: async () => {
        await markProductForRestock(productId);
        await loadPredictions(filters, "updated");
        setMessage("Producto marcado para reabastecimiento en estado local.");
        setConfirmAction(null);
      },
    });
  };

  return (
    <RoleLayout
      title="Prediccion de demanda"
      subtitle="Consulta estimaciones de ventas para planificar compras y mantener disponible el inventario necesario."
      requiredRoles={["DUENO", "ADMIN"]}
      maxWidthClassName="max-w-[1600px]"
    >
      <div className="space-y-6">
        <CommercialHero
          eyebrow="Inteligencia de negocio"
          title="Prediccion de demanda"
          description="Consulta estimaciones de ventas para planificar compras y mantener disponible el inventario necesario."
          actions={
            <>
              <SecondaryButton type="button" onClick={handleRefresh}>
                <RefreshCcw size={16} />
                Actualizar prediccion
              </SecondaryButton>
              <PrimaryButton type="button" onClick={handleExport}>
                <Download size={16} />
                Exportar reporte
              </PrimaryButton>
            </>
          }
        />

        <CommercialSummaryGrid items={summaryItems} />

        {message ? (
          <div className="rounded-3xl border border-[#CDEBD9] bg-[#F0FDF4] px-5 py-4 text-sm text-[#166534]">{message}</div>
        ) : null}

        <CommercialPanel title="Filtros" subtitle="Todos los filtros operan sobre datos simulados en frontend.">
          <div className="px-6 py-6">
            <FiltersToolbar
              actions={
                <>
                  <SecondaryButton type="button" onClick={applyFilters}>
                    Aplicar filtros
                  </SecondaryButton>
                  <button
                    type="button"
                    onClick={() => {
                      setStatus("error");
                      setMessage("Error simulado para validar el manejo visual del modulo.");
                    }}
                    className="inline-flex h-12 items-center justify-center rounded-[30px] border border-[#FECACA] bg-[#FFF1F2] px-5 text-sm font-semibold text-[#BE123C]"
                  >
                    Simular error
                  </button>
                </>
              }
            >
              <Field label="Periodo">
                <SharedSelect value={filters.period} onChange={(event) => handleChangeFilter("period", event.target.value)}>
                  {PERIOD_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </SharedSelect>
              </Field>
              <Field label="Categoria">
                <SharedSelect value={filters.category} onChange={(event) => handleChangeFilter("category", event.target.value)}>
                  <option value="">Todas</option>
                  {meta.categories.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </SharedSelect>
              </Field>
              <Field label="Marca">
                <SharedSelect value={filters.brand} onChange={(event) => handleChangeFilter("brand", event.target.value)}>
                  <option value="">Todas</option>
                  {meta.brands.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </SharedSelect>
              </Field>
              <Field label="Nivel de demanda">
                <SharedSelect value={filters.demandLevel} onChange={(event) => handleChangeFilter("demandLevel", event.target.value)}>
                  <option value="">Todos</option>
                  {DEMAND_LEVELS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </SharedSelect>
              </Field>
              <Field label="Temporada">
                <SharedSelect value={filters.season} onChange={(event) => handleChangeFilter("season", event.target.value)}>
                  <option value="">Todas</option>
                  {meta.seasons.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </SharedSelect>
              </Field>
              <Field label="Productos con descuento">
                <SharedSelect value={filters.discountFilter} onChange={(event) => handleChangeFilter("discountFilter", event.target.value)}>
                  <option value="">Todos</option>
                  <option value="Con descuento">Con descuento</option>
                  <option value="Sin descuento">Sin descuento</option>
                </SharedSelect>
              </Field>
              <Field label="Busqueda por nombre o codigo">
                <SharedInput
                  value={filters.search}
                  onChange={(event) => handleChangeFilter("search", event.target.value)}
                  placeholder="Ej. cuaderno o LAP-CUA-100"
                />
              </Field>
            </FiltersToolbar>
          </div>
        </CommercialPanel>

        <CommercialPanel title="Grafica principal" subtitle="Comparativo local entre historico y venta estimada para el periodo seleccionado.">
          <MultiSeriesDemandChart data={chartData} periodLabel={mapPeriodLabel(filters.period)} />
        </CommercialPanel>

        <CommercialPanel title="Tabla de predicciones" subtitle="Incluye datos demostrativos y acciones de prueba sin backend.">
          {status === "loading" ? (
            <div className="px-6 py-16 text-center text-sm text-[#6B7280]">Cargando prediccion simulada...</div>
          ) : status === "error" ? (
            <CommercialEmptyState
              icon={CircleAlert}
              title="Error simulado"
              description={message || "No se pudo cargar la vista. Puedes reintentar con datos locales."}
            />
          ) : meta.total === 0 ? (
            <CommercialEmptyState
              icon={LineChart}
              title="Sin resultados"
              description="Aun no hay registros simulados disponibles para este modulo."
            />
          ) : predictions.length === 0 ? (
            <CommercialEmptyState
              icon={SearchX}
              title="Filtros sin coincidencias"
              description="Ajusta los filtros para volver a encontrar productos dentro de la muestra local."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[#E5E7EB] text-sm">
                <thead className="bg-[#F8FAFC] text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">
                  <tr>
                    <th className="px-4 py-3">Producto</th>
                    <th className="px-4 py-3">Codigo</th>
                    <th className="px-4 py-3">Categoria</th>
                    <th className="px-4 py-3">Existencia actual</th>
                    <th className="px-4 py-3">Promedio de ventas</th>
                    <th className="px-4 py-3">Venta estimada</th>
                    <th className="px-4 py-3">Inventario restante estimado</th>
                    <th className="px-4 py-3">Reabastecimiento recomendado</th>
                    <th className="px-4 py-3">Nivel</th>
                    <th className="px-4 py-3">Tendencia</th>
                    <th className="px-4 py-3">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {predictions.map((item) => (
                    <tr key={item.id} className="align-top">
                      <td className="px-4 py-4">
                        <div className="font-semibold text-[#1F2933]">{item.product?.name}</div>
                        <div className="mt-1 text-xs text-[#6B7280]">{item.isDemo ? "Datos demostrativos" : "Simulado"}</div>
                      </td>
                      <td className="px-4 py-4 text-[#4B5563]">{item.product?.code}</td>
                      <td className="px-4 py-4 text-[#4B5563]">{item.product?.category}</td>
                      <td className="px-4 py-4 text-[#1F2933]">{item.currentStock}</td>
                      <td className="px-4 py-4 text-[#4B5563]">{item.averageWeeklySales} pzs/sem</td>
                      <td className="px-4 py-4 text-[#1F2933]">
                        {filters.period === "Proximo mes" ? item.estimatedNextMonthSales : item.estimatedNextWeekSales}
                      </td>
                      <td className="px-4 py-4 text-[#4B5563]">{item.inventoryRemainingEstimate}</td>
                      <td className="px-4 py-4 font-semibold text-[#1F2933]">{item.recommendedRestock}</td>
                      <td className="px-4 py-4"><DemandLevelBadge level={item.demandLevel} /></td>
                      <td className="px-4 py-4"><TrendBadge trend={item.trend} /></td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-2">
                          <button type="button" onClick={() => handleOpenDetail(item.productId)} className="inline-flex items-center gap-2 text-[#1D4ED8]">
                            <Eye size={14} />
                            Ver detalles
                          </button>
                          <button type="button" onClick={() => handleOpenDetail(item.productId)} className="inline-flex items-center gap-2 text-[#8A5C00]">
                            <History size={14} />
                            Ver historial
                          </button>
                          <button type="button" onClick={() => handleSimulateChange(item.productId)} className="inline-flex items-center gap-2 text-[#475467]">
                            <RefreshCcw size={14} />
                            Simular cambio
                          </button>
                          <button type="button" onClick={() => handleRestock(item.productId)} className="inline-flex items-center gap-2 text-[#15803D]">
                            <PackagePlus size={14} />
                            Marcar para reabastecimiento
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CommercialPanel>
      </div>

      <DemandDetailSheet
        open={Boolean(selectedPrediction)}
        prediction={selectedPrediction}
        historyData={selectedHistory}
        onClose={() => {
          setSelectedPrediction(null);
          setSelectedHistory(null);
        }}
      />

      <ConfirmActionModal
        open={Boolean(confirmAction)}
        title={confirmAction?.title}
        subtitle={confirmAction?.subtitle}
        confirmLabel={confirmAction?.confirmLabel}
        onClose={() => setConfirmAction(null)}
        onConfirm={confirmAction?.execute}
      />
    </RoleLayout>
  );
}

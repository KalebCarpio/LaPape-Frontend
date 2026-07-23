"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCheck,
  CircleAlert,
  Clock3,
  Eye,
  FilePlus2,
  PauseCircle,
  SearchX,
  ShieldAlert,
  Sparkles,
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
  AlertStatusBadge,
  ConfirmActionModal,
  Field,
  FiltersToolbar,
  InventoryAlertChart,
  RiskLevelBadge,
  SharedInput,
  SharedSelect,
  formatCurrency,
} from "@/components/business-intelligence/BusinessIntelligenceUI";
import {
  createMockRestockRequest,
  getInventoryAlertById,
  getInventoryAlerts,
  markAllAlertsAsReviewed,
  postponeInventoryAlert,
  updateAlertPriority,
  updateAlertStatus,
} from "@/lib/inventory-alerts.service";

const RISK_LEVELS = ["Bajo", "Medio", "Alto"];
const ALERT_STATUS_OPTIONS = ["Pendiente", "Revisada", "En seguimiento", "Solicitud creada", "Pospuesta"];
const PRIORITY_OPTIONS = ["Baja", "Media", "Alta", "Urgente"];

function AlertDetailSheet({ open, alert, onClose }) {
  if (!open || !alert) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#111827]/45 px-4 py-6 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-[32px] border border-white/60 bg-[#FFFCF4] shadow-[0_30px_80px_rgba(15,23,42,0.28)]">
        <div className="flex items-start justify-between gap-4 border-b border-[#F6E7B8] px-6 py-5 sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C47A00]">Alertas inteligentes de inventario</p>
            <h2 className="mt-2 text-2xl font-bold text-[#1F2933]">{alert.product?.name}</h2>
            <p className="mt-1 text-sm text-[#6B7280]">Codigo {alert.product?.code} · Datos demostrativos</p>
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
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-[#E5E7EB] bg-white px-4 py-4">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8]">Existencia actual</div>
              <div className="mt-2 text-xl font-bold text-[#1F2933]">{alert.currentStock} pzs</div>
            </div>
            <div className="rounded-2xl border border-[#E5E7EB] bg-white px-4 py-4">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8]">Ventas diarias promedio</div>
              <div className="mt-2 text-xl font-bold text-[#1F2933]">{alert.averageDailySales} pzs</div>
            </div>
            <div className="rounded-2xl border border-[#E5E7EB] bg-white px-4 py-4">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8]">Ultima semana</div>
              <div className="mt-2 text-xl font-bold text-[#1F2933]">{alert.lastWeekSales} pzs</div>
            </div>
            <div className="rounded-2xl border border-[#E5E7EB] bg-white px-4 py-4">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8]">Ultimo mes</div>
              <div className="mt-2 text-xl font-bold text-[#1F2933]">{alert.lastMonthSales} pzs</div>
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-[1fr,1fr]">
            <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5">
              <h3 className="text-lg font-bold text-[#1F2933]">Informacion del producto</h3>
              <div className="mt-4 grid gap-3 text-sm text-[#4B5563] md:grid-cols-2">
                <div><span className="font-semibold text-[#1F2933]">Categoria:</span> {alert.product?.category}</div>
                <div><span className="font-semibold text-[#1F2933]">Marca:</span> {alert.product?.brand}</div>
                <div><span className="font-semibold text-[#1F2933]">Precio:</span> {formatCurrency(alert.product?.price)}</div>
                <div><span className="font-semibold text-[#1F2933]">Pedidos pendientes:</span> {alert.pendingOrders}</div>
                <div><span className="font-semibold text-[#1F2933]">Descuento actual:</span> {alert.discountActive ? "Si" : "No"}</div>
                <div><span className="font-semibold text-[#1F2933]">Temporada:</span> {alert.season}</div>
                <div><span className="font-semibold text-[#1F2933]">Tiempo estimado de reabastecimiento:</span> {alert.leadTimeDays} dias</div>
                <div><span className="font-semibold text-[#1F2933]">Dias antes de agotarse:</span> {alert.daysUntilDepletion}</div>
              </div>
            </div>
            <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5">
              <h3 className="text-lg font-bold text-[#1F2933]">Estado de la alerta</h3>
              <div className="mt-4 flex flex-wrap gap-3">
                <RiskLevelBadge level={alert.riskLevel} label={alert.riskLabel} />
                <AlertStatusBadge status={alert.alertStatus} />
                <span className="inline-flex rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                  Prioridad: {alert.priority}
                </span>
              </div>
              <p className="mt-4 text-sm leading-6 text-[#4B5563]">{alert.recommendation}</p>
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-[1.1fr,0.9fr]">
            <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5">
              <h3 className="text-lg font-bold text-[#1F2933]">Historial simulado de agotamientos</h3>
              <div className="mt-4">
                <InventoryAlertChart history={alert.stockoutHistory} />
              </div>
            </div>
            <div className="space-y-4">
              <div className="rounded-3xl border border-[#FFE9A8] bg-[#FFFDF4] p-5">
                <h3 className="text-lg font-bold text-[#1F2933]">Motivos del nivel de riesgo</h3>
                <ul className="mt-3 space-y-2 text-sm text-[#4B5563]">
                  {alert.reasons.map((reason) => (
                    <li key={reason} className="flex items-start gap-2">
                      <span className="mt-1 h-2 w-2 rounded-full bg-[#C47A00]" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl border border-[#CDEBD9] bg-[#F0FDF4] p-5 text-sm text-[#166534]">
                Recomendacion administrativa: {alert.recommendation}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function InventoryAlertsModule() {
  const [filters, setFilters] = useState({
    search: "",
    category: "",
    riskLevel: "",
    alertStatus: "",
    promotionFilter: "",
    season: "",
    maxDays: "",
  });
  const [alerts, setAlerts] = useState([]);
  const [meta, setMeta] = useState({ categories: [], seasons: [], total: 0 });
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  const loadAlerts = async (nextFilters = filters, nextStatus = "loaded") => {
    try {
      setStatus("loading");
      const response = await getInventoryAlerts(nextFilters);
      setAlerts(response.items);
      setMeta(response.meta);
      setStatus(response.meta.total === 0 ? "empty" : response.items.length === 0 ? "no-match" : nextStatus);
    } catch (error) {
      setStatus("error");
      setMessage(error.message || "No se pudieron cargar las alertas simuladas.");
    }
  };

  useEffect(() => {
    loadAlerts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const summaryItems = useMemo(() => {
    const high = alerts.filter((item) => item.riskLevel === "Alto").length;
    const medium = alerts.filter((item) => item.riskLevel === "Medio").length;
    const low = alerts.filter((item) => item.riskLevel === "Bajo").length;
    const pending = alerts.filter((item) => item.alertStatus === "Pendiente").length;

    return [
      {
        key: "high",
        label: "Productos con riesgo alto",
        value: `${high}`,
        description: "Productos con reabastecimiento urgente.",
        icon: ShieldAlert,
        bgClassName: "bg-[#FFF1F2]",
        iconClassName: "text-[#BE123C]",
      },
      {
        key: "medium",
        label: "Productos con riesgo medio",
        value: `${medium}`,
        description: "Productos que conviene revisar proximamente.",
        icon: Clock3,
        bgClassName: "bg-[#FFF8DB]",
        iconClassName: "text-[#8A5C00]",
      },
      {
        key: "low",
        label: "Productos con riesgo bajo",
        value: `${low}`,
        description: "Inventario estable para el corto plazo.",
        icon: Sparkles,
        bgClassName: "bg-[#E8F7EE]",
        iconClassName: "text-[#15803D]",
      },
      {
        key: "pending",
        label: "Alertas pendientes de revision",
        value: `${pending}`,
        description: "Alertas todavia sin seguimiento administrativo.",
        icon: AlertTriangle,
        bgClassName: "bg-[#EEF5FF]",
        iconClassName: "text-[#1D4ED8]",
      },
    ];
  }, [alerts]);

  const handleFilterChange = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const openAlertDetail = async (id) => {
    const detail = await getInventoryAlertById(id);
    setSelectedAlert(detail);
  };

  const withConfirm = (config) => {
    setConfirmAction({
      ...config,
      execute: async () => {
        await config.execute();
        await loadAlerts(filters, "updated");
        setConfirmAction(null);
      },
    });
  };

  return (
    <RoleLayout
      title="Alertas inteligentes de inventario"
      subtitle="Identifica productos con riesgo de agotarse para tomar decisiones de reabastecimiento a tiempo."
      requiredRoles={["DUENO", "ADMIN"]}
      maxWidthClassName="max-w-[1600px]"
    >
      <div className="space-y-6">
        <CommercialHero
          eyebrow="Inteligencia de negocio"
          title="Alertas inteligentes de inventario"
          description="Identifica productos con riesgo de agotarse para tomar decisiones de reabastecimiento a tiempo."
          actions={
            <>
              <SecondaryButton type="button" onClick={() => loadAlerts(filters, "updated")}>
                <CheckCheck size={16} />
                Revisar alertas
              </SecondaryButton>
              <PrimaryButton
                type="button"
                onClick={() =>
                  withConfirm({
                    title: "Marcar alertas como revisadas",
                    subtitle: "Se actualizaran las alertas localmente para esta demostracion.",
                    confirmLabel: "Marcar revisadas",
                    execute: async () => {
                      await markAllAlertsAsReviewed();
                      setMessage("Accion realizada correctamente. Las alertas se marcaron como revisadas.");
                    },
                  })
                }
              >
                <CheckCheck size={16} />
                Marcar alertas como revisadas
              </PrimaryButton>
            </>
          }
        />

        <CommercialSummaryGrid items={summaryItems} />

        {message ? (
          <div className="rounded-3xl border border-[#CDEBD9] bg-[#F0FDF4] px-5 py-4 text-sm text-[#166534]">{message}</div>
        ) : null}

        <CommercialPanel title="Filtros" subtitle="La tabla se actualiza usando servicios frontend simulados.">
          <div className="px-6 py-6">
            <FiltersToolbar
              actions={
                <>
                  <SecondaryButton type="button" onClick={() => loadAlerts(filters, "loaded")}>
                    Aplicar filtros
                  </SecondaryButton>
                  <button
                    type="button"
                    onClick={() => {
                      setStatus("error");
                      setMessage("Error simulado para probar el manejo visual del modulo.");
                    }}
                    className="inline-flex h-12 items-center justify-center rounded-[30px] border border-[#FECACA] bg-[#FFF1F2] px-5 text-sm font-semibold text-[#BE123C]"
                  >
                    Simular error
                  </button>
                </>
              }
            >
              <Field label="Busqueda por producto o codigo">
                <SharedInput value={filters.search} onChange={(event) => handleFilterChange("search", event.target.value)} placeholder="Ej. cuaderno o LAP-CUA-100" />
              </Field>
              <Field label="Categoria">
                <SharedSelect value={filters.category} onChange={(event) => handleFilterChange("category", event.target.value)}>
                  <option value="">Todas</option>
                  {meta.categories.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </SharedSelect>
              </Field>
              <Field label="Nivel de riesgo">
                <SharedSelect value={filters.riskLevel} onChange={(event) => handleFilterChange("riskLevel", event.target.value)}>
                  <option value="">Todos</option>
                  {RISK_LEVELS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </SharedSelect>
              </Field>
              <Field label="Estado de la alerta">
                <SharedSelect value={filters.alertStatus} onChange={(event) => handleFilterChange("alertStatus", event.target.value)}>
                  <option value="">Todos</option>
                  {ALERT_STATUS_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </SharedSelect>
              </Field>
              <Field label="Producto en promocion">
                <SharedSelect value={filters.promotionFilter} onChange={(event) => handleFilterChange("promotionFilter", event.target.value)}>
                  <option value="">Todos</option>
                  <option value="En promocion">En promocion</option>
                  <option value="Sin promocion">Sin promocion</option>
                </SharedSelect>
              </Field>
              <Field label="Temporada">
                <SharedSelect value={filters.season} onChange={(event) => handleFilterChange("season", event.target.value)}>
                  <option value="">Todas</option>
                  {meta.seasons.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </SharedSelect>
              </Field>
              <Field label="Dias estimados antes de agotarse">
                <SharedInput type="number" value={filters.maxDays} onChange={(event) => handleFilterChange("maxDays", event.target.value)} placeholder="Ej. 5" />
              </Field>
            </FiltersToolbar>
          </div>
        </CommercialPanel>

        <CommercialPanel title="Tabla de alertas" subtitle="Todas las acciones modifican exclusivamente el estado local.">
          {status === "loading" ? (
            <div className="px-6 py-16 text-center text-sm text-[#6B7280]">Cargando alertas simuladas...</div>
          ) : status === "error" ? (
            <CommercialEmptyState
              icon={CircleAlert}
              title="Error simulado"
              description={message || "Se produjo un error de prueba en las alertas locales."}
            />
          ) : meta.total === 0 ? (
            <CommercialEmptyState
              icon={ShieldAlert}
              title="Sin alertas"
              description="No hay alertas simuladas disponibles en este momento."
            />
          ) : alerts.length === 0 ? (
            <CommercialEmptyState
              icon={SearchX}
              title="Filtros sin coincidencias"
              description="Prueba otros criterios para volver a visualizar las alertas disponibles."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[#E5E7EB] text-sm">
                <thead className="bg-[#F8FAFC] text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">
                  <tr>
                    <th className="px-4 py-3">Producto</th>
                    <th className="px-4 py-3">Codigo</th>
                    <th className="px-4 py-3">Existencia actual</th>
                    <th className="px-4 py-3">Promedio de ventas diarias</th>
                    <th className="px-4 py-3">Ventas ultima semana</th>
                    <th className="px-4 py-3">Nivel de riesgo</th>
                    <th className="px-4 py-3">Dias antes de agotarse</th>
                    <th className="px-4 py-3">Recomendacion</th>
                    <th className="px-4 py-3">Estado</th>
                    <th className="px-4 py-3">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {alerts.map((item) => (
                    <tr key={item.id} className="align-top">
                      <td className="px-4 py-4">
                        <div className="font-semibold text-[#1F2933]">{item.product?.name}</div>
                        <div className="mt-1 text-xs text-[#6B7280]">{item.discountActive ? "En promocion" : "Sin promocion"}</div>
                      </td>
                      <td className="px-4 py-4 text-[#4B5563]">{item.product?.code}</td>
                      <td className="px-4 py-4 font-semibold text-[#1F2933]">{item.currentStock}</td>
                      <td className="px-4 py-4 text-[#4B5563]">{item.averageDailySales}</td>
                      <td className="px-4 py-4 text-[#4B5563]">{item.lastWeekSales}</td>
                      <td className="px-4 py-4"><RiskLevelBadge level={item.riskLevel} label={item.riskLabel} /></td>
                      <td className="px-4 py-4 text-[#1F2933]">{item.daysUntilDepletion} dias</td>
                      <td className="px-4 py-4 text-[#4B5563]">{item.recommendation}</td>
                      <td className="px-4 py-4"><AlertStatusBadge status={item.alertStatus} /></td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col gap-2">
                          <button type="button" onClick={() => openAlertDetail(item.id)} className="inline-flex items-center gap-2 text-[#1D4ED8]">
                            <Eye size={14} />
                            Ver detalle
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              withConfirm({
                                title: "Marcar como revisada",
                                subtitle: "La alerta cambiara a estado revisada solo en memoria local.",
                                confirmLabel: "Marcar revisada",
                                execute: async () => {
                                  await updateAlertStatus(item.id, "Revisada");
                                  setMessage("Accion realizada correctamente. La alerta fue revisada.");
                                },
                              })
                            }
                            className="inline-flex items-center gap-2 text-[#15803D]"
                          >
                            <CheckCheck size={14} />
                            Marcar como revisada
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              withConfirm({
                                title: "Crear solicitud de reabastecimiento",
                                subtitle: "No se generara una orden real, solo un cambio local de estado.",
                                confirmLabel: "Crear solicitud",
                                execute: async () => {
                                  await createMockRestockRequest(item.id);
                                  setMessage("Accion realizada correctamente. Se creo una solicitud simulada.");
                                },
                              })
                            }
                            className="inline-flex items-center gap-2 text-[#6D28D9]"
                          >
                            <FilePlus2 size={14} />
                            Crear solicitud de reabastecimiento
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              withConfirm({
                                title: "Posponer alerta",
                                subtitle: "La fecha estimada se movera localmente para esta demostracion.",
                                confirmLabel: "Posponer",
                                execute: async () => {
                                  await postponeInventoryAlert(item.id);
                                  setMessage("Accion realizada correctamente. La alerta fue pospuesta.");
                                },
                              })
                            }
                            className="inline-flex items-center gap-2 text-[#475467]"
                          >
                            <PauseCircle size={14} />
                            Posponer alerta
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              withConfirm({
                                title: "Cambiar prioridad",
                                subtitle: "Se rotara la prioridad localmente para validar el flujo administrativo.",
                                confirmLabel: "Cambiar prioridad",
                                execute: async () => {
                                  const currentIndex = PRIORITY_OPTIONS.indexOf(item.priority);
                                  const nextPriority = PRIORITY_OPTIONS[(currentIndex + 1) % PRIORITY_OPTIONS.length];
                                  await updateAlertPriority(item.id, nextPriority);
                                  setMessage(`Accion realizada correctamente. Prioridad actual: ${nextPriority}.`);
                                },
                              })
                            }
                            className="inline-flex items-center gap-2 text-[#8A5C00]"
                          >
                            <AlertTriangle size={14} />
                            Cambiar prioridad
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

      <AlertDetailSheet open={Boolean(selectedAlert)} alert={selectedAlert} onClose={() => setSelectedAlert(null)} />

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

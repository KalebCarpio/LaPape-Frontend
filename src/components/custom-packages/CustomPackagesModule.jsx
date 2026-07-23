"use client";

import { useMemo, useState } from "react";
import {
  BadgePlus,
  Boxes,
  CheckCircle2,
  ClipboardList,
  PackageSearch,
  ShoppingBag,
  Sparkles,
  Tags,
  Users,
} from "lucide-react";
import RoleLayout from "@/components/RoleLayout";
import { PrimaryButton, SecondaryButton } from "@/components/Buttons";
import {
  CommercialEmptyState,
  CommercialHero,
  CommercialModalShell,
  CommercialPanel,
  CommercialSummaryGrid,
} from "@/components/commercial/CommercialUI";
import {
  buildMockRecommendation,
  mockBasePackages,
  recommendationCatalog,
} from "@/lib/custom-packages.mock";

const CLIENT_TYPES = [
  "Estudiante",
  "Profesor",
  "Oficina",
  "Artista",
  "Emprendedor",
  "Padre o madre de familia",
  "Negocio",
  "Cliente general",
];

const EDUCATION_LEVELS = [
  "Preescolar",
  "Primaria",
  "Secundaria",
  "Bachillerato",
  "Universidad",
  "Posgrado",
  "No aplica",
];

const MAIN_NEEDS = [
  "Regreso a clases",
  "Material escolar",
  "Trabajo de oficina",
  "Dibujo y arte",
  "Organizacion",
  "Manualidades",
  "Emprendimiento",
  "Regalo",
  "Impresion",
  "Uso general",
];

const USAGE_FREQUENCIES = ["Diario", "Semanal", "Ocasional"];
const QUALITY_OPTIONS = ["Economica", "Estandar", "Premium", "Sin preferencia"];

const INITIAL_FORM = {
  clientType: "Estudiante",
  educationLevel: "Universidad",
  mainNeed: "Regreso a clases",
  categories: ["Cuadernos", "Escritura"],
  peopleCount: "1",
  preferredBrands: "Scribe, BIC",
  ownedProducts: "Calculadora, lapicero azul",
  usageFrequency: "Diario",
  qualityPreference: "Estandar",
  comments: "",
};

const INITIAL_PACKAGE = {
  name: "",
  clientType: "Estudiante",
  mainNeed: "Material escolar",
  educationLevel: "Secundaria",
  categories: ["Cuadernos"],
  qualityPreference: "Estandar",
  description: "",
};

function formatCurrency(value) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(Number(value || 0));
}

function SelectField({ label, value, options, onChange }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm font-medium text-[#333]">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3 text-sm text-[#1C1C1C] outline-none transition focus:border-[#4A90E2]"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function TextField({ label, value, onChange, placeholder = "", type = "text" }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm font-medium text-[#333]">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3 text-sm text-[#1C1C1C] outline-none transition focus:border-[#4A90E2]"
      />
    </label>
  );
}

function TextareaField({ label, value, onChange, placeholder = "" }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm font-medium text-[#333]">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={4}
        className="rounded-2xl border-2 border-[#E0E0E0] bg-white px-4 py-3 text-sm text-[#1C1C1C] outline-none transition focus:border-[#4A90E2]"
      />
    </label>
  );
}

function CategorySelector({ selected, onToggle }) {
  return (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-medium text-[#333]">Categorias de interes</span>
      <div className="flex flex-wrap gap-2">
        {recommendationCatalog.categories.map((category) => {
          const active = selected.includes(category);
          return (
            <button
              key={category}
              type="button"
              onClick={() => onToggle(category)}
              className={[
                "rounded-full border px-4 py-2 text-sm font-semibold transition",
                active
                  ? "border-[#FFCE00] bg-[#FFF1B8] text-[#1F2933]"
                  : "border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#F5C542] hover:text-[#1F2933]",
              ].join(" ")}
            >
              {category}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PackageCard({ item }) {
  return (
    <article className="rounded-3xl border border-[#E5E7EB] bg-[#FCFCFD] p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C47A00]">
            {item.clientType}
          </p>
          <h4 className="mt-2 text-lg font-bold text-[#1F2933]">{item.name}</h4>
          <p className="mt-2 text-sm leading-6 text-[#4B5563]">{item.description}</p>
        </div>
        <span className="rounded-full bg-[#EEF5FF] px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
          {item.productsCount} productos
        </span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {item.categories.map((category) => (
          <span key={category} className="rounded-full bg-[#FFF8DB] px-3 py-1 text-xs font-medium text-[#8A5C00]">
            {category}
          </span>
        ))}
      </div>
      <div className="mt-4 grid gap-3 text-sm text-[#4B5563] md:grid-cols-3">
        <div>
          <div className="font-semibold text-[#1F2933]">Necesidad</div>
          <div>{item.mainNeed}</div>
        </div>
        <div>
          <div className="font-semibold text-[#1F2933]">Nivel educativo</div>
          <div>{item.educationLevel}</div>
        </div>
        <div>
          <div className="font-semibold text-[#1F2933]">Calidad</div>
          <div>{item.qualityPreference}</div>
        </div>
      </div>
    </article>
  );
}

export default function CustomPackagesModule() {
  const [basePackages, setBasePackages] = useState(mockBasePackages);
  const [form, setForm] = useState(INITIAL_FORM);
  const [packageDraft, setPackageDraft] = useState(INITIAL_PACKAGE);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const summaryItems = useMemo(() => {
    const allRecommendations = history.length > 0 ? history : result ? [result] : [];
    const servedClientTypes = new Set(basePackages.map((item) => item.clientType));
    const mostRecommendedProduct = allRecommendations
      .flatMap((item) => item.items)
      .reduce((acc, item) => {
        acc[item.name] = (acc[item.name] || 0) + item.quantity;
        return acc;
      }, {});

    const topProductName =
      Object.entries(mostRecommendedProduct).sort((a, b) => b[1] - a[1])[0]?.[0] || "Pendiente";

    return [
      {
        key: "packages",
        label: "Paquetes configurados",
        value: `${basePackages.length}`,
        description: "Plantillas listas para personalizar recomendaciones.",
        icon: Boxes,
        bgClassName: "bg-[#FFF1B8]",
        iconClassName: "text-[#8A5C00]",
      },
      {
        key: "recommendations",
        label: "Recomendaciones simuladas",
        value: `${allRecommendations.length}`,
        description: "Pruebas locales generadas sin backend.",
        icon: Sparkles,
        bgClassName: "bg-[#E8F7EE]",
        iconClassName: "text-[#15803D]",
      },
      {
        key: "profiles",
        label: "Tipos de clientes atendidos",
        value: `${servedClientTypes.size}`,
        description: "Perfiles cubiertos por los paquetes base actuales.",
        icon: Users,
        bgClassName: "bg-[#EEF5FF]",
        iconClassName: "text-[#1D4ED8]",
      },
      {
        key: "products",
        label: "Productos mas recomendados",
        value: topProductName,
        description: "Referencia simulada según el historial de pruebas.",
        icon: ShoppingBag,
        bgClassName: "bg-[#FFF1F2]",
        iconClassName: "text-[#BE123C]",
      },
    ];
  }, [basePackages, history, result]);

  const handleFormChange = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleDraftChange = (key, value) => {
    setPackageDraft((current) => ({ ...current, [key]: value }));
  };

  const toggleCategory = (category) => {
    setForm((current) => ({
      ...current,
      categories: current.categories.includes(category)
        ? current.categories.filter((item) => item !== category)
        : [...current.categories, category],
    }));
  };

  const toggleDraftCategory = (category) => {
    setPackageDraft((current) => ({
      ...current,
      categories: current.categories.includes(category)
        ? current.categories.filter((item) => item !== category)
        : [...current.categories, category],
    }));
  };

  const handleRecommendation = () => {
    const recommendation = buildMockRecommendation(form);
    setResult(recommendation);
    setHistory((current) => [recommendation, ...current].slice(0, 6));
  };

  const handleCreateBasePackage = () => {
    const newPackage = {
      id: `base-${Date.now()}`,
      ...packageDraft,
      name: packageDraft.name.trim() || `Base ${packageDraft.mainNeed}`,
      description:
        packageDraft.description.trim() ||
        "Paquete base creado localmente para futuras reglas de recomendación.",
      productsCount: Math.max(3, packageDraft.categories.length + 2),
    };

    setBasePackages((current) => [newPackage, ...current]);
    setPackageDraft(INITIAL_PACKAGE);
    setIsCreateOpen(false);
  };

  return (
    <RoleLayout
      title="Paquetes personalizados"
      subtitle="Configura y prueba recomendaciones de productos para diferentes tipos de clientes y necesidades."
      requiredRoles={["DUENO", "ADMIN"]}
      maxWidthClassName="max-w-[1600px]"
    >
      <div className="space-y-6">
        <CommercialHero
          eyebrow="Gestion comercial"
          title="Paquetes personalizados"
          description="Configura y prueba recomendaciones de productos para diferentes tipos de clientes y necesidades."
          actions={
            <PrimaryButton type="button" onClick={() => setIsCreateOpen(true)}>
              <BadgePlus size={18} />
              Crear paquete base
            </PrimaryButton>
          }
        />

        <CommercialSummaryGrid items={summaryItems} />

        <CommercialPanel
          title="Paquetes base configurados"
          subtitle="Mocks locales listos para evolucionar a reglas conectadas con API o motor real."
          actions={
            <div className="rounded-full bg-[#FFF8DB] px-4 py-2 text-sm font-semibold text-[#8A5C00]">
              {basePackages.length} configurados
            </div>
          }
        >
          <div className="grid gap-4 px-6 py-6 xl:grid-cols-2">
            {basePackages.map((item) => (
              <PackageCard key={item.id} item={item} />
            ))}
          </div>
        </CommercialPanel>

        <div className="grid gap-6 xl:grid-cols-[0.95fr,1.05fr]">
          <CommercialPanel
            title="Probar recomendacion"
            subtitle="Simula una recomendación local según el perfil del cliente. No se envían datos al backend."
          >
            <div className="grid gap-5 px-6 py-6">
              <div className="grid gap-4 md:grid-cols-2">
                <SelectField
                  label="Tipo de cliente"
                  value={form.clientType}
                  options={CLIENT_TYPES}
                  onChange={(value) => handleFormChange("clientType", value)}
                />
                <SelectField
                  label="Nivel educativo"
                  value={form.educationLevel}
                  options={EDUCATION_LEVELS}
                  onChange={(value) => handleFormChange("educationLevel", value)}
                />
              </div>

              <SelectField
                label="Necesidad principal"
                value={form.mainNeed}
                options={MAIN_NEEDS}
                onChange={(value) => handleFormChange("mainNeed", value)}
              />

              <CategorySelector selected={form.categories} onToggle={toggleCategory} />

              <div className="grid gap-4 md:grid-cols-2">
                <TextField
                  label="Cantidad de personas"
                  type="number"
                  value={form.peopleCount}
                  onChange={(value) => handleFormChange("peopleCount", value)}
                  placeholder="Ej. 3"
                />
                <SelectField
                  label="Frecuencia de uso"
                  value={form.usageFrequency}
                  options={USAGE_FREQUENCIES}
                  onChange={(value) => handleFormChange("usageFrequency", value)}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <TextField
                  label="Marcas preferidas"
                  value={form.preferredBrands}
                  onChange={(value) => handleFormChange("preferredBrands", value)}
                  placeholder="Ej. Scribe, BIC, Maped"
                />
                <SelectField
                  label="Preferencia de calidad"
                  value={form.qualityPreference}
                  options={QUALITY_OPTIONS}
                  onChange={(value) => handleFormChange("qualityPreference", value)}
                />
              </div>

              <TextField
                label="Productos que el cliente ya tiene"
                value={form.ownedProducts}
                onChange={(value) => handleFormChange("ownedProducts", value)}
                placeholder="Ej. carpeta, calculadora, colores"
              />

              <TextareaField
                label="Comentarios o necesidades adicionales"
                value={form.comments}
                onChange={(value) => handleFormChange("comments", value)}
                placeholder="Describe restricciones, temporada u ocasión especial."
              />

              <div className="flex flex-wrap gap-3">
                <PrimaryButton type="button" onClick={handleRecommendation}>
                  <Sparkles size={18} />
                  Generar recomendacion
                </PrimaryButton>
                <SecondaryButton type="button" onClick={() => setForm(INITIAL_FORM)}>
                  Reiniciar formulario
                </SecondaryButton>
              </div>
            </div>
          </CommercialPanel>

          <CommercialPanel
            title="Resultado de la recomendacion"
            subtitle="La sugerencia se calcula con reglas locales y precios informativos."
          >
            {result ? (
              <div className="px-6 py-6">
                <div className="rounded-[28px] border border-[#FFE9A8] bg-[linear-gradient(145deg,#FFF8DB,#FFFFFF)] p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C47A00]">
                        {result.clientType} · {result.mainNeed}
                      </p>
                      <h4 className="mt-2 text-2xl font-bold text-[#1F2933]">{result.packageName}</h4>
                      <p className="mt-3 max-w-3xl text-sm leading-6 text-[#4B5563]">{result.description}</p>
                    </div>
                    <div className="rounded-3xl bg-white/90 px-4 py-3 shadow-[0_14px_28px_rgba(15,23,42,0.08)]">
                      <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9CA3AF]">
                        Precio total informativo
                      </div>
                      <div className="mt-2 text-3xl font-extrabold text-[#1F2933]">
                        {formatCurrency(result.totalPrice)}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 md:grid-cols-3">
                    <div className="rounded-2xl bg-white px-4 py-3">
                      <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9CA3AF]">
                        Nivel educativo
                      </div>
                      <div className="mt-2 font-semibold text-[#1F2933]">{result.educationalLevel}</div>
                    </div>
                    <div className="rounded-2xl bg-white px-4 py-3">
                      <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9CA3AF]">
                        Preferencia de calidad
                      </div>
                      <div className="mt-2 font-semibold text-[#1F2933]">{result.qualityPreference}</div>
                    </div>
                    <div className="rounded-2xl bg-white px-4 py-3">
                      <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9CA3AF]">
                        Productos recomendados
                      </div>
                      <div className="mt-2 font-semibold text-[#1F2933]">{result.items.length}</div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 overflow-hidden rounded-3xl border border-[#E5E7EB]">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-[#E5E7EB] bg-white text-sm">
                      <thead className="bg-[#F8FAFC] text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">
                        <tr>
                          <th className="px-4 py-3">Producto</th>
                          <th className="px-4 py-3">Cantidad</th>
                          <th className="px-4 py-3">Categoria</th>
                          <th className="px-4 py-3">Marca sugerida</th>
                          <th className="px-4 py-3">Coincidencia</th>
                          <th className="px-4 py-3">Precio unitario</th>
                          <th className="px-4 py-3">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F1F5F9]">
                        {result.items.map((item) => (
                          <tr key={item.id} className="align-top">
                            <td className="px-4 py-4">
                              <div className="font-semibold text-[#1F2933]">{item.name}</div>
                              <div className="mt-1 text-xs leading-5 text-[#6B7280]">{item.reason}</div>
                            </td>
                            <td className="px-4 py-4 font-semibold text-[#1F2933]">{item.quantity}</td>
                            <td className="px-4 py-4 text-[#4B5563]">{item.category}</td>
                            <td className="px-4 py-4 text-[#4B5563]">{item.brand}</td>
                            <td className="px-4 py-4">
                              <span className="rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#047857]">
                                {item.matchLevel}
                              </span>
                            </td>
                            <td className="px-4 py-4 text-[#4B5563]">{formatCurrency(item.unitPrice)}</td>
                            <td className="px-4 py-4 font-semibold text-[#1F2933]">{formatCurrency(item.totalPrice)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="mt-5 rounded-3xl border border-[#CDEBD9] bg-[#F0FDF4] px-5 py-4 text-sm text-[#166534]">
                  {result.note}
                </div>
              </div>
            ) : (
              <CommercialEmptyState
                icon={PackageSearch}
                title="Aun no hay recomendacion generada"
                description="Completa el simulador y genera una recomendación para ver productos, coincidencia y precios informativos."
              />
            )}
          </CommercialPanel>
        </div>

        <CommercialPanel
          title="Historial de simulaciones"
          subtitle="Referencia local de las últimas recomendaciones generadas en esta sesión."
        >
          {history.length > 0 ? (
            <div className="grid gap-4 px-6 py-6 lg:grid-cols-3">
              {history.map((entry) => (
                <article key={entry.id} className="rounded-3xl border border-[#E5E7EB] bg-[#FCFCFD] p-5">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#C47A00]">
                    <ClipboardList size={14} />
                    Simulacion local
                  </div>
                  <h4 className="mt-3 text-lg font-bold text-[#1F2933]">{entry.packageName}</h4>
                  <p className="mt-2 text-sm text-[#4B5563]">
                    {entry.clientType} · {entry.mainNeed}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {entry.items.slice(0, 3).map((item) => (
                      <span key={item.id} className="rounded-full bg-[#EEF5FF] px-3 py-1 text-xs font-medium text-[#1D4ED8]">
                        {item.name}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="text-[#6B7280]">{entry.items.length} productos</span>
                    <span className="font-semibold text-[#1F2933]">{formatCurrency(entry.totalPrice)}</span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <CommercialEmptyState
              icon={CheckCircle2}
              title="Sin historial por ahora"
              description="Las recomendaciones que generes aparecerán aquí para comparar distintos perfiles."
            />
          )}
        </CommercialPanel>
      </div>

      {isCreateOpen ? (
        <CommercialModalShell
          title="Crear paquete base"
          subtitle="Configuración local para demostrar el flujo administrativo sin conectar backend."
          maxWidthClassName="max-w-3xl"
          onClose={() => setIsCreateOpen(false)}
        >
          <div className="grid gap-5 px-6 py-6 sm:px-8">
            <div className="grid gap-4 md:grid-cols-2">
              <TextField
                label="Nombre del paquete"
                value={packageDraft.name}
                onChange={(value) => handleDraftChange("name", value)}
                placeholder="Ej. Kit creativo docente"
              />
              <SelectField
                label="Tipo de cliente"
                value={packageDraft.clientType}
                options={CLIENT_TYPES}
                onChange={(value) => handleDraftChange("clientType", value)}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <SelectField
                label="Necesidad principal"
                value={packageDraft.mainNeed}
                options={MAIN_NEEDS}
                onChange={(value) => handleDraftChange("mainNeed", value)}
              />
              <SelectField
                label="Nivel educativo"
                value={packageDraft.educationLevel}
                options={EDUCATION_LEVELS}
                onChange={(value) => handleDraftChange("educationLevel", value)}
              />
            </div>

            <CategorySelector selected={packageDraft.categories} onToggle={toggleDraftCategory} />

            <div className="grid gap-4 md:grid-cols-2">
              <SelectField
                label="Preferencia de calidad"
                value={packageDraft.qualityPreference}
                options={QUALITY_OPTIONS}
                onChange={(value) => handleDraftChange("qualityPreference", value)}
              />
              <div className="rounded-3xl border border-[#FFE9A8] bg-[#FFFDF4] p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#8A5C00]">
                  <Tags size={16} />
                  Vista de configuracion
                </div>
                <p className="mt-2 text-sm leading-6 text-[#4B5563]">
                  Este paquete se guardará solo en memoria local para demostrar el flujo de alta y visualización.
                </p>
              </div>
            </div>

            <TextareaField
              label="Descripcion"
              value={packageDraft.description}
              onChange={(value) => handleDraftChange("description", value)}
              placeholder="Describe para qué perfil y contexto sirve este paquete base."
            />

            <div className="flex flex-wrap justify-end gap-3">
              <SecondaryButton type="button" onClick={() => setIsCreateOpen(false)}>
                Cancelar
              </SecondaryButton>
              <PrimaryButton type="button" onClick={handleCreateBasePackage}>
                <BadgePlus size={18} />
                Crear paquete base
              </PrimaryButton>
            </div>
          </div>
        </CommercialModalShell>
      ) : null}
    </RoleLayout>
  );
}

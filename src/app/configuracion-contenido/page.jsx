"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, Image as ImageIcon, RefreshCcw, Save, Trash2, Type, UploadCloud } from "lucide-react";
import RoleLayout from "@/components/RoleLayout";
import { PrimaryButton, SecondaryButton } from "@/components/Buttons";
import {
  CommercialEmptyState,
  CommercialHero,
  CommercialPanel,
  CommercialSummaryGrid,
} from "@/components/commercial/CommercialUI";
import {
  deleteContentSettingBanner,
  getAdminContentSettings,
  updateContentSetting,
  updateContentSettings,
  uploadContentSettingBanner,
} from "@/lib/content-settings.service";

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

function fieldValue(value) {
  return String(value ?? "");
}

function ContentInput({ label, value, onChange, placeholder = "", type = "text" }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm font-medium text-[#333]">{label}</span>
      <input
        type={type}
        value={fieldValue(value)}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3 text-sm text-[#1C1C1C] outline-none transition focus:border-[#4A90E2]"
      />
    </label>
  );
}

function ContentTextarea({ label, value, onChange, placeholder = "" }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm font-medium text-[#333]">{label}</span>
      <textarea
        value={fieldValue(value)}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={4}
        className="rounded-2xl border-2 border-[#E0E0E0] bg-white px-4 py-3 text-sm text-[#1C1C1C] outline-none transition focus:border-[#4A90E2]"
      />
    </label>
  );
}

function validateImageFile(file) {
  if (!file) return "Selecciona una imagen.";
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return "Formato no permitido. Usa JPG, JPEG, PNG o WEBP.";
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return "La imagen no debe superar 5 MB.";
  }
  return "";
}

function BannerUploadArea({ section, isUploading, onUpload, onRemove }) {
  const inputId = `banner-upload-${section.sectionKey}`;
  const [dragActive, setDragActive] = useState(false);

  const handleFile = (file) => {
    const validation = validateImageFile(file);
    if (validation) {
      onUpload(null, validation);
      return;
    }
    onUpload(file);
  };

  return (
    <div className="rounded-3xl border border-[#E5E7EB] bg-[#FCFCFD] p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#1F2933]">Imagen de banner</p>
          <p className="mt-1 text-xs text-[#6B7280]">JPG, JPEG, PNG o WEBP. Máximo 5 MB.</p>
        </div>
        {section.bannerUrl ? (
          <button
            type="button"
            onClick={() => onRemove(section)}
            disabled={isUploading}
            className="inline-flex items-center gap-2 rounded-full border border-[#FECACA] bg-[#FFF1F2] px-4 py-2 text-sm font-semibold text-[#BE123C] disabled:opacity-60"
          >
            <Trash2 size={15} />
            Eliminar imagen
          </button>
        ) : null}
      </div>

      <label
        htmlFor={inputId}
        onDragOver={(event) => {
          event.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragActive(false);
          handleFile(event.dataTransfer.files?.[0]);
        }}
        className={[
          "mt-4 flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-5 py-8 text-center transition",
          dragActive ? "border-[#4A90E2] bg-[#EEF5FF]" : "border-[#FFE9A8] bg-white hover:bg-[#FFFDF4]",
        ].join(" ")}
      >
        <UploadCloud size={28} className="text-[#8A5C00]" />
        <p className="mt-3 text-sm font-semibold text-[#1F2933]">
          {isUploading ? "Subiendo imagen..." : "Arrastra una imagen o haz click para seleccionar"}
        </p>
        <p className="mt-1 text-xs text-[#6B7280]">
          La ruta se guardará automáticamente en la sección.
        </p>
        <input
          id={inputId}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={isUploading}
          onChange={(event) => {
            handleFile(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </label>
    </div>
  );
}

function ContentSectionCard({ section, savingKey, uploadingKey, onChange, onSave, onUpload, onRemoveBanner }) {
  const isSaving = savingKey === section.sectionKey;
  const isUploading = uploadingKey === section.sectionKey;

  return (
    <CommercialPanel
      title={section.label || section.sectionKey}
      subtitle={`Clave: ${section.sectionKey}`}
      actions={
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onChange(section.sectionKey, "isVisible", !section.isVisible)}
            className={[
              "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition",
              section.isVisible
                ? "border-[#CDEBD9] bg-[#ECFDF5] text-[#047857]"
                : "border-[#FECACA] bg-[#FFF1F2] text-[#BE123C]",
            ].join(" ")}
          >
            {section.isVisible ? <Eye size={16} /> : <EyeOff size={16} />}
            {section.isVisible ? "Visible" : "Oculto"}
          </button>
          <SecondaryButton type="button" onClick={() => onSave(section)} disabled={isSaving}>
            <Save size={16} />
            {isSaving ? "Guardando..." : "Guardar sección"}
          </SecondaryButton>
        </div>
      }
    >
      <div className="grid gap-5 px-6 py-5 xl:grid-cols-[1.15fr,0.85fr]">
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <ContentInput
              label="Título"
              value={section.title}
              placeholder="Título principal de la sección"
              onChange={(value) => onChange(section.sectionKey, "title", value)}
            />
            <ContentInput
              label="Subtítulo"
              value={section.subtitle}
              placeholder="Texto corto o etiqueta visual"
              onChange={(value) => onChange(section.sectionKey, "subtitle", value)}
            />
          </div>

          <ContentTextarea
            label="Descripción"
            value={section.description}
            placeholder="Descripción comercial o texto de apoyo"
            onChange={(value) => onChange(section.sectionKey, "description", value)}
          />

          <div className="grid gap-4 md:grid-cols-2">
            <ContentInput
              label="Texto del botón"
              value={section.buttonText}
              placeholder="Ej. Comprar ahora"
              onChange={(value) => onChange(section.sectionKey, "buttonText", value)}
            />
            <ContentInput
              label="Enlace del botón"
              value={section.buttonLink}
              placeholder="/catalogo o #catalog-products"
              onChange={(value) => onChange(section.sectionKey, "buttonLink", value)}
            />
          </div>

          <ContentInput
            label="Banner URL"
            value={section.bannerUrl}
            placeholder="/uploads/content/banner.webp o URL externa"
            onChange={(value) => onChange(section.sectionKey, "bannerUrl", value)}
          />

          <BannerUploadArea
            section={section}
            isUploading={isUploading}
            onUpload={(file, validationError) => onUpload(section, file, validationError)}
            onRemove={onRemoveBanner}
          />
        </div>

        <div className="rounded-3xl border border-[#E5E7EB] bg-[#FCFCFD] p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">
            <Type size={14} />
            Vista previa
          </div>
          <div className="mt-4 overflow-hidden rounded-3xl border border-[#FFE9A8] bg-[linear-gradient(145deg,#FFF8DB,#FFFFFF)]">
            {section.bannerUrl ? (
              <div
                className="h-40 bg-[#FFF1B8] bg-cover bg-center"
                style={{ backgroundImage: `url(${section.bannerUrl})` }}
                aria-label="Vista previa de banner"
              />
            ) : (
              <div className="grid h-40 place-items-center bg-[#FFF8DB] text-center text-sm text-[#8A5C00]">
                <div>
                  <ImageIcon size={24} className="mx-auto" />
                  <p className="mt-2 font-semibold">Sin banner configurado</p>
                </div>
              </div>
            )}
            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C47A00]">
                {section.subtitle || "Subtítulo"}
              </p>
              <h3 className="mt-2 text-xl font-bold text-[#1F2933]">{section.title || "Título de sección"}</h3>
              <p className="mt-2 text-sm leading-6 text-[#4B5563]">
                {section.description || "Descripción comercial para el cliente."}
              </p>
              {section.buttonText ? (
                <span className="mt-4 inline-flex rounded-full bg-[#FFCE00] px-4 py-2 text-sm font-semibold text-[#1F2933]">
                  {section.buttonText}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </CommercialPanel>
  );
}

export default function ConfiguracionContenidoPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState("");
  const [uploadingKey, setUploadingKey] = useState("");
  const [savingAll, setSavingAll] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadSettings = async () => {
    setLoading(true);
    try {
      const data = await getAdminContentSettings();
      setItems(data.items || []);
      setError("");
    } catch (loadError) {
      setError(loadError.message || "No se pudo cargar la configuración de contenido.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const summaryItems = useMemo(() => {
    const visible = items.filter((item) => item.isVisible).length;
    const withBanner = items.filter((item) => item.bannerUrl).length;

    return [
      {
        key: "sections",
        label: "Secciones",
        value: items.length,
        description: "Bloques configurables del home comercial.",
        icon: Type,
        bgClassName: "bg-[#EEF5FF]",
        iconClassName: "text-[#1D6FD1]",
      },
      {
        key: "visible",
        label: "Visibles",
        value: visible,
        description: "Se muestran actualmente al cliente.",
        icon: Eye,
        bgClassName: "bg-[#ECFDF5]",
        iconClassName: "text-[#047857]",
      },
      {
        key: "banners",
        label: "Banners",
        value: withBanner,
        description: "Bloques con banner URL configurado.",
        icon: ImageIcon,
        bgClassName: "bg-[#FFF8DB]",
        iconClassName: "text-[#8A5C00]",
      },
    ];
  }, [items]);

  const updateLocalSection = (sectionKey, field, value) => {
    setItems((current) =>
      current.map((item) => (item.sectionKey === sectionKey ? { ...item, [field]: value } : item))
    );
  };

  const handleSaveSection = async (section) => {
    setSavingKey(section.sectionKey);
    try {
      const updated = await updateContentSetting(section.sectionKey, section);
      setItems((current) => current.map((item) => (item.sectionKey === updated.sectionKey ? updated : item)));
      setNotice(`Se guardó ${section.label || section.sectionKey}.`);
      setError("");
    } catch (saveError) {
      setError(saveError.message || "No se pudo guardar la sección.");
    } finally {
      setSavingKey("");
    }
  };

  const handleSaveAll = async () => {
    setSavingAll(true);
    try {
      const response = await updateContentSettings(items);
      setItems(response.items || items);
      setNotice("Configuración de contenido guardada.");
      setError("");
    } catch (saveError) {
      setError(saveError.message || "No se pudo guardar la configuración.");
    } finally {
      setSavingAll(false);
    }
  };

  const handleUploadBanner = async (section, file, validationError = "") => {
    if (validationError) {
      setError(validationError);
      setNotice("");
      return;
    }

    if (!file) return;

    setUploadingKey(section.sectionKey);
    try {
      const response = await uploadContentSettingBanner(section.sectionKey, file);
      const updated = response.item;
      setItems((current) => current.map((item) => (item.sectionKey === updated.sectionKey ? updated : item)));
      setNotice(`Imagen actualizada para ${section.label || section.sectionKey}.`);
      setError("");
    } catch (uploadError) {
      setError(uploadError.message || "No se pudo subir la imagen.");
      setNotice("");
    } finally {
      setUploadingKey("");
    }
  };

  const handleRemoveBanner = async (section) => {
    setUploadingKey(section.sectionKey);
    try {
      const response = await deleteContentSettingBanner(section.sectionKey);
      const updated = response.item;
      setItems((current) => current.map((item) => (item.sectionKey === updated.sectionKey ? updated : item)));
      setNotice(`Imagen eliminada para ${section.label || section.sectionKey}.`);
      setError("");
    } catch (removeError) {
      setError(removeError.message || "No se pudo eliminar la imagen.");
      setNotice("");
    } finally {
      setUploadingKey("");
    }
  };

  return (
    <RoleLayout
      requiredRoles={["DUENO", "ADMIN"]}
      title="Configuración de contenido"
      subtitle="Administra textos, banners, botones y visibilidad de la portada comercial."
      maxWidthClassName="max-w-[1600px]"
    >
      <section className="space-y-6">
        <CommercialHero
          title="Configuración de contenido"
          description="Edita contenido de marketing y comunicación visual sin tocar imágenes ni datos de productos del inventario."
          actions={
            <div className="flex flex-wrap gap-3">
              <SecondaryButton type="button" onClick={loadSettings} disabled={loading}>
                <RefreshCcw size={16} />
                Recargar
              </SecondaryButton>
              <PrimaryButton type="button" onClick={handleSaveAll} disabled={savingAll || loading}>
                <Save size={16} />
                {savingAll ? "Guardando..." : "Guardar todo"}
              </PrimaryButton>
            </div>
          }
        />

        <CommercialSummaryGrid items={summaryItems} />

        <div className="rounded-3xl border border-[#FFE9A8] bg-[#FFF8DB] px-5 py-4 text-sm text-[#6B4E00]">
          Este módulo controla contenido de marketing: textos, banners, botones, enlaces y visibilidad. Las imágenes de productos se siguen administrando únicamente desde Inventario.
        </div>

        {notice ? (
          <div className="rounded-3xl border border-[#CDEBD9] bg-[#ECFDF5] px-5 py-4 text-sm text-[#047857]">
            {notice}
          </div>
        ) : null}

        {error ? (
          <div className="rounded-3xl border border-[#FECACA] bg-[#FFF1F2] px-5 py-4 text-sm text-[#BE123C]">
            {error}
          </div>
        ) : null}

        {loading ? (
          <CommercialPanel title="Cargando contenido" subtitle="Estamos preparando las secciones configurables.">
            <CommercialEmptyState
              icon={RefreshCcw}
              title="Cargando configuración"
              description="Esto tomará solo un momento."
            />
          </CommercialPanel>
        ) : (
          <div className="space-y-6">
            {items.map((section) => (
              <ContentSectionCard
                key={section.sectionKey}
                section={section}
                savingKey={savingKey}
                uploadingKey={uploadingKey}
                onChange={updateLocalSection}
                onSave={handleSaveSection}
                onUpload={handleUploadBanner}
                onRemoveBanner={handleRemoveBanner}
              />
            ))}
          </div>
        )}
      </section>
    </RoleLayout>
  );
}

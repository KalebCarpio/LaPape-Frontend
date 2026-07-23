"use client";

import { useEffect, useMemo, useState } from "react";
import { ImagePlus, Save, Trash2, UploadCloud } from "lucide-react";
import { PrimaryButton, SecondaryButton } from "@/components/Buttons";
import { CommercialModalShell } from "@/components/commercial/CommercialUI";
import Input from "@/components/Inputs";
import ProductImage from "@/components/products/ProductImage";

const initialForm = {
  name: "",
  price: "",
  wholesalePrice: "",
  wholesaleMinQuantity: "",
  stock: "",
  searchTerms: "",
  description: "",
  category: "",
  brand: "",
  branchId: "",
  imageUrl: "",
  imageFile: null,
  removeImage: false,
  isActive: true,
};

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

function buildInitialForm(product) {
  return product
    ? {
        name: product.name || "",
        price: String(product.price ?? ""),
        wholesalePrice:
          product.wholesalePrice === null || product.wholesalePrice === undefined ? "" : String(product.wholesalePrice),
        wholesaleMinQuantity:
          product.wholesaleMinQuantity === null || product.wholesaleMinQuantity === undefined
            ? ""
            : String(product.wholesaleMinQuantity),
        stock: String(product.stock ?? ""),
        searchTerms: product.searchTerms || "",
        description: product.description || "",
        category: product.category || "",
        brand: product.brand || "",
        branchId: product.branchId || "",
        imageUrl: product.imageUrl || "",
        imageFile: null,
        removeImage: false,
        isActive: Boolean(product.isActive),
      }
    : { ...initialForm };
}

function validateImageFile(file) {
  if (!file) return "";
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return "Formato no permitido. Usa JPG, JPEG, PNG o WEBP.";
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return "La imagen no debe superar 5 MB.";
  }
  return "";
}

export default function ProductFormModal({
  open,
  mode,
  product,
  categories = [],
  branches = [],
  saving,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(() => buildInitialForm(product));
  const [errors, setErrors] = useState({});

  const title = mode === "edit" ? "Editar registro de inventario" : "Nuevo registro de inventario";
  const description =
    mode === "edit"
      ? "Actualiza información comercial, stock, sucursal y clasificación del producto."
      : "Registra un producto con sucursal asignada y datos mínimos para operación.";

  const imagePreview = useMemo(() => {
    if (form.imageFile) {
      return URL.createObjectURL(form.imageFile);
    }
    if (form.removeImage) return "";
    return form.imageUrl.trim();
  }, [form.imageFile, form.imageUrl, form.removeImage]);

  useEffect(() => {
    return () => {
      if (form.imageFile && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [form.imageFile, imagePreview]);

  if (!open) return null;

  const showWholesalePreview =
    form.wholesalePrice !== "" &&
    form.wholesaleMinQuantity !== "" &&
    !Number.isNaN(Number(form.wholesalePrice)) &&
    !Number.isNaN(Number(form.wholesaleMinQuantity));

  const handleChange = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextErrors = {};

    if (!form.name.trim()) nextErrors.name = "El nombre es obligatorio.";
    if (!form.branchId) nextErrors.branchId = "La sucursal es obligatoria.";
    if (form.price === "" || Number(form.price) < 0) nextErrors.price = "Ingresa un precio válido.";
    if (form.stock === "" || Number(form.stock) < 0) nextErrors.stock = "Ingresa un stock válido.";
    if (form.wholesalePrice !== "" && Number(form.wholesalePrice) < 0) {
      nextErrors.wholesalePrice = "El precio de mayoreo no puede ser negativo.";
    }
    if (
      form.wholesaleMinQuantity !== "" &&
      (!Number.isInteger(Number(form.wholesaleMinQuantity)) || Number(form.wholesaleMinQuantity) <= 0)
    ) {
      nextErrors.wholesaleMinQuantity = "La cantidad mínima debe ser un entero mayor que 0.";
    }
    if ((form.wholesalePrice === "") !== (form.wholesaleMinQuantity === "")) {
      nextErrors.wholesalePrice = "Captura ambos campos de mayoreo o déjalos vacíos.";
      nextErrors.wholesaleMinQuantity = "Captura ambos campos de mayoreo o déjalos vacíos.";
    }
    if (
      form.wholesalePrice !== "" &&
      form.wholesaleMinQuantity !== "" &&
      form.price !== "" &&
      Number(form.wholesalePrice) >= Number(form.price)
    ) {
      nextErrors.wholesalePrice = "El precio de mayoreo debe ser menor al precio normal.";
    }
    if (form.imageFile) {
      const imageError = validateImageFile(form.imageFile);
      if (imageError) nextErrors.imageFile = imageError;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      ...product,
      name: form.name.trim(),
      price: Number(form.price),
      wholesalePrice: form.wholesalePrice === "" ? null : Number(form.wholesalePrice),
      wholesaleMinQuantity: form.wholesaleMinQuantity === "" ? null : Number(form.wholesaleMinQuantity),
      stock: Number(form.stock),
      searchTerms: form.searchTerms.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      brand: form.brand.trim(),
      branchId: form.branchId,
      imageFile: form.imageFile,
      removeImage: form.removeImage,
      isActive: Boolean(form.isActive),
    });
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0] || null;
    const validation = validateImageFile(file);

    if (validation) {
      setErrors((current) => ({ ...current, imageFile: validation }));
      event.target.value = "";
      return;
    }

    setForm((current) => ({
      ...current,
      imageFile: file,
      removeImage: false,
    }));
    setErrors((current) => ({ ...current, imageFile: "" }));
    event.target.value = "";
  };

  const handleRemoveSelectedImage = () => {
    setForm((current) => ({
      ...current,
      imageFile: null,
      imageUrl: "",
      removeImage: true,
    }));
    setErrors((current) => ({ ...current, imageFile: "" }));
  };

  return (
    <CommercialModalShell title={title} subtitle={description} maxWidthClassName="max-w-5xl" onClose={onClose}>
        <form onSubmit={handleSubmit} className="grid gap-6 px-6 py-6 sm:px-8 lg:grid-cols-[1.2fr,0.8fr]">
          <div className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Input
                  label="Nombre del producto *"
                  value={form.name}
                  onChange={(event) => handleChange("name", event.target.value)}
                  placeholder="Ej. Cuaderno profesional"
                />
                {errors.name ? <p className="mt-1 text-sm text-[#BE123C]">{errors.name}</p> : null}
              </div>
              <div>
                <Input
                  label="Palabras de búsqueda"
                  value={form.searchTerms}
                  onChange={(event) => handleChange("searchTerms", event.target.value)}
                  placeholder="Ej. cuaderno profesional escolar"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <Input
                  label="Precio *"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(event) => handleChange("price", event.target.value)}
                  placeholder="0.00"
                />
                {errors.price ? <p className="mt-1 text-sm text-[#BE123C]">{errors.price}</p> : null}
              </div>
              <div>
                <Input
                  label="Precio mayoreo"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.wholesalePrice}
                  onChange={(event) => handleChange("wholesalePrice", event.target.value)}
                  placeholder="0.00"
                />
                {errors.wholesalePrice ? <p className="mt-1 text-sm text-[#BE123C]">{errors.wholesalePrice}</p> : null}
              </div>
              <div>
                <Input
                  label="Cantidad mínima mayoreo"
                  type="number"
                  min="1"
                  step="1"
                  value={form.wholesaleMinQuantity}
                  onChange={(event) => handleChange("wholesaleMinQuantity", event.target.value)}
                  placeholder="10"
                />
                {errors.wholesaleMinQuantity ? (
                  <p className="mt-1 text-sm text-[#BE123C]">{errors.wholesaleMinQuantity}</p>
                ) : null}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Input
                  label="Stock *"
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={(event) => handleChange("stock", event.target.value)}
                  placeholder="0"
                />
                {errors.stock ? <p className="mt-1 text-sm text-[#BE123C]">{errors.stock}</p> : null}
              </div>
              <label className="flex flex-col gap-2">
                <span className="text-sm text-[#333]">Sucursal asignada *</span>
                <select
                  value={form.branchId}
                  onChange={(event) => handleChange("branchId", event.target.value)}
                  className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3 text-[#1C1C1C] outline-none transition focus:border-[#4A90E2]"
                >
                  <option value="">Selecciona una sucursal</option>
                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name}
                    </option>
                  ))}
                </select>
                {errors.branchId ? <p className="mt-1 text-sm text-[#BE123C]">{errors.branchId}</p> : null}
              </label>
            </div>

            <div className="rounded-3xl border border-[#D7E7FF] bg-[#F6FAFF] p-4">
              <p className="text-sm font-semibold text-[#1D6FD1]">Vista previa comercial</p>
              <p className="mt-2 text-sm text-[#4B5563]">
                {showWholesalePreview
                  ? `Mayoreo desde ${form.wholesaleMinQuantity} piezas a $${Number(form.wholesalePrice).toFixed(2)} por pieza.`
                  : "Configura ambos campos para activar una regla de mayoreo o déjalos vacíos para conservar solo precio normal."}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="flex flex-col gap-2">
                <span className="text-sm text-[#333]">Categoria operativa</span>
                <select
                  value={form.category}
                  onChange={(event) => handleChange("category", event.target.value)}
                  className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3 text-[#1C1C1C] outline-none transition focus:border-[#4A90E2]"
                >
                  <option value="">Sin categoria asignada</option>
                  {categories.map((category) => (
                    <option key={category.id || category.name} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
              <Input
                label="Marca (opcional)"
                value={form.brand}
                onChange={(event) => handleChange("brand", event.target.value)}
                placeholder="Ej. Scribe"
              />
            </div>

            <label className="flex flex-col gap-2">
              <span className="text-sm text-[#333]">Descripción (opcional)</span>
              <textarea
                rows={5}
                value={form.description}
                onChange={(event) => handleChange("description", event.target.value)}
                placeholder="Agrega una descripción útil para operación o catálogo."
                className="rounded-2xl border-2 border-[#E0E0E0] bg-white px-4 py-3 text-[#1C1C1C] outline-none transition focus:border-[#4A90E2]"
              />
            </label>

            <div className="rounded-3xl border border-[#FFE9A8] bg-[#FFF8DB] p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#8A5C00]">Estado del producto</p>
                  <p className="text-sm text-[#9A6700]">
                    Puedes dejarlo activo para operación o pausarlo si aún no debe mostrarse.
                  </p>
                </div>
                <label className="inline-flex items-center gap-3 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#1F2933] shadow-sm">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(event) => handleChange("isActive", event.target.checked)}
                    className="h-4 w-4 accent-[#4A90E2]"
                  />
                  {form.isActive ? "Activo" : "Inactivo"}
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-[0_18px_40px_rgba(15,23,42,0.06)]">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#EEF5FF] text-[#1D6FD1]">
                  <ImagePlus size={20} />
                </div>
                <div>
                  <p className="font-semibold text-[#1F2933]">Imagen del producto</p>
                  <p className="text-sm text-[#6B7280]">Opcional, pero útil para identificación rápida.</p>
                </div>
              </div>

              <div className="mt-4 rounded-3xl border border-dashed border-[#E5E7EB] bg-[#FFFDF5] p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[#1F2933]">Subir imagen</p>
                    <p className="text-sm text-[#6B7280]">JPG, PNG o WEBP. Máximo 5 MB.</p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D7E7FF] bg-[#EEF5FF] px-4 py-2 text-sm font-semibold text-[#1D6FD1]">
                    <UploadCloud size={16} />
                    Seleccionar imagen
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={handleImageChange}
                    />
                  </label>
                </div>
                {errors.imageFile ? <p className="mt-3 text-sm text-[#BE123C]">{errors.imageFile}</p> : null}
              </div>

              <div className="mt-4 overflow-hidden rounded-3xl border border-dashed border-[#E5E7EB] bg-[#FFFDF5]">
                <ProductImage
                  src={imagePreview}
                  alt={form.name || "Vista previa del producto"}
                  className="h-64 w-full"
                  imgClassName="h-64 w-full object-cover"
                  fallbackLabel="Sin imagen"
                  lazy={false}
                />
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <SecondaryButton type="button" onClick={handleRemoveSelectedImage}>
                  <Trash2 size={16} />
                  Quitar imagen
                </SecondaryButton>
                {product?.imageUrl && !form.imageFile && !form.removeImage ? (
                  <span className="inline-flex items-center rounded-full bg-[#ECFDF5] px-4 py-2 text-sm font-semibold text-[#047857]">
                    Conservando imagen actual
                  </span>
                ) : null}
                {form.imageFile ? (
                  <span className="inline-flex items-center rounded-full bg-[#FFF8DB] px-4 py-2 text-sm font-semibold text-[#8A5C00]">
                    Nueva imagen lista para subir
                  </span>
                ) : null}
                {form.removeImage ? (
                  <span className="inline-flex items-center rounded-full bg-[#FFF1F2] px-4 py-2 text-sm font-semibold text-[#BE123C]">
                    La imagen se quitará al guardar
                  </span>
                ) : null}
              </div>
            </div>

            <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-[0_18px_40px_rgba(15,23,42,0.06)]">
              <p className="text-sm font-semibold text-[#1F2933]">Alta rápida recomendada</p>
              <p className="mt-2 text-sm text-[#6B7280]">
                Para registrar un producto en operacion diaria solo necesitas:
              </p>
              <ul className="mt-3 space-y-2 text-sm text-[#374151]">
                <li>Nombre</li>
                <li>Sucursal</li>
                <li>Precio</li>
                <li>Stock</li>
              </ul>
              <p className="mt-3 text-sm text-[#6B7280]">
                Palabras clave, marca, categoria, descripcion e imagen pueden completarse despues sin detener la captura.
              </p>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-[#F6E7B8] pt-5 sm:col-span-2 sm:flex-row sm:justify-end">
            <SecondaryButton type="button" onClick={onClose}>
              Cancelar
            </SecondaryButton>
            <PrimaryButton type="submit" disabled={saving}>
              <Save size={16} />
              {saving ? "Guardando..." : mode === "edit" ? "Guardar cambios" : "Crear registro"}
            </PrimaryButton>
          </div>
        </form>
    </CommercialModalShell>
  );
}

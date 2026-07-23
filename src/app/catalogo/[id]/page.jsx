"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Minus, Plus, ShoppingCart } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { PrimaryButton, SecondaryButton } from "@/components/Buttons";
import ProductImage from "@/components/products/ProductImage";
import { useCart } from "@/components/CartProvider";
import StorefrontLayout, {
  StorefrontCard,
  StorefrontSection,
} from "@/components/storefront/StorefrontLayout";
import { getProduct, getProducts } from "@/lib/products.service";
import { formatCurrency, getPricingBreakdown, hasWholesalePricing } from "@/lib/pricing";
import { isUuid } from "@/lib/uuid";

function renderRelatedProduct(product) {
  return (
    <ProductCard
      key={product.id}
      id={product.id}
      title={product.name}
      price={Number(product.finalPrice ?? product.price ?? 0).toFixed(2)}
      originalPrice={product.hasOffer ? Number(product.originalPrice ?? product.price ?? 0).toFixed(2) : ""}
      finalPrice={product.hasOffer ? Number(product.finalPrice ?? product.price ?? 0).toFixed(2) : ""}
      image={product.imageUrl}
      badge={product.hasOffer ? product.offerLabel || "Oferta" : product.branchName || ""}
      subtitle={product.branchName || "Papelería escolar"}
      description={product.description || ""}
      stock={product.stock}
      category={product.category}
      wholesalePrice={product.wholesalePrice}
      wholesaleMinQuantity={product.wholesaleMinQuantity}
      compact
    />
  );
}

export default function ProductDetailPage({ params }) {
  const routeParams = useParams();
  const productId = Array.isArray(routeParams?.id)
    ? routeParams.id[0]
    : routeParams?.id || params?.id || "";
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      if (!isUuid(productId)) {
        setError("Producto no encontrado.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const item = await getProduct(productId);
        if (!active) return;
        setProduct(item);

        const items = await getProducts({ activeOnly: true });
        if (!active) return;

        const sameCategory = items.filter(
          (candidate) => candidate.id !== item.id && candidate.category === item.category
        );
        const fallbackProducts = items.filter(
          (candidate) => candidate.id !== item.id && candidate.category !== item.category
        );

        setRelatedProducts([...sameCategory, ...fallbackProducts].slice(0, 6));
        setError("");
      } catch (loadError) {
        if (!active) return;
        setError(loadError.message || "No se pudo cargar el detalle del producto.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProduct();
    return () => {
      active = false;
    };
  }, [productId]);

  useEffect(() => {
    if (!product) return;
    if (Number(product.stock) > 0) {
      setQuantity((current) => Math.min(Math.max(1, current), Number(product.stock)));
      return;
    }
    setQuantity(1);
  }, [product]);

  useEffect(() => {
    if (!added) return undefined;
    const timeoutId = window.setTimeout(() => setAdded(false), 1600);
    return () => window.clearTimeout(timeoutId);
  }, [added]);

  const pricing = useMemo(() => getPricingBreakdown(product || {}, quantity), [product, quantity]);
  const canIncrease = Number(product?.stock) ? quantity < Number(product.stock) : true;
  const wholesaleAvailable = hasWholesalePricing(product || {});

  if (loading) {
    return (
      <StorefrontLayout
        breadcrumbItems={[
          { label: "Inicio", href: "/" },
          { label: "Catálogo", href: "/catalogo" },
          { label: "Cargando..." },
        ]}
      >
        <StorefrontSection>
          <StorefrontCard>Cargando producto...</StorefrontCard>
        </StorefrontSection>
      </StorefrontLayout>
    );
  }

  if (error || !product) {
    return (
      <StorefrontLayout
        breadcrumbItems={[
          { label: "Inicio", href: "/" },
          { label: "Catálogo", href: "/catalogo" },
          { label: "Producto" },
        ]}
      >
        <StorefrontSection>
          <StorefrontCard className="max-w-3xl">
            <p className="text-sm font-semibold text-[#BE123C]">{error || "Producto no encontrado."}</p>
            <Link href="/catalogo" className="mt-5 inline-flex">
              <SecondaryButton>
                <ArrowLeft size={16} />
                Volver al catálogo
              </SecondaryButton>
            </Link>
          </StorefrontCard>
        </StorefrontSection>
      </StorefrontLayout>
    );
  }

  return (
    <StorefrontLayout
      containerClassName="max-w-[min(96vw,1800px)] px-3 sm:px-4 lg:px-5"
      breadcrumbItems={[
        { label: "Inicio", href: "/" },
        { label: "Catálogo", href: "/catalogo" },
        { label: product.name },
      ]}
    >
      <StorefrontSection
        className="pt-3 sm:pt-4"
        containerClassName="max-w-[min(96vw,1800px)] px-3 sm:px-4 lg:px-5"
      >
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.72fr)_minmax(320px,0.68fr)] xl:items-start">
          <div className="space-y-4">
            <StorefrontCard className="overflow-hidden p-4 sm:p-5 lg:p-6">
              <div className="grid gap-5 xl:grid-cols-[1.08fr_1fr] xl:items-start">
                <div className="rounded-[26px] border border-[#F1E7C8] bg-[linear-gradient(180deg,#FFFDF6_0%,#FFFFFF_100%)] p-3">
                  <ProductImage
                    src={product.imageUrl}
                    alt={product.name}
                    className="h-[320px] w-full rounded-[22px] bg-white lg:h-[420px] 2xl:h-[460px]"
                    imgClassName="h-full w-full rounded-[24px] object-cover"
                    fallbackLabel="Sin imagen"
                    lazy={false}
                  />
                </div>

                <div className="flex flex-col gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C47A00]">
                      {product.category || "Papelería"}
                    </p>
                    <h1 className="mt-2 text-3xl font-extrabold text-[#1F2933] xl:text-[2rem] 2xl:text-[2.15rem]">{product.name}</h1>
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#5B6472]">
                      {product.description || "Producto disponible dentro del catálogo real de La Pape."}
                    </p>
                  </div>

                  <div className="rounded-[26px] border border-[#F2E7C2] bg-[#FFFDF8] p-4">
                    <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8B95A7]">Precio</p>
                        <p className="mt-1 text-4xl font-extrabold leading-none text-[#1F2933]">{formatCurrency(pricing.regularUnitPrice)}</p>
                      </div>
                      {wholesaleAvailable ? (
                        <div className="rounded-2xl border border-[#DCEAFD] bg-white px-4 py-3">
                          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1D6FD1]">Mayoreo</p>
                          <p className="mt-1 text-lg font-bold text-[#1D6FD1]">{formatCurrency(pricing.wholesaleUnitPrice)}</p>
                          <p className="mt-1 text-xs text-[#5B6472]">Desde {pricing.wholesaleMinQuantity} piezas</p>
                        </div>
                      ) : (
                        <p className="text-sm text-[#5B6472]">Este producto no tiene precio especial por mayoreo.</p>
                      )}
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      <div className="rounded-2xl bg-white px-4 py-3 border border-[#EEE6CE]">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8B95A7]">Stock</p>
                        <p className="mt-1 text-base font-bold text-[#1F2933]">{product.stock} piezas</p>
                      </div>
                      <div className="rounded-2xl bg-white px-4 py-3 border border-[#EEE6CE]">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8B95A7]">Precio aplicado</p>
                        <p className="mt-1 text-base font-bold text-[#1F2933]">{formatCurrency(pricing.unitPrice)}</p>
                      </div>
                      <div className="rounded-2xl bg-white px-4 py-3 border border-[#EEE6CE]">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8B95A7]">Subtotal</p>
                        <p className="mt-1 text-base font-bold text-[#1F2933]">{formatCurrency(pricing.subtotal)}</p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                      <div className="inline-flex h-11 items-center gap-3 rounded-full border border-[#E5E7EB] bg-white px-3 shadow-[0_8px_20px_rgba(15,23,42,0.04)]">
                        <button
                          type="button"
                          onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                          className="rounded-full p-1 hover:bg-[#F8FAFC]"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="w-8 text-center font-semibold text-[#1C1C1C]">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity((current) => (canIncrease ? current + 1 : current))}
                          className="rounded-full p-1 hover:bg-[#F8FAFC]"
                          disabled={!canIncrease}
                        >
                          <Plus size={16} />
                        </button>
                      </div>

                      <PrimaryButton
                        type="button"
                        onClick={() => {
                          addItem(product, quantity);
                          setAdded(true);
                        }}
                        disabled={Number(product.stock) <= 0}
                        className="sm:flex-1"
                      >
                        <ShoppingCart size={16} />
                        {added ? "Agregado al carrito" : "Agregar al carrito"}
                      </PrimaryButton>

                      <Link href="/catalogo">
                        <SecondaryButton>
                          <ArrowLeft size={16} />
                          Volver al catálogo
                        </SecondaryButton>
                      </Link>
                    </div>

                    <div className="mt-3 rounded-2xl bg-white px-4 py-3 text-sm text-[#8A5C00] border border-[#F6E1A7]">
                      {wholesaleAvailable
                        ? pricing.wholesaleApplied
                          ? "Ya estás viendo el precio aplicado de mayoreo."
                          : `Agrega ${pricing.piecesMissingForWholesale} pieza(s) más para obtener precio de mayoreo.`
                        : "Compra disponible con precio normal en cualquier cantidad."}
                    </div>
                  </div>
                </div>
              </div>
            </StorefrontCard>

            <div className="grid gap-3 lg:grid-cols-2">
              <StorefrontCard className="p-4 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8B95A7]">Descripción</p>
                <p className="mt-3 text-sm leading-6 text-[#5B6472]">
                  {product.description || "Sin descripción adicional registrada para este producto."}
                </p>
              </StorefrontCard>
              <StorefrontCard className="p-4 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8B95A7]">Información adicional</p>
                <div className="mt-3 space-y-2 text-sm text-[#5B6472]">
                  <p>
                    <span className="font-semibold text-[#1F2933]">Categoría:</span> {product.category || "Sin categoría"}
                  </p>
                  <p>
                    <span className="font-semibold text-[#1F2933]">Sucursal:</span> {product.branchName || "Sin sucursal"}
                  </p>
                  <p>
                    <span className="font-semibold text-[#1F2933]">Disponibilidad:</span> {Number(product.stock) > 0 ? "En stock" : "Sin stock"}
                  </p>
                </div>
              </StorefrontCard>
            </div>
          </div>

          {relatedProducts.length ? (
            <aside className="xl:sticky xl:top-24">
              <StorefrontCard className="space-y-4 p-4 sm:p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C47A00]">Recomendaciones reales</p>
                  <h2 className="mt-2 text-2xl font-extrabold text-[#1F2933]">También te puede interesar</h2>
                  <p className="mt-2 text-sm leading-6 text-[#5B6472]">
                    Más productos reales del catálogo para seguir navegando mientras revisas este producto.
                  </p>
                </div>
                <div className="grid gap-4">
                  {relatedProducts.slice(0, 4).map((item) => renderRelatedProduct(item))}
                </div>
                <Link href="/catalogo" className="inline-flex">
                  <SecondaryButton>Ver más productos</SecondaryButton>
                </Link>
              </StorefrontCard>
            </aside>
          ) : null}
        </div>
      </StorefrontSection>
    </StorefrontLayout>
  );
}

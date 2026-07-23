"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight, ShoppingBag, Trash2 } from "lucide-react";
import CartTable from "@/components/CartTable";
import ProductCard from "@/components/ProductCard";
import { PrimaryButton, SecondaryButton } from "@/components/Buttons";
import { formatCurrency } from "@/lib/pricing";
import { getProducts } from "@/lib/products.service";
import { useAuth } from "@/components/AuthProvider";
import { useCart } from "@/components/CartProvider";
import StorefrontLayout, {
  StorefrontCard,
  StorefrontContainer,
  StorefrontSection,
} from "@/components/storefront/StorefrontLayout";

function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function renderRecommendedProduct(product) {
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

export default function CarritoPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { items, itemCount, subtotal, updateItemQuantity, removeItem, clear, hydrated } = useCart();
  const [loginNotice, setLoginNotice] = useState("");
  const [catalogProducts, setCatalogProducts] = useState([]);
  const shipping = 0;
  const taxes = 0;
  const discount = 0;
  const total = Math.max(0, subtotal + shipping + taxes);

  useEffect(() => {
    let active = true;

    async function loadRecommendations() {
      try {
        const products = await getProducts({ activeOnly: true });
        if (!active) return;
        setCatalogProducts(Array.isArray(products) ? products : []);
      } catch {
        if (!active) return;
        setCatalogProducts([]);
      }
    }

    loadRecommendations();
    return () => {
      active = false;
    };
  }, []);

  const recommendedProducts = useMemo(() => {
    if (!catalogProducts.length) return [];

    const cartIds = new Set(items.map((item) => item.id));
    const cartCategories = new Set(
      items
        .map((item) => normalizeText(item.category))
        .filter(Boolean)
    );

    const preferred = catalogProducts.filter((product) => {
      if (cartIds.has(product.id)) return false;
      return cartCategories.size ? cartCategories.has(normalizeText(product.category)) : product.hasOffer;
    });

    const fallback = catalogProducts.filter((product) => !cartIds.has(product.id));
    return [...preferred, ...fallback]
      .filter((product, index, array) => array.findIndex((candidate) => candidate.id === product.id) === index)
      .slice(0, 8);
  }, [catalogProducts, items]);

  return (
    <StorefrontLayout
      containerClassName="max-w-[min(96vw,1800px)] px-3 sm:px-4 lg:px-5"
      breadcrumbItems={[
        { label: "Inicio", href: "/" },
        { label: "Carrito" },
      ]}
    >
      <StorefrontSection
        className="pt-3 sm:pt-4"
        containerClassName="max-w-[min(96vw,1800px)] px-3 sm:px-4 lg:px-5"
      >
        <StorefrontContainer className="max-w-full px-0">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.72fr)_minmax(320px,0.68fr)] xl:items-start">
            <div className="space-y-4">
              <StorefrontCard className="overflow-hidden p-4 sm:p-5 lg:p-6">
                <div className="flex flex-col gap-3 border-b border-[#F4EBCF] pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C47A00]">Compra en progreso</p>
                    <h1 className="mt-2 text-3xl font-extrabold text-[#1F2933]">Tu carrito</h1>
                    <p className="mt-2 text-sm text-[#5B6472]">
                      Revisa cantidades, confirma precios y continúa al checkout cuando estés listo.
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 self-start rounded-full bg-[#FFF4C7] px-4 py-2 text-sm font-semibold text-[#1F2933]">
                    <ShoppingBag size={16} />
                    {hydrated ? itemCount : 0} pieza(s)
                  </div>
                </div>

                {hydrated && !items.length ? (
                  <div className="py-10 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF4C7] text-[#C47A00]">
                      <ShoppingBag size={26} />
                    </div>
                    <h2 className="mt-5 text-2xl font-bold text-[#1F2933]">Tu carrito está vacío</h2>
                    <p className="mt-2 text-sm text-[#5B6472]">Agrega productos desde el catálogo para verlos aquí.</p>
                    <div className="mt-6">
                      <SecondaryButton onClick={() => router.push("/catalogo")}>
                        <ArrowLeft size={16} />
                        Ver catálogo
                      </SecondaryButton>
                    </div>
                  </div>
                ) : (
                  <div className="pt-4">
                    <CartTable items={items} onQuantityChange={updateItemQuantity} onRemoveItem={removeItem} />
                  </div>
                )}
              </StorefrontCard>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <SecondaryButton onClick={() => router.push("/catalogo")}>
                  <ArrowLeft size={16} />
                  Continuar comprando
                </SecondaryButton>
                <button
                  type="button"
                  onClick={() => clear()}
                  disabled={!items.length}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D6FD1] disabled:opacity-50"
                >
                  <Trash2 size={16} />
                  Vaciar carrito
                </button>
              </div>

              <div className="rounded-2xl border border-[#F2E7C2] bg-white/85 px-5 py-4 text-sm text-[#5B6472] shadow-[0_12px_24px_rgba(15,23,42,0.05)]">
                Los productos permanecerán guardados mientras continúes comprando.
              </div>
            </div>

            <aside className="xl:sticky xl:top-24">
              <StorefrontCard className="space-y-4 p-4 sm:p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C47A00]">Resumen</p>
                  <h2 className="mt-2 text-2xl font-extrabold text-[#1F2933]">Tu pedido</h2>
                </div>

                <div className="space-y-3 text-sm text-[#475569]">
                  <div className="flex items-center justify-between">
                    <span>Subtotal ({hydrated ? itemCount : 0} pieza(s))</span>
                    <span className="font-semibold text-[#1F2933]">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Envío</span>
                    <span className="font-semibold text-[#1F2933]">{formatCurrency(shipping)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Impuestos</span>
                    <span className="font-semibold text-[#1F2933]">{formatCurrency(taxes)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Descuento</span>
                    <span className="font-semibold text-[#1F2933]">{formatCurrency(discount)}</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#F4EBCF] bg-[#FFFDF8] px-4 py-4">
                  <div className="flex items-center justify-between text-lg font-bold text-[#1F2933]">
                    <span>Total</span>
                    <span>{formatCurrency(total)}</span>
                  </div>
                </div>

                <PrimaryButton
                  onClick={() => {
                    if (!items.length) return;
                    if (!user) {
                      setLoginNotice("Inicia sesión o regístrate para continuar. Tu carrito se conservará.");
                      router.push("/login");
                      return;
                    }
                    router.push("/checkout/envio");
                  }}
                  className="w-full"
                  disabled={!items.length}
                >
                  Finalizar compra
                  <ChevronRight size={18} />
                </PrimaryButton>

                {loginNotice ? <p className="text-sm text-[#BE123C]">{loginNotice}</p> : null}
              </StorefrontCard>
            </aside>
          </div>

          {recommendedProducts.length ? (
            <div className="mt-8">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C47A00]">Contenido relacionado</p>
                  <h2 className="mt-2 text-3xl font-extrabold text-[#1F2933]">También te puede interesar</h2>
                  <p className="mt-2 text-sm leading-6 text-[#5B6472]">
                    Productos reales del catálogo para seguir llenando tu carrito sin salir de la experiencia de tienda.
                  </p>
                </div>
                <SecondaryButton onClick={() => router.push("/catalogo")}>Explorar catálogo</SecondaryButton>
              </div>

              <div className="mt-6 flex gap-4 overflow-x-auto pb-2">
                {recommendedProducts.map((product) => (
                  <div key={product.id} className="min-w-[250px] max-w-[280px] flex-none">
                    {renderRecommendedProduct(product)}
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </StorefrontContainer>
      </StorefrontSection>
    </StorefrontLayout>
  );
}

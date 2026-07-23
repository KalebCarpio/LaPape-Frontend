import Link from "next/link";
import { ArrowRight, BrushCleaning, PackageCheck, Sparkles, TicketPercent, Truck } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { PrimaryButton, SecondaryButton } from "@/components/Buttons";
import StorefrontLayout, {
  StorefrontCard,
  StorefrontContainer,
  StorefrontHero,
  StorefrontSection,
} from "@/components/storefront/StorefrontLayout";
import { getProducts } from "@/lib/products.service";
import { getRegularUnitPrice } from "@/lib/pricing";

function renderProductCard(product, options = {}) {
  return (
    <ProductCard
      key={`${options.prefix || "home"}-${product.id}`}
      id={product.id}
      title={product.name}
      price={Number(product.finalPrice ?? product.price ?? 0).toFixed(2)}
      originalPrice={product.hasOffer ? Number(product.originalPrice ?? product.price ?? 0).toFixed(2) : ""}
      finalPrice={product.hasOffer ? Number(product.finalPrice ?? product.price ?? 0).toFixed(2) : ""}
      image={product.imageUrl}
      badge={product.hasOffer ? product.offerLabel || "Oferta" : options.badge || product.branchName || ""}
      subtitle={product.branchName || product.brand || "Papelería escolar"}
      description={product.description || ""}
      stock={product.stock}
      category={product.category}
      wholesalePrice={product.wholesalePrice}
      wholesaleMinQuantity={product.wholesaleMinQuantity}
      helperText={options.helperText}
      showPopular={options.showPopular}
      showNew={options.showNew}
    />
  );
}

export default async function HomePage() {
  let products = [];

  try {
    products = await getProducts({ activeOnly: true });
  } catch {
    products = [];
  }

  const featuredProducts = Array.isArray(products) ? products.slice(0, 4) : [];
  const promotedProducts = Array.isArray(products)
    ? products.filter((product) => product.hasOffer).slice(0, 4)
    : [];

  return (
    <StorefrontLayout>
      <StorefrontSection className="pt-8">
        <StorefrontHero
          eyebrow="Papelería creativa para comprar sin fricción"
          title="Todo para estudiar, organizar y crear en una sola tienda"
          description="La Pape reúne útiles escolares, productos de oficina y artículos creativos con una experiencia de compra clara, consistente y lista para convertir visitantes en clientes."
          actions={
            <>
              <Link href="/catalogo">
                <PrimaryButton>
                  Explorar catálogo
                  <ArrowRight size={18} />
                </PrimaryButton>
              </Link>
              <Link href="/contacto">
                <SecondaryButton>Hablar con La Pape</SecondaryButton>
              </Link>
            </>
          }
          aside={
            <div className="grid gap-4">
              <StorefrontCard className="border-[#F6E1A7] bg-white/90 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C47A00]">Compra destacada</p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {featuredProducts.slice(0, 2).map((product) => (
                    <div key={product.id} className="rounded-[24px] border border-[#F4E7BE] bg-[#FFFDF7] p-3">
                      {renderProductCard(product, { prefix: "hero" })}
                    </div>
                  ))}
                </div>
                {!featuredProducts.length ? (
                  <p className="mt-4 text-sm text-[#5B6472]">
                    Los productos destacados aparecerán aquí cuando el catálogo público tenga datos disponibles.
                  </p>
                ) : null}
              </StorefrontCard>
            </div>
          }
        />
      </StorefrontSection>

      <StorefrontSection className="pt-2">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              icon: Truck,
              title: "Entrega y retiro",
              description: "Opciones visuales claras para que el cliente avance del carrito al checkout sin ruido.",
            },
            {
              icon: TicketPercent,
              title: "Ofertas visibles",
              description: "Los precios promocionales y de mayoreo se muestran donde importan: catálogo, detalle y carrito.",
            },
            {
              icon: BrushCleaning,
              title: "Experiencia consistente",
              description: "Mismos botones, mismas tarjetas y el mismo lenguaje visual durante todo el recorrido.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <StorefrontCard key={item.title} className="h-full p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF3C9] text-[#C47A00]">
                  <Icon size={20} />
                </div>
                <h2 className="mt-4 text-xl font-bold text-[#1F2933]">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-[#5B6472]">{item.description}</p>
              </StorefrontCard>
            );
          })}
        </div>
      </StorefrontSection>

      <StorefrontSection>
        <StorefrontContainer>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C47A00]">Selección comercial</p>
              <h2 className="mt-2 text-3xl font-extrabold text-[#1F2933]">Productos destacados</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#5B6472]">
                Una muestra real del catálogo disponible para que el cliente pueda pasar del descubrimiento a la compra en pocos clics.
              </p>
            </div>
            <Link href="/catalogo">
              <SecondaryButton>Ver todo el catálogo</SecondaryButton>
            </Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {featuredProducts.map((product) =>
              renderProductCard(product, {
                prefix: "featured",
                helperText: product.hasOffer ? "Precio especial activo" : "Disponible en catálogo",
              })
            )}
          </div>
        </StorefrontContainer>
      </StorefrontSection>

      <StorefrontSection className="pt-0">
        <StorefrontCard className="mx-auto max-w-7xl overflow-hidden border-[#DCEAFD] bg-[linear-gradient(135deg,#F4FAFF_0%,#FFFFFF_48%,#FFF9E5_100%)]">
          <div className="grid gap-8 lg:grid-cols-[0.9fr,1.1fr] lg:items-center">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#1D6FD1]">
                <Sparkles size={14} />
                Compra recomendada
              </p>
              <h2 className="mt-4 text-3xl font-extrabold text-[#1F2933]">Ofertas y productos que vale la pena abrir ahora</h2>
              <p className="mt-3 text-sm leading-6 text-[#5B6472]">
                Si una categoría tiene pocos resultados, el mismo sistema puede seguir sugiriendo productos reales del catálogo para no cortar el flujo del cliente.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/catalogo">
                  <PrimaryButton>Ir al catálogo</PrimaryButton>
                </Link>
                <Link href="/carrito">
                  <SecondaryButton>Revisar carrito</SecondaryButton>
                </Link>
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {(promotedProducts.length ? promotedProducts : featuredProducts.slice(0, 2)).map((product) =>
                renderProductCard(product, {
                  prefix: "promo",
                  showPopular: !product.hasOffer,
                  helperText: product.hasOffer
                    ? `Precio regular ${getRegularUnitPrice(product)}`
                    : "Producto destacado del catálogo",
                })
              )}
            </div>
          </div>
        </StorefrontCard>
      </StorefrontSection>

      <StorefrontSection className="pt-0">
        <StorefrontCard className="mx-auto max-w-7xl">
          <div className="grid gap-6 lg:grid-cols-[1fr,0.8fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C47A00]">Siguiente paso</p>
              <h2 className="mt-3 text-3xl font-extrabold text-[#1F2933]">Compra como en una tienda real</h2>
              <p className="mt-3 text-sm leading-6 text-[#5B6472]">
                Desde catálogo hasta checkout, toda la experiencia pública ahora comparte el mismo sistema visual para que el cliente se sienta acompañado y no cambie de contexto.
              </p>
            </div>
            <div className="grid gap-3">
              {[
                "Catálogo claro y filtrable",
                "Detalle de producto con precios y stock",
                "Carrito persistente y ordenado",
                "Checkout visual por pasos",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-2xl border border-[#F2E7C2] bg-[#FFFDF7] px-4 py-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAF4FF] text-[#1D6FD1]">
                    <PackageCheck size={18} />
                  </div>
                  <span className="text-sm font-medium text-[#334155]">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </StorefrontCard>
      </StorefrontSection>
    </StorefrontLayout>
  );
}

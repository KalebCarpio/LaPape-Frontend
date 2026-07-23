"use client";

import { useEffect, useMemo, useState } from "react";
import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import { Search, Grid3X3, List, SlidersHorizontal, Sparkles, TicketPercent, Truck, Zap } from "lucide-react";
import { PrimaryButton, SecondaryButton } from "@/components/Buttons";
import Breadcrumbs from "@/components/Breadcrumbs";
import { getPublicContentSettings } from "@/lib/content-settings.service";
import { getProducts } from "@/lib/products.service";

const DEFAULT_CONTENT = {
  home_hero: {
    sectionKey: "home_hero",
    title: "Una portada comercial lista para impulsar tu próxima compra",
    subtitle: "Compra escolar y de oficina",
    description: "Descubre ofertas activas, novedades y productos favoritos de La Pape con una experiencia más amplia, visual y preparada para futuras campañas.",
    buttonText: "Explorar catálogo",
    buttonLink: "#catalog-section",
    bannerUrl: "",
    isVisible: true,
  },
  home_secondary_banner: {
    sectionKey: "home_secondary_banner",
    title: "Banner de campaña o promo destacada",
    subtitle: "Espacio para imagen principal",
    description: "Aquí puede vivir una imagen promocional, collage de productos o campaña escolar sin rehacer la estructura.",
    buttonText: "Ver novedades",
    buttonLink: "#catalog-section",
    bannerUrl: "",
    isVisible: true,
  },
  home_featured_section: {
    sectionKey: "home_featured_section",
    title: "Ofertas activas",
    subtitle: "Selección comercial",
    description: "Productos con mejor precio para entrar al carrito de inmediato.",
    isVisible: true,
  },
  home_catalog_slogan: {
    sectionKey: "home_catalog_slogan",
    title: "Todo para crear, estudiar y organizar tu día",
    subtitle: "Antes de explorar el catálogo",
    description: "Encuentra papelería, útiles y soluciones de oficina en un catálogo pensado para comprar fácil y rápido.",
    isVisible: true,
  },
  home_promo_card_1: {
    sectionKey: "home_promo_card_1",
    title: "10% en tu primera compra",
    subtitle: "Primer pedido",
    description: "Explora el catálogo y arma tu primera orden con productos destacados de temporada.",
    buttonText: "Comprar ahora",
    buttonLink: "#catalog-section",
    bannerUrl: "",
    isVisible: true,
  },
  home_promo_card_2: {
    sectionKey: "home_promo_card_2",
    title: "Ofertas activas listas para aprovechar",
    subtitle: "Ahorro real",
    description: "Encuentra productos con precio especial y agrégalos rápido al carrito desde la misma vista.",
    buttonText: "Ver ofertas",
    buttonLink: "#catalog-section",
    bannerUrl: "",
    isVisible: true,
  },
};

function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function BannerVisual({ src, label = "Banner promocional", minHeightClassName = "min-h-[260px]" }) {
  if (src) {
    return (
      <div
        className={`${minHeightClassName} w-full rounded-[28px] bg-cover bg-center shadow-[inset_0_-80px_120px_rgba(31,41,51,0.18)]`}
        style={{ backgroundImage: `url(${src})` }}
        aria-label={label}
      />
    );
  }

  return (
    <div className={`${minHeightClassName} grid w-full place-items-center rounded-[28px] bg-[linear-gradient(135deg,#FFF8DB_0%,#FFFFFF_100%)] text-center`}>
      <div>
        <p className="text-sm font-semibold text-[#8A5C00]">Placeholder visual</p>
        <p className="mt-1 text-xs text-[#6B7280]">Imagen de campaña, producto héroe o collage comercial</p>
      </div>
    </div>
  );
}

export default function CatalogoPage() {
  const [products, setProducts] = useState([]);
  const [contentSettings, setContentSettings] = useState(DEFAULT_CONTENT);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoriaActiva, setCategoriaActiva] = useState("Todos");
  const [showFilters, setShowFilters] = useState(false);
  const [sort, setSort] = useState("relevance");
  const [onlyNovedades, setOnlyNovedades] = useState(false);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [items, content] = await Promise.all([
          getProducts({ activeOnly: true }),
          getPublicContentSettings().catch(() => ({ byKey: DEFAULT_CONTENT })),
        ]);
        setProducts(items);
        setContentSettings({ ...DEFAULT_CONTENT, ...(content.byKey || {}) });
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || loading || !window.location.hash) return;

    const targetId = window.location.hash.replace("#", "");
    const normalizedTarget =
      targetId === "catalog-products"
        ? "catalog-section"
        : targetId === "home-hero"
          ? "home-section"
          : targetId;
    window.requestAnimationFrame(() => {
      document.getElementById(normalizedTarget)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [loading]);

  const categorias = useMemo(() => {
    const dynamicCategories = Array.from(new Set(products.map((product) => product.category).filter(Boolean)));
    return ["Todos", ...dynamicCategories, "Novedades"];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = normalizeText(search);

    let list = products.filter((product) => {
      const name = normalizeText(product.name);
      const keywords = normalizeText(product.searchTerms);
      const category = product.category || "";

      const matchSearch = !query || name.includes(query) || keywords.includes(query);
      const matchCategory =
        categoriaActiva === "Todos"
          ? true
          : categoriaActiva === "Novedades"
            ? Boolean(product.createdAt && (Date.now() - new Date(product.createdAt).getTime()) <= 1000 * 60 * 60 * 24 * 45)
            : category === categoriaActiva;
      const matchOnlyNovedades = onlyNovedades
        ? Boolean(product.createdAt && (Date.now() - new Date(product.createdAt).getTime()) <= 1000 * 60 * 60 * 24 * 45)
        : true;

      return matchSearch && matchCategory && matchOnlyNovedades;
    });

    if (sort === "price_asc") {
      list = [...list].sort((a, b) => (a.finalPrice ?? a.price ?? 0) - (b.finalPrice ?? b.price ?? 0));
    } else if (sort === "price_desc") {
      list = [...list].sort((a, b) => (b.finalPrice ?? b.price ?? 0) - (a.finalPrice ?? a.price ?? 0));
    }

    return list;
  }, [categoriaActiva, onlyNovedades, products, search, sort]);

  const offerProducts = useMemo(
    () => products.filter((product) => product.hasOffer).slice(0, 4),
    [products]
  );

  const newProducts = useMemo(
    () =>
      products
        .filter((product) => Boolean(product.createdAt && (Date.now() - new Date(product.createdAt).getTime()) <= 1000 * 60 * 60 * 24 * 45))
        .slice(0, 4),
    [products]
  );

  const bestSellers = useMemo(() => {
    return [...products]
      .sort((a, b) => {
        const aScore = (a.hasOffer ? 2 : 0) + (a.searchTerms ? String(a.searchTerms).split(",").length : 0);
        const bScore = (b.hasOffer ? 2 : 0) + (b.searchTerms ? String(b.searchTerms).split(",").length : 0);
        return bScore - aScore;
      })
      .slice(0, 4);
  }, [products]);

  const featuredCategories = useMemo(() => {
    return categorias
      .filter((category) => category !== "Todos" && category !== "Novedades")
      .slice(0, 4);
  }, [categorias]);

  const content = (sectionKey) => contentSettings[sectionKey] || DEFAULT_CONTENT[sectionKey];

  const promotionalCards = [
    {
      ...content("home_promo_card_1"),
      accent: "from-[#FFF8DB] via-white to-[#FFF3C1]",
    },
    {
      ...content("home_promo_card_2"),
      accent: "from-[#EAF4FF] via-white to-[#F5FAFF]",
    },
  ].filter((card) => card.isVisible);

  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleContentLink = (href) => {
    if (!href) return;
    if (href === "/" || href === "#home-hero" || href === "#home-section") {
      scrollToSection("home-section");
      return;
    }
    if (href === "#catalog-products" || href === "#catalog-section") {
      scrollToSection("catalog-section");
      return;
    }
    if (href.startsWith("#")) {
      document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    window.location.href = href;
  };

  const renderProductCard = (product, options = {}) => (
    <ProductCard
      key={`${options.prefix || "catalog"}-${product.id}`}
      id={product.id}
      title={product.name}
      price={Number(product.finalPrice ?? product.price ?? 0).toFixed(2)}
      originalPrice={product.hasOffer ? Number(product.originalPrice ?? product.price ?? 0).toFixed(2) : ""}
      finalPrice={product.hasOffer ? Number(product.finalPrice ?? product.price ?? 0).toFixed(2) : ""}
      image={product.imageUrl}
      badge={product.hasOffer ? product.offerLabel || "Oferta" : options.badge || product.branchName || ""}
      subtitle={product.branchName || "Papelería escolar"}
      description={product.description || ""}
      helperText={options.helperText}
      highlight={options.highlight}
      showPopular={options.showPopular}
      showNew={options.showNew}
      stock={product.stock}
      category={product.category}
      wholesalePrice={product.wholesalePrice}
      wholesaleMinQuantity={product.wholesaleMinQuantity}
    />
  );

  return (
    <>
      <Header />

      {(content("home_hero")?.isVisible || content("home_secondary_banner")?.isVisible || promotionalCards.length > 0) ? (
      <section id="home-section" className="scroll-mt-6 bg-gradient-to-br from-[#FFF9E6] via-[#FFFDF2] to-[#FFF8DD] pb-6 pt-8">
        <div className="mx-auto w-full max-w-[1900px] px-3 sm:px-4 lg:px-5 2xl:px-8">
          <div className="rounded-[38px] border border-[#FFE2A6] bg-[linear-gradient(135deg,#FFF7D6_0%,#FFFDF5_46%,#FFFFFF_100%)] p-5 shadow-[0_26px_56px_rgba(245,158,11,0.18)] sm:p-7 xl:p-8">
            <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr] xl:items-stretch">
              {content("home_hero")?.isVisible ? (
              <div className="flex h-full min-h-[520px] flex-col justify-between rounded-[30px] bg-white/35 p-2 sm:p-3">
                <div className="grid h-full min-h-[500px] gap-6 rounded-[30px] border border-white/60 bg-white/50 p-6 sm:p-8 xl:min-h-[560px] xl:grid-cols-[0.92fr_1.08fr] xl:items-stretch">
                  <div className="flex flex-col justify-center">
                    <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#C47A00]">
                      <Sparkles size={14} />
                      {content("home_hero").subtitle}
                    </div>
                    <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-tight text-[#15539A] lg:text-5xl 2xl:text-6xl">
                      {content("home_hero").title}
                    </h1>
                    <p className="mt-5 max-w-2xl text-lg leading-8 text-[#333333]">
                      {content("home_hero").description}
                    </p>

                    <div className="mt-7 flex flex-wrap gap-3">
                      {content("home_hero").buttonText ? (
                        <PrimaryButton type="button" onClick={() => handleContentLink(content("home_hero").buttonLink)}>
                          {content("home_hero").buttonText}
                        </PrimaryButton>
                      ) : null}
                      <SecondaryButton type="button" onClick={() => handleContentLink("#home-section")}>
                        Inicio
                      </SecondaryButton>
                      <SecondaryButton
                        type="button"
                        onClick={() => {
                          setCategoriaActiva("Novedades");
                          handleContentLink("#catalog-section");
                        }}
                      >
                        Ver ofertas
                      </SecondaryButton>
                    </div>

                    <div className="mt-8 grid gap-3 sm:grid-cols-3 xl:grid-cols-1 2xl:grid-cols-3">
                      {[
                        { icon: Truck, title: "Entrega ágil", text: "Compra rápida para surtido escolar y de oficina." },
                        { icon: TicketPercent, title: "Ofertas activas", text: "Precios especiales visibles desde el catálogo." },
                        { icon: Zap, title: "Compra sin fricción", text: "Busca, compara y agrega al carrito desde una sola vista." },
                      ].map((benefit) => {
                        const Icon = benefit.icon;
                        return (
                          <div key={benefit.title} className="rounded-2xl border border-white/70 bg-white/85 p-4">
                            <Icon size={18} className="text-[#C47A00]" />
                            <p className="mt-3 text-sm font-bold text-[#1F2933]">{benefit.title}</p>
                            <p className="mt-1 text-sm text-[#4B5563]">{benefit.text}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex h-full min-h-[360px] rounded-[32px] border border-[#F3D487] bg-white/55 p-4 xl:min-h-0">
                    <BannerVisual
                      src={content("home_hero").bannerUrl}
                      label="Banner principal"
                      minHeightClassName="min-h-[330px] h-full xl:min-h-full"
                    />
                  </div>
                </div>
              </div>
              ) : null}

              <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-1">
                {content("home_secondary_banner")?.isVisible ? (
                <article className="relative overflow-hidden rounded-[32px] border border-[#F0E4BF] bg-[linear-gradient(145deg,#FFF4C8_0%,#FFFBEA_54%,#FFFFFF_100%)] p-6 shadow-[0_16px_34px_rgba(15,23,42,0.08)] xl:min-h-[285px]">
                  <span className="inline-flex rounded-full bg-white/85 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#8A5C00]">
                    {content("home_secondary_banner").subtitle}
                  </span>
                  <h2 className="mt-4 text-2xl font-bold text-[#1F2933]">{content("home_secondary_banner").title}</h2>
                  <p className="mt-2 max-w-sm text-sm leading-6 text-[#4B5563]">
                    {content("home_secondary_banner").description}
                  </p>
                  {content("home_secondary_banner").buttonText ? (
                    <button
                      type="button"
                      onClick={() => handleContentLink(content("home_secondary_banner").buttonLink)}
                      className="mt-4 inline-flex rounded-full bg-[#FFCE00] px-4 py-2 text-sm font-semibold text-[#1F2933]"
                    >
                      {content("home_secondary_banner").buttonText}
                    </button>
                  ) : null}
                  <div className="mt-6 rounded-[26px] border-2 border-dashed border-[#F3D487] bg-white/65 p-5">
                    <BannerVisual
                      src={content("home_secondary_banner").bannerUrl}
                      label="Banner promocional secundario"
                      minHeightClassName="min-h-[170px]"
                    />
                  </div>
                </article>
                ) : null}

                <div className="grid gap-4">
                  {promotionalCards.map((card) => (
                    <article
                      key={card.sectionKey}
                      className={`rounded-[28px] border border-[#EDE7D4] bg-gradient-to-br ${card.accent} p-5 shadow-[0_14px_30px_rgba(15,23,42,0.08)]`}
                    >
                      {card.bannerUrl ? (
                        <div
                          className="mb-4 h-28 w-full rounded-2xl bg-cover bg-center"
                          style={{ backgroundImage: `url(${card.bannerUrl})` }}
                          aria-label="Banner promocional"
                        />
                      ) : null}
                      <span className="inline-flex rounded-full bg-white/85 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#8A5C00]">
                        {card.subtitle}
                      </span>
                      <h2 className="mt-4 text-xl font-bold text-[#1F2933]">{card.title}</h2>
                      <p className="mt-2 text-sm leading-6 text-[#4B5563]">{card.description}</p>
                      {card.buttonText ? (
                        <button
                          type="button"
                          onClick={() => handleContentLink(card.buttonLink)}
                          className="mt-4 text-sm font-semibold text-[#1D6FD1]"
                        >
                          {card.buttonText}
                        </button>
                      ) : null}
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>
      ) : null}

      {content("home_catalog_slogan")?.isVisible ? (
        <section className="bg-[linear-gradient(180deg,#FFF8DD_0%,#FFFFFF_100%)] py-8">
          <div className="mx-auto w-full max-w-[1760px] px-3 sm:px-4 lg:px-5 2xl:px-8">
            <div className="relative overflow-hidden rounded-[34px] border border-[#FFE4A3] bg-[linear-gradient(120deg,#FFFFFF_0%,#FFF8DD_48%,#EAF4FF_100%)] px-6 py-9 text-center shadow-[0_18px_40px_rgba(15,23,42,0.08)] sm:px-10 lg:py-11">
              <div className="absolute left-8 top-8 h-20 w-20 rounded-full bg-[#FFCE00]/25 blur-2xl" />
              <div className="absolute bottom-6 right-8 h-24 w-24 rounded-full bg-[#4A90E2]/15 blur-2xl" />
              <div className="relative mx-auto max-w-4xl">
                {content("home_catalog_slogan").subtitle ? (
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C47A00]">
                    {content("home_catalog_slogan").subtitle}
                  </p>
                ) : null}
                <h2 className="mt-3 text-3xl font-bold leading-tight text-[#15539A] sm:text-4xl">
                  {content("home_catalog_slogan").title}
                </h2>
                {content("home_catalog_slogan").description ? (
                  <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-[#4B5563]">
                    {content("home_catalog_slogan").description}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section id="catalog-section" className="scroll-mt-6 bg-[#FFFFFF] py-14 lg:py-16">
        <div className="mx-auto w-full max-w-[1760px] px-3 sm:px-4 lg:px-5 2xl:px-8">
          <Breadcrumbs
            items={[
              { label: "Inicio", href: "/catalogo#home-section" },
              { label: "Catálogo" },
            ]}
          />

          <div className="mb-10 rounded-[34px] border border-[#E7ECF3] bg-[linear-gradient(135deg,#FCFCFD_0%,#FFFFFF_55%,#F8FBFF_100%)] p-6 shadow-[0_18px_42px_rgba(15,23,42,0.07)] sm:p-7 lg:p-8">
            <div className="flex flex-col items-start justify-between gap-7 xl:flex-row xl:items-center">
              <div className="flex max-w-2xl flex-col gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1D6FD1]">Catálogo</p>
                  <h2 className="mt-2 text-3xl font-bold text-[#1C1C1C]">Productos disponibles</h2>
                  <p className="mt-2 text-sm leading-6 text-[#666666]">
                    Mostrando <span className="font-semibold text-[#4A90E2]">{filteredProducts.length} productos</span>
                    {categoriaActiva !== "Todos" ? <span className="ml-2 text-[#999999]">• {categoriaActiva}</span> : null}
                  </p>
                </div>
              </div>

              <div className="flex w-full flex-col gap-4 lg:flex-row xl:w-auto">
                <div className="relative flex-1 xl:w-[460px] xl:flex-none">
                  <div className="flex h-14 items-center gap-3 rounded-[22px] border-2 border-[#E0E0E0] bg-white px-5 transition-colors hover:border-[#4A90E2] focus-within:border-[#4A90E2] focus-within:shadow-sm">
                    <Search size={18} className="text-[#666666]" />
                    <input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      className="flex-1 outline-none placeholder-[#999999]"
                      placeholder="Buscar por nombre o palabras clave..."
                    />
                  </div>
                </div>

                <div className="flex gap-3">
                  <SecondaryButton
                    onClick={() => setShowFilters((current) => !current)}
                    className="flex items-center gap-2 px-5 py-4"
                    type="button"
                  >
                    <SlidersHorizontal size={18} />
                    Filtros
                  </SecondaryButton>

                  <div className="flex rounded-[22px] border border-[#E0E0E0] bg-[#F8F9FA] p-1.5">
                    <button className="rounded-2xl bg-white p-2.5 text-[#1C1C1C] shadow-sm" type="button">
                      <Grid3X3 size={18} />
                    </button>
                    <button className="rounded-2xl p-2.5 text-[#666666] hover:text-[#1C1C1C]" type="button">
                      <List size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {showFilters ? (
            <div className="mb-10 rounded-[30px] border border-[#E0E0E0] bg-[#FFFDEF] p-6 shadow-[0_12px_30px_rgba(245,158,11,0.08)]">
              <div className="grid gap-6 xl:grid-cols-[0.65fr_1.35fr_0.7fr] xl:items-end">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-[#1C1C1C]">Ordenar por</label>
                  <select
                    value={sort}
                    onChange={(event) => setSort(event.target.value)}
                    className="rounded-xl border border-[#E0E0E0] bg-white px-4 py-2 font-medium text-[#1C1C1C] focus:border-[#4A90E2] focus:outline-none"
                  >
                    <option value="relevance">Relevancia</option>
                    <option value="price_asc">Precio: menor a mayor</option>
                    <option value="price_desc">Precio: mayor a menor</option>
                  </select>
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#1C1C1C]">Categorías</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {categorias.map((categoria) => (
                      <button
                        key={categoria}
                        type="button"
                        onClick={() => setCategoriaActiva(categoria)}
                        className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
                          categoriaActiva === categoria
                            ? "bg-[#FFD54F] text-[#1C1C1C] shadow-sm"
                            : "border border-[#E0E0E0] bg-white text-[#666666] hover:border-[#4A90E2] hover:text-[#4A90E2]"
                        }`}
                      >
                        {categoria}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3">
                  <input
                    type="checkbox"
                    checked={onlyNovedades}
                    onChange={(event) => setOnlyNovedades(event.target.checked)}
                    className="h-4 w-4"
                  />
                  <span className="text-sm text-[#1C1C1C]">Mostrar solo novedades recientes</span>
                </label>
              </div>
            </div>
          ) : null}

          <div className="rounded-[34px] border border-[#EEF2F7] bg-[#FCFCFD] p-5 shadow-[0_18px_42px_rgba(15,23,42,0.06)] sm:p-6 lg:p-7">
          {loading ? (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="h-72 animate-pulse rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA]" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) =>
                renderProductCard(product, {
                  prefix: "main",
                  helperText: product.hasOffer
                    ? "Incluye precio especial dentro de la oferta activa."
                    : "Disponible para compra en el catálogo comercial.",
                  showPopular: bestSellers.some((item) => item.id === product.id),
                  showNew: newProducts.some((item) => item.id === product.id),
                })
              )}
            </div>
          )}
          </div>

          {!loading && filteredProducts.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-[#E0E0E0] bg-[#FFFDEF] p-10 text-center">
              <p className="text-lg font-semibold text-[#1C1C1C]">No encontramos productos para esta búsqueda.</p>
              <p className="mt-2 text-sm text-[#666666]">Prueba con otra categoría o palabras clave.</p>
            </div>
          ) : null}

          <div className="mt-14 space-y-12">
            <section>
              {content("home_featured_section")?.isVisible ? (
              <>
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C47A00]">
                    {content("home_featured_section").subtitle}
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-[#1C1C1C]">{content("home_featured_section").title}</h3>
                </div>
                <p className="text-sm text-[#666666]">{content("home_featured_section").description}</p>
              </div>
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-4">
                {offerProducts.map((product) =>
                  renderProductCard(product, {
                    prefix: "offer",
                    helperText: "Ahorro vigente para aprovechar en tu compra actual.",
                    highlight: "Precio especial activo por tiempo limitado.",
                  })
                )}
              </div>
              </>
              ) : null}
            </section>

            <section className="grid gap-7 lg:grid-cols-[0.95fr_1.05fr]">
              <div className="rounded-[32px] border border-[#E7ECF3] bg-[#F9FBFF] p-7 shadow-[0_16px_34px_rgba(29,111,209,0.08)]">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1D6FD1]">Explora por categoría</p>
                <h3 className="mt-2 text-2xl font-bold text-[#1C1C1C]">Categorías destacadas</h3>
                <p className="mt-2 text-sm leading-6 text-[#4B5563]">
                  Salta directo a las secciones con más movimiento para armar pedidos más rápido.
                </p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {featuredCategories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setCategoriaActiva(category)}
                      className="rounded-2xl border border-white bg-white px-5 py-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#4A90E2]"
                    >
                      <p className="text-sm font-bold text-[#1F2933]">{category}</p>
                      <p className="mt-1 text-xs text-[#667085]">Entrar al surtido de {category.toLowerCase()}.</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#047857]">Tendencia</p>
                    <h3 className="mt-2 text-2xl font-bold text-[#1C1C1C]">Lo más vendido</h3>
                  </div>
                  <p className="text-sm text-[#666666]">Productos que suelen interesar primero a quienes compran en La Pape.</p>
                </div>
                <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                  {bestSellers.map((product) =>
                    renderProductCard(product, {
                      prefix: "best",
                      helperText: "Uno de los productos con mejor salida dentro del catálogo.",
                      highlight: "Compra frecuente dentro del surtido comercial.",
                      showPopular: true,
                    })
                  )}
                </div>
              </div>
            </section>

            <section>
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#047857]">Novedades</p>
                  <h3 className="mt-2 text-2xl font-bold text-[#1C1C1C]">Productos nuevos</h3>
                </div>
                <p className="text-sm text-[#666666]">Descubre incorporaciones recientes para surtir antes que nadie.</p>
              </div>
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-4">
                {newProducts.map((product) =>
                  renderProductCard(product, {
                    prefix: "new",
                    helperText: "Ingreso reciente al catálogo comercial de La Pape.",
                    highlight: "Novedad disponible para compra inmediata.",
                    showNew: true,
                  })
                )}
              </div>
            </section>
          </div>

        </div>
      </section>
    </>
  );
}

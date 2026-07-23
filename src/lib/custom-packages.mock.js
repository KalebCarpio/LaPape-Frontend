const CATEGORY_OPTIONS = [
  "Cuadernos",
  "Escritura",
  "Colores y dibujo",
  "Organizacion",
  "Oficina",
  "Tecnologia",
  "Manualidades",
  "Regalos",
  "Impresion",
  "Mochilas y accesorios",
];

const MOCK_PRODUCTS = [
  {
    id: "pkg-001",
    name: "Cuaderno profesional cuadriculado",
    category: "Cuadernos",
    brand: "Scribe",
    unitPrice: 89.9,
    profiles: ["Estudiante", "Profesor"],
    needs: ["Regreso a clases", "Material escolar", "Organizacion"],
    educationLevels: ["Secundaria", "Bachillerato", "Universidad"],
    quality: ["Estandar", "Premium", "Sin preferencia"],
    usage: ["Diario", "Semanal"],
    seasons: ["Todo el año", "Regreso a clases"],
    reasons: [
      "Sirve para tomar apuntes diarios con buena durabilidad.",
      "Funciona bien para carga escolar media y alta.",
    ],
  },
  {
    id: "pkg-002",
    name: "Lapices HB 12 piezas",
    category: "Escritura",
    brand: "BIC",
    unitPrice: 79,
    profiles: ["Estudiante", "Padre o madre de familia", "Cliente general"],
    needs: ["Material escolar", "Uso general", "Regreso a clases"],
    educationLevels: ["Preescolar", "Primaria", "Secundaria"],
    quality: ["Economica", "Estandar", "Sin preferencia"],
    usage: ["Diario", "Ocasional"],
    seasons: ["Todo el año", "Regreso a clases"],
    reasons: [
      "Es un básico recurrente para tareas y ejercicios.",
      "Reduce reposiciones frecuentes por venir en paquete.",
    ],
  },
  {
    id: "pkg-003",
    name: "Colores de madera 24 piezas",
    category: "Colores y dibujo",
    brand: "Maped",
    unitPrice: 169,
    profiles: ["Estudiante", "Artista", "Padre o madre de familia"],
    needs: ["Dibujo y arte", "Material escolar", "Manualidades"],
    educationLevels: ["Preescolar", "Primaria", "Secundaria"],
    quality: ["Estandar", "Premium", "Sin preferencia"],
    usage: ["Diario", "Semanal"],
    seasons: ["Todo el año", "Temporada de proyectos"],
    reasons: [
      "Aporta variedad de color para trabajos creativos y escolares.",
      "Es fácil de recomendar cuando se busca expresividad visual.",
    ],
  },
  {
    id: "pkg-004",
    name: "Plumones punta fina 10 piezas",
    category: "Colores y dibujo",
    brand: "Crayola",
    unitPrice: 129,
    profiles: ["Artista", "Emprendedor", "Profesor"],
    needs: ["Dibujo y arte", "Organizacion", "Regalo"],
    educationLevels: ["Secundaria", "Bachillerato", "Universidad", "No aplica"],
    quality: ["Estandar", "Premium", "Sin preferencia"],
    usage: ["Diario", "Semanal"],
    seasons: ["Todo el año"],
    reasons: [
      "Resuelve rotulado, planeación visual y materiales creativos.",
      "Da una salida más profesional en presentaciones y bocetos.",
    ],
  },
  {
    id: "pkg-005",
    name: "Marcadores permanentes 5 piezas",
    category: "Oficina",
    brand: "Sharpie",
    unitPrice: 75,
    profiles: ["Oficina", "Profesor", "Negocio"],
    needs: ["Trabajo de oficina", "Organizacion", "Emprendimiento"],
    educationLevels: ["No aplica", "Universidad"],
    quality: ["Estandar", "Premium", "Sin preferencia"],
    usage: ["Diario", "Semanal"],
    seasons: ["Todo el año"],
    reasons: [
      "Ayuda a etiquetar y organizar inventario o materiales.",
      "Es un insumo de alta rotación en espacios de trabajo.",
    ],
  },
  {
    id: "pkg-006",
    name: "Carpeta tamano carta con broche",
    category: "Organizacion",
    brand: "Acco",
    unitPrice: 32,
    profiles: ["Oficina", "Estudiante", "Profesor"],
    needs: ["Organizacion", "Trabajo de oficina", "Material escolar"],
    educationLevels: ["Primaria", "Secundaria", "Bachillerato", "Universidad", "No aplica"],
    quality: ["Economica", "Estandar", "Sin preferencia"],
    usage: ["Diario", "Semanal"],
    seasons: ["Todo el año"],
    reasons: [
      "Mantiene documentos protegidos y facilita la clasificación.",
      "Es útil para carga documental ligera o frecuente.",
    ],
  },
  {
    id: "pkg-007",
    name: "Juego geometrico escolar",
    category: "Escritura",
    brand: "Maped",
    unitPrice: 18,
    profiles: ["Estudiante", "Profesor"],
    needs: ["Material escolar", "Regreso a clases", "Uso general"],
    educationLevels: ["Primaria", "Secundaria", "Bachillerato"],
    quality: ["Economica", "Estandar", "Sin preferencia"],
    usage: ["Semanal", "Ocasional"],
    seasons: ["Regreso a clases"],
    reasons: [
      "Cubre necesidades geométricas comunes en clase.",
      "Aumenta la completitud del paquete escolar.",
    ],
  },
  {
    id: "pkg-008",
    name: "Pegamento blanco escolar 125 g",
    category: "Manualidades",
    brand: "Resistol",
    unitPrice: 38.5,
    profiles: ["Estudiante", "Padre o madre de familia", "Artista"],
    needs: ["Manualidades", "Material escolar", "Regalo"],
    educationLevels: ["Preescolar", "Primaria", "Secundaria"],
    quality: ["Economica", "Estandar", "Sin preferencia"],
    usage: ["Semanal", "Ocasional"],
    seasons: ["Temporada de proyectos", "Todo el año"],
    reasons: [
      "Suma valor en actividades manuales y proyectos escolares.",
      "Es un complemento recurrente cuando ya hay papelería creativa.",
    ],
  },
  {
    id: "pkg-009",
    name: "Mochila ejecutiva ligera",
    category: "Mochilas y accesorios",
    brand: "Totto",
    unitPrice: 799,
    profiles: ["Estudiante", "Emprendedor", "Oficina", "Profesor"],
    needs: ["Regreso a clases", "Trabajo de oficina", "Uso general"],
    educationLevels: ["Universidad", "Posgrado", "No aplica"],
    quality: ["Premium", "Sin preferencia"],
    usage: ["Diario"],
    seasons: ["Regreso a clases", "Todo el año"],
    reasons: [
      "Agrega portabilidad cuando el cliente traslada materiales diario.",
      "Mejora la utilidad del paquete en movilidad.",
    ],
  },
  {
    id: "pkg-010",
    name: "Papel fotografico premium",
    category: "Impresion",
    brand: "HP",
    unitPrice: 245,
    profiles: ["Negocio", "Emprendedor", "Cliente general"],
    needs: ["Impresion", "Regalo", "Emprendimiento"],
    educationLevels: ["No aplica", "Universidad"],
    quality: ["Premium", "Sin preferencia"],
    usage: ["Ocasional", "Semanal"],
    seasons: ["Temporada alta", "Todo el año"],
    reasons: [
      "Ayuda a resolver materiales de presentación o venta.",
      "Eleva la percepción de calidad del entregable final.",
    ],
  },
  {
    id: "pkg-011",
    name: "Etiquetas adhesivas multiuso",
    category: "Oficina",
    brand: "Avery",
    unitPrice: 98,
    profiles: ["Negocio", "Oficina", "Emprendedor"],
    needs: ["Organizacion", "Trabajo de oficina", "Emprendimiento"],
    educationLevels: ["No aplica"],
    quality: ["Estandar", "Premium", "Sin preferencia"],
    usage: ["Diario", "Semanal"],
    seasons: ["Todo el año"],
    reasons: [
      "Facilita clasificación, empaquetado y control interno.",
      "Es muy útil para operación comercial y papelería administrativa.",
    ],
  },
  {
    id: "pkg-012",
    name: "Kit lettering y notas visuales",
    category: "Regalos",
    brand: "Stabilo",
    unitPrice: 319,
    profiles: ["Artista", "Profesor", "Cliente general"],
    needs: ["Regalo", "Dibujo y arte", "Organizacion"],
    educationLevels: ["Bachillerato", "Universidad", "No aplica"],
    quality: ["Premium", "Sin preferencia"],
    usage: ["Semanal", "Ocasional"],
    seasons: ["Dia del maestro", "Navidad", "Todo el año"],
    reasons: [
      "Encaja bien como paquete temático atractivo.",
      "Combina funcionalidad y presentación visual.",
    ],
  },
];

export const mockBasePackages = [
  {
    id: "base-1",
    name: "Kit regreso universitario",
    clientType: "Estudiante",
    mainNeed: "Regreso a clases",
    educationLevel: "Universidad",
    categories: ["Cuadernos", "Escritura", "Mochilas y accesorios"],
    qualityPreference: "Estandar",
    productsCount: 5,
    description: "Base enfocada en organización, escritura y movilidad para jornadas largas.",
  },
  {
    id: "base-2",
    name: "Paquete oficina productiva",
    clientType: "Oficina",
    mainNeed: "Trabajo de oficina",
    educationLevel: "No aplica",
    categories: ["Organizacion", "Oficina", "Impresion"],
    qualityPreference: "Premium",
    productsCount: 6,
    description: "Plantilla para equipos administrativos que requieren orden y reposición frecuente.",
  },
  {
    id: "base-3",
    name: "Set creativo familiar",
    clientType: "Padre o madre de familia",
    mainNeed: "Manualidades",
    educationLevel: "Primaria",
    categories: ["Manualidades", "Colores y dibujo", "Cuadernos"],
    qualityPreference: "Sin preferencia",
    productsCount: 7,
    description: "Base pensada para tareas, proyectos escolares y actividades en casa.",
  },
  {
    id: "base-4",
    name: "Bundle emprendedor visual",
    clientType: "Emprendedor",
    mainNeed: "Emprendimiento",
    educationLevel: "No aplica",
    categories: ["Oficina", "Organizacion", "Impresion"],
    qualityPreference: "Estandar",
    productsCount: 4,
    description: "Combinación para empaque, presentación y control de materiales.",
  },
];

export const recommendationCatalog = {
  categories: CATEGORY_OPTIONS,
  products: MOCK_PRODUCTS,
};

export function buildMockRecommendation(profile) {
  const normalizedBrands = (profile.preferredBrands || "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  const alreadyOwned = (profile.ownedProducts || "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);

  const candidates = MOCK_PRODUCTS.map((product) => {
    let score = 20;

    if (product.profiles.includes(profile.clientType)) score += 30;
    if (product.needs.includes(profile.mainNeed)) score += 24;
    if (profile.educationLevel && product.educationLevels.includes(profile.educationLevel)) score += 12;
    if (profile.qualityPreference && product.quality.includes(profile.qualityPreference)) score += 8;
    if (profile.usageFrequency && product.usage.includes(profile.usageFrequency)) score += 8;
    if (profile.categories.includes(product.category)) score += 14;
    if (normalizedBrands.includes(product.brand.toLowerCase())) score += 10;
    if (alreadyOwned.some((item) => product.name.toLowerCase().includes(item))) score -= 18;

    return {
      ...product,
      score,
    };
  })
    .filter((product) => product.score >= 40)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const recommendedProducts = candidates.map((product, index) => {
    const quantity = Math.max(1, Math.min(4, Math.round((product.score - 28) / 20)));
    return {
      id: product.id,
      name: product.name,
      category: product.category,
      brand: product.brand,
      quantity,
      unitPrice: product.unitPrice,
      totalPrice: Number((product.unitPrice * quantity).toFixed(2)),
      matchLevel: `${Math.min(98, product.score)}%`,
      reason:
        product.reasons[index % product.reasons.length] ||
        "Coincide con el perfil, la necesidad principal y la selección de categorías.",
    };
  });

  const fallbackProducts = [
    {
      id: "fallback-1",
      name: "Kit de escritura esencial",
      category: "Escritura",
      brand: normalizedBrands[0] ? normalizedBrands[0].toUpperCase() : "BIC",
      quantity: Math.max(1, Number(profile.peopleCount || 1)),
      unitPrice: 129,
      totalPrice: 129 * Math.max(1, Number(profile.peopleCount || 1)),
      matchLevel: "78%",
      reason: "Resuelve necesidades básicas cuando el perfil es amplio o mixto.",
    },
  ];

  const items = recommendedProducts.length > 0 ? recommendedProducts : fallbackProducts;
  const total = items.reduce((sum, item) => sum + item.totalPrice, 0);

  return {
    id: `rec-${Date.now()}`,
    packageName: `${profile.mainNeed} para ${profile.clientType}`.replace(/\s+/g, " ").trim(),
    clientType: profile.clientType,
    mainNeed: profile.mainNeed,
    description: `Selección sugerida para ${profile.clientType.toLowerCase()} con enfoque en ${profile.mainNeed.toLowerCase()} y categorías ${profile.categories.join(", ").toLowerCase()}.`,
    educationalLevel: profile.educationLevel,
    qualityPreference: profile.qualityPreference,
    items,
    totalPrice: Number(total.toFixed(2)),
    note:
      "Esta recomendación se generó según el perfil y las necesidades seleccionadas. Los precios son únicamente informativos.",
  };
}

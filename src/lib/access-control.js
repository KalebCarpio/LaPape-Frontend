export const MODULE_ROUTE_MAP = [
  { prefix: "/ventas", moduleKey: "ventas" },
  { prefix: "/pedidos", moduleKey: "pedidos" },
  { prefix: "/inventario", moduleKey: "inventario" },
  { prefix: "/categorias", moduleKey: "categorias" },
  { prefix: "/ofertas", moduleKey: "ofertas" },
  { prefix: "/clientes", moduleKey: "clientes" },
  { prefix: "/pronostico-comercial", moduleKey: "pronosticoComercial" },
  { prefix: "/reportes-ventas", moduleKey: "reportesVentas" },
  { prefix: "/bitacora-comercial", moduleKey: "bitacoraComercial" },
  { prefix: "/paquetes-personalizados", moduleKey: "paquetesPersonalizados" },
  { prefix: "/prediccion-demanda", moduleKey: "prediccionDemanda" },
  { prefix: "/alertas-inteligentes-inventario", moduleKey: "alertasInventario" },
  { prefix: "/monitoreo-bd", moduleKey: "monitoreo" },
  { prefix: "/respaldos", moduleKey: "respaldos" },
  { prefix: "/logs", moduleKey: "logs" },
  { prefix: "/usuarios", moduleKey: "usuarios" },
  { prefix: "/roles", moduleKey: "roles" },
  { prefix: "/configuracion-contenido", moduleKey: "configuracion" },
  { prefix: "/configuracion", moduleKey: "configuracion" },
  { prefix: "/perfil", moduleKey: "perfil" },
];

export const MODULE_NAV_CATALOG = [
  { key: "ventas", label: "Ventas", route: "/ventas", section: "Gestión comercial" },
  { key: "pedidos", label: "Pedidos", route: "/pedidos", section: "Gestión comercial" },
  { key: "inventario", label: "Inventario", route: "/inventario", section: "Gestión comercial" },
  { key: "categorias", label: "Categorías", route: "/categorias", section: "Gestión comercial" },
  { key: "ofertas", label: "Ofertas", route: "/ofertas", section: "Gestión comercial" },
  { key: "clientes", label: "Clientes", route: "/clientes", section: "Gestión comercial" },
  { key: "pronosticoComercial", label: "Pronóstico comercial", route: "/pronostico-comercial", section: "Gestión comercial" },
  { key: "reportesVentas", label: "Reportes de ventas", route: "/reportes-ventas", section: "Gestión comercial" },
  { key: "bitacoraComercial", label: "Bitácora comercial", route: "/bitacora-comercial", section: "Gestión comercial" },
  { key: "paquetesPersonalizados", label: "Paquetes personalizados", route: "/paquetes-personalizados", section: "Inteligencia de negocio" },
  { key: "prediccionDemanda", label: "Predicción de demanda", route: "/prediccion-demanda", section: "Inteligencia de negocio" },
  { key: "alertasInventario", label: "Alertas inteligentes", route: "/alertas-inteligentes-inventario", section: "Inteligencia de negocio" },
  { key: "monitoreo", label: "Monitoreo", route: "/monitoreo-bd", section: "Administración del sistema" },
  { key: "respaldos", label: "Respaldos", route: "/respaldos", section: "Administración del sistema" },
  { key: "logs", label: "Logs", route: "/logs", section: "Administración del sistema" },
  { key: "usuarios", label: "Usuarios", route: "/usuarios", section: "Seguridad" },
  { key: "roles", label: "Roles", route: "/roles", section: "Seguridad" },
  { key: "configuracion", label: "Configuración", route: "/configuracion", section: "Configuración" },
  { key: "perfil", label: "Perfil", route: "/perfil", section: "Perfil" },
];

export const ADMIN_NAV_SECTIONS = [
  {
    title: "Dashboard",
    items: [{ href: "/dueno", label: "Dashboard", moduleKey: null }],
  },
  ...Array.from(new Set(MODULE_NAV_CATALOG.map((item) => item.section))).map((sectionTitle) => ({
    title: sectionTitle,
    items: MODULE_NAV_CATALOG.filter((item) => item.section === sectionTitle).map((item) => ({
      href: item.route,
      label: item.label,
      moduleKey: item.key,
    })),
  })),
];

export function normalizeRole(role) {
  const normalized = String(role || "").trim().toUpperCase();
  if (normalized === "EMPLEADO") return "TRABAJADOR";
  return normalized;
}

export function roleLabel(role) {
  const normalized = normalizeRole(role);
  if (normalized === "DUENO") return "DUEÑO";
  if (normalized === "ADMIN") return "ADMIN";
  if (normalized === "TRABAJADOR") return "EMPLEADO";
  if (normalized === "CLIENTE") return "CLIENTE";
  return "VISITANTE";
}

export function canAccessModule(user, moduleKey, actionKey = "view") {
  const role = normalizeRole(user?.rol || user?.role);
  if (role === "DUENO") return true;
  if (!moduleKey) return Boolean(user);
  return Boolean(user?.moduleAccess?.[moduleKey]?.[actionKey]);
}

export function resolveModuleKeyFromPath(pathname) {
  const path = String(pathname || "");
  const match = MODULE_ROUTE_MAP.find((item) => path === item.prefix || path.startsWith(`${item.prefix}/`));
  return match?.moduleKey || null;
}

export function filterNavItemsByPermission(user, items) {
  return items.filter((item) => !item.moduleKey || canAccessModule(user, item.moduleKey, "view"));
}

function getAccessibleModuleNavItems(user) {
  return filterNavItemsByPermission(
    user,
    MODULE_NAV_CATALOG.map((item) => ({
      href: item.route,
      label: item.label,
      moduleKey: item.key,
      section: item.section,
    }))
  );
}

export function getAdminSectionsForUser(user) {
  const role = normalizeRole(user?.rol || user?.role);
  const accessibleItems = getAccessibleModuleNavItems(user);

  if (role === "TRABAJADOR") {
    return [
      {
        title: "Dashboard",
        items: [{ href: "/trabajador", label: "Inicio", moduleKey: null }],
      },
      ...Array.from(new Set(accessibleItems.map((item) => item.section)))
        .map((sectionTitle) => ({
          title: sectionTitle,
          items: accessibleItems
            .filter((item) => item.section === sectionTitle)
            .map(({ section, ...item }) => item),
        }))
        .filter((section) => section.items.length > 0),
    ];
  }

  return ADMIN_NAV_SECTIONS.map((section, index) => ({
    ...section,
    items: filterNavItemsByPermission(
      user,
      index === 0 ? [{ href: "/dueno", label: "Inicio", moduleKey: null }] : section.items
    ),
  })).filter((section) => section.items.length > 0);
}

export function getQuickActionsForUser(user) {
  const role = normalizeRole(user?.rol || user?.role);
  const accessibleItems = getAccessibleModuleNavItems(user).filter((item) => item.moduleKey !== "perfil");

  if (role === "DUENO" || role === "ADMIN") {
    return accessibleItems.slice(0, 5).map(({ section, ...item }) => item);
  }

  if (role === "TRABAJADOR") {
    return accessibleItems.map(({ section, ...item }) => item);
  }

  return [];
}

export function getHeaderNavItems(user) {
  const role = normalizeRole(user?.rol || user?.role);

  if (!role) {
    return [
      { href: "/catalogo#home-section", label: "Inicio" },
      { href: "/catalogo#catalog-section", label: "Catálogo" },
      { href: "/nosotros", label: "Nosotros" },
      { href: "/contacto", label: "Contacto" },
    ];
  }

  if (role === "CLIENTE") {
    return [
      { href: "/catalogo#home-section", label: "Inicio" },
      { href: "/catalogo#catalog-section", label: "Catálogo" },
      { href: "/perfil/pedidos", label: "Mis pedidos" },
      { href: "/cliente", label: "Mi cuenta" },
      { href: "/contacto", label: "Contacto" },
    ];
  }

  if (role === "TRABAJADOR") {
    return [
      { href: "/trabajador", label: "Inicio" },
      ...getAccessibleModuleNavItems(user).map(({ section, ...item }) => item),
    ].filter((item, index, list) => list.findIndex((candidate) => candidate.href === item.href) === index);
  }

  if (role === "ADMIN" || role === "DUENO") {
    const topLevel = filterNavItemsByPermission(user, [
      { href: "/dueno", label: "Inicio", moduleKey: null },
      { href: "/ventas", label: "Ventas", moduleKey: "ventas" },
      { href: "/inventario", label: "Inventario", moduleKey: "inventario" },
      { href: "/usuarios", label: "Usuarios", moduleKey: "usuarios" },
      { href: "/roles", label: "Roles", moduleKey: "roles" },
      { href: "/reportes-ventas", label: "Reportes", moduleKey: "reportesVentas" },
    ]);
    return topLevel;
  }

  return [];
}

export function getDashboardByRole(user) {
  const role = normalizeRole(user?.rol || user?.role);
  if (role === "DUENO" || role === "ADMIN") return "/dueno";
  if (role === "TRABAJADOR") return "/trabajador";
  if (role === "CLIENTE") return "/catalogo";
  return "/login";
}

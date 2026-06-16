// Deterministic mock data generator — no external services, 100% simulated.

// ---- Seeded RNG (mulberry32) so server & client render identical data ----
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(20260616);
const pick = <T>(arr: T[]): T => arr[Math.floor(rnd() * arr.length)];
const between = (a: number, b: number) => a + rnd() * (b - a);
const intBetween = (a: number, b: number) => Math.floor(between(a, b + 1));

// ---------------------------------------------------------------------------
export type Country = {
  code: "AR" | "BR" | "CO" | "MX" | "CL";
  name: string;
  site: string;
  flag: string;
  currency: string;
};

export const COUNTRIES: Country[] = [
  { code: "AR", name: "Argentina", site: "MLA", flag: "🇦🇷", currency: "ARS" },
  { code: "BR", name: "Brasil", site: "MLB", flag: "🇧🇷", currency: "BRL" },
  { code: "CO", name: "Colombia", site: "MCO", flag: "🇨🇴", currency: "COP" },
  { code: "MX", name: "México", site: "MLM", flag: "🇲🇽", currency: "MXN" },
  { code: "CL", name: "Chile", site: "MLC", flag: "🇨🇱", currency: "CLP" },
];

export const CATEGORIES = [
  "Electrónica",
  "Hogar y Cocina",
  "Deportes",
  "Belleza",
  "Juguetes",
  "Herramientas",
  "Informática",
  "Audio",
  "Salud",
  "Automotriz",
  "Mascotas",
  "Oficina",
];

const BRANDS = [
  "Anker", "Logitech", "Sony", "Bose", "JBL", "Xiaomi", "Samsung", "TP-Link",
  "Philips", "DeWalt", "Bosch", "Hamilton Beach", "Crest", "Instant Pot",
  "Nintendo", "Razer", "Corsair", "Echo", "Ring", "Fitbit",
];

const PRODUCT_TYPES = [
  "Auriculares Bluetooth", "Cargador rápido USB-C", "Teclado mecánico", "Mouse inalámbrico",
  "Parlante portátil", "Cámara de seguridad", "Smartwatch", "Robot aspiradora",
  "Cafetera express", "Set de cuchillos", "Taladro inalámbrico", "Cepillo eléctrico",
  "Webcam HD", "Hub USB", "Router WiFi 6", "Freidora de aire", "Monitor 27\"",
  "SSD 1TB", "Power bank 20000mAh", "Soporte para notebook",
];

export type ProductStatus = "publicado" | "importado" | "borrador" | "error" | "pausado";
export type SyncState = "ok" | "diferencia" | "error";

export type Product = {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: string;
  asin: string;
  amazonPrice: number;
  suggestedPrice: number;
  margin: number; // %
  stock: number;
  status: ProductStatus;
  countries: string[];
  rating: number;
  reviews: number;
  updatedAt: string;
  syncState: SyncState;
  color: string;
};

const CARD_COLORS = [
  "from-indigo-500 to-violet-500",
  "from-blue-500 to-cyan-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-rose-500 to-pink-500",
  "from-slate-600 to-slate-800",
  "from-fuchsia-500 to-purple-600",
];

function daysAgoISO(maxDays: number): string {
  const base = new Date("2026-06-16T14:30:00").getTime();
  const offset = rnd() * maxDays * 86400000;
  return new Date(base - offset).toISOString();
}

function genProducts(n: number): Product[] {
  const statuses: ProductStatus[] = ["publicado", "importado", "borrador", "error", "pausado"];
  const weights = [0.46, 0.24, 0.12, 0.07, 0.11];
  const out: Product[] = [];
  for (let i = 0; i < n; i++) {
    const brand = pick(BRANDS);
    const type = pick(PRODUCT_TYPES);
    const cat = pick(CATEGORIES);
    const amazonPrice = +between(9.99, 499.99).toFixed(2);
    const markup = between(1.25, 1.85);
    const suggestedPrice = +(amazonPrice * markup).toFixed(2);
    const commission = 0.13;
    const cost = amazonPrice * 1.05 + suggestedPrice * commission;
    const margin = +(((suggestedPrice - cost) / suggestedPrice) * 100).toFixed(1);
    // weighted status
    let r = rnd();
    let status: ProductStatus = "importado";
    for (let s = 0; s < statuses.length; s++) {
      if (r < weights[s]) { status = statuses[s]; break; }
      r -= weights[s];
    }
    const stock = status === "error" ? intBetween(0, 3) : intBetween(0, 240);
    const nCountries = intBetween(1, 4);
    const countries = [...COUNTRIES].sort(() => rnd() - 0.5).slice(0, nCountries).map((c) => c.code);
    const syncState: SyncState = margin < 8 ? "diferencia" : status === "error" ? "error" : stock === 0 ? "diferencia" : "ok";
    out.push({
      id: `P-${(10000 + i).toString()}`,
      sku: `AMZ-${brand.slice(0, 3).toUpperCase()}-${(1000 + i).toString()}`,
      name: `${brand} ${type} ${pick(["Pro", "Max", "2024", "Elite", "Lite", "Plus", "X"])}`,
      brand,
      category: cat,
      asin: `B0${intBetween(10, 99)}${pick(["CN", "ZX", "QR", "TY", "LM"])}${intBetween(1000, 9999)}`,
      amazonPrice,
      suggestedPrice,
      margin,
      stock,
      status,
      countries,
      rating: +between(3.6, 5).toFixed(1),
      reviews: intBetween(12, 9800),
      updatedAt: daysAgoISO(21),
      syncState,
      color: pick(CARD_COLORS),
    });
  }
  return out;
}

export const PRODUCTS: Product[] = genProducts(1000);

// ---- KPIs derived from products ----
export const KPIS = {
  imported: PRODUCTS.length,
  published: PRODUCTS.filter((p) => p.status === "publicado").length,
  active: PRODUCTS.filter((p) => p.status === "publicado" && p.stock > 0).length,
  errors: PRODUCTS.filter((p) => p.status === "error").length,
  paused: PRODUCTS.filter((p) => p.status === "pausado").length,
  noStock: PRODUCTS.filter((p) => p.stock === 0).length,
  lowMargin: PRODUCTS.filter((p) => p.margin < 8).length,
  avgMargin: +(PRODUCTS.reduce((a, p) => a + p.margin, 0) / PRODUCTS.length).toFixed(1),
  simulatedSales: 1284,
  revenue: 248930,
  estMargin: 61240,
};

// ---- Time series (mock) ----
export const PUB_SERIES = [320, 358, 402, 441, 470, 512, 548, 590, 612, 640, 668, 690];
export const SALES_SERIES = [42, 58, 51, 73, 88, 96, 84, 112, 128, 141, 133, 159];
export const PROFIT_SERIES = [3.2, 4.1, 3.8, 5.6, 6.9, 7.2, 6.4, 8.8, 9.6, 10.4, 9.9, 12.1];
export const MONTHS = ["Jul", "Ago", "Sep", "Oct", "Nov", "Dic", "Ene", "Feb", "Mar", "Abr", "May", "Jun"];

// ---- Publications ----
export type PubStatus = "activa" | "pausada" | "pendiente" | "error";
export type Publication = {
  id: string;
  mlId: string;
  productId: string;
  title: string;
  country: string;
  price: number;
  currency: string;
  stock: number;
  status: PubStatus;
  visits: number;
  sales: number;
  health: number;
  createdAt: string;
  category: string;
  errorMsg?: string;
};

function genPublications(): Publication[] {
  const published = PRODUCTS.filter((p) => p.status === "publicado" || p.status === "pausado" || p.status === "error");
  const out: Publication[] = [];
  let idx = 0;
  for (const p of published.slice(0, 460)) {
    const country = pick(COUNTRIES);
    let status: PubStatus = p.status === "error" ? "error" : p.status === "pausado" ? "pausada" : rnd() < 0.08 ? "pendiente" : "activa";
    out.push({
      id: `ML-${20000 + idx}`,
      mlId: `${country.site}${intBetween(100000000, 999999999)}`,
      productId: p.id,
      title: p.name,
      country: country.code,
      price: +(p.suggestedPrice * between(1, 1.2)).toFixed(2),
      currency: country.currency,
      stock: p.stock,
      status,
      visits: intBetween(40, 12000),
      sales: intBetween(0, 320),
      health: +between(status === "error" ? 0.2 : 0.7, 1).toFixed(2),
      createdAt: daysAgoISO(60),
      category: p.category,
      errorMsg: status === "error" ? pick([
        "Ficha técnica incompleta: falta atributo obligatorio 'Marca'",
        "Imagen principal con fondo no permitido",
        "Categoría no admite envío Mercado Envíos Full",
        "Precio fuera de rango permitido para la categoría",
        "Título excede límite de caracteres",
      ]) : undefined,
    });
    idx++;
  }
  return out;
}
export const PUBLICATIONS: Publication[] = genPublications();

// ---- Syncs ----
export type SyncRun = {
  id: string;
  startedAt: string;
  duration: string;
  type: "automática" | "manual";
  products: number;
  updated: number;
  diffs: number;
  errors: number;
  status: "exitoso" | "advertencia" | "error";
  trigger: string;
};

function genSyncs(): SyncRun[] {
  const out: SyncRun[] = [];
  for (let i = 0; i < 40; i++) {
    const errors = intBetween(0, 14);
    const diffs = intBetween(2, 60);
    const status = errors > 6 ? "error" : diffs > 25 ? "advertencia" : "exitoso";
    out.push({
      id: `SYNC-${5000 + i}`,
      startedAt: daysAgoISO(30),
      duration: `${intBetween(1, 9)}m ${intBetween(5, 59)}s`,
      type: rnd() < 0.8 ? "automática" : "manual",
      products: intBetween(820, 1000),
      updated: intBetween(120, 480),
      diffs,
      errors,
      status,
      trigger: pick(["Programada 03:00", "Programada 15:00", "Ejecución manual", "Webhook precio Amazon"]),
    });
  }
  return out.sort((a, b) => +new Date(b.startedAt) - +new Date(a.startedAt));
}
export const SYNCS: SyncRun[] = genSyncs();

// ---- Sales ----
export type SaleStatus = "pendiente" | "confirmado" | "entregado" | "cancelado";
export type Sale = {
  id: string;
  order: string;
  productId: string;
  product: string;
  country: string;
  price: number;
  currency: string;
  margin: number;
  status: SaleStatus;
  date: string;
  buyer: string;
};

const BUYERS = ["jmartinez", "comprador_ok", "tech.store22", "lucia_g", "rodri2024", "ventas_norte", "ana.perez", "elclubdelahome", "gamer_pro_arg", "casa.bella"];

function genSales(): Sale[] {
  const out: Sale[] = [];
  const statuses: SaleStatus[] = ["pendiente", "confirmado", "entregado", "cancelado"];
  for (let i = 0; i < 220; i++) {
    const p = pick(PRODUCTS.filter((x) => x.status === "publicado"));
    const country = pick(COUNTRIES);
    out.push({
      id: `S-${30000 + i}`,
      order: `${country.site}-${intBetween(2000000000, 2999999999)}`,
      productId: p.id,
      product: p.name,
      country: country.code,
      price: +(p.suggestedPrice * between(1, 1.15)).toFixed(2),
      currency: country.currency,
      margin: p.margin,
      status: pick(statuses),
      date: daysAgoISO(45),
      buyer: pick(BUYERS),
    });
  }
  return out.sort((a, b) => +new Date(b.date) - +new Date(a.date));
}
export const SALES: Sale[] = genSales();

// ---- Alerts ----
export type AlertSeverity = "crítica" | "media" | "baja" | "resuelta";
export type AlertType = "publicación" | "stock" | "precio" | "margen" | "sincronización";
export type Alert = {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  detail: string;
  productId?: string;
  createdAt: string;
  resolved: boolean;
};

function genAlerts(): Alert[] {
  const tpls: { type: AlertType; sev: AlertSeverity; title: (p: Product) => string; detail: (p: Product) => string }[] = [
    { type: "publicación", sev: "crítica", title: (p) => `Error de publicación en ${p.name}`, detail: () => "La publicación fue rechazada por Mercado Libre. Revisar ficha técnica e imágenes." },
    { type: "stock", sev: "media", title: (p) => `Sin stock: ${p.name}`, detail: () => "El producto quedó sin disponibilidad en Amazon. Publicaciones pausadas automáticamente." },
    { type: "precio", sev: "media", title: (p) => `Cambio brusco de precio en ${p.name}`, detail: (p) => `El precio Amazon subió un ${intBetween(18, 45)}% en las últimas 24h.` },
    { type: "margen", sev: "baja", title: (p) => `Margen bajo en ${p.name}`, detail: (p) => `Margen estimado de ${p.margin}%, por debajo del mínimo configurado (8%).` },
    { type: "sincronización", sev: "crítica", title: () => `Fallo en sincronización SYNC-${intBetween(5000, 5040)}`, detail: () => "La sincronización automática finalizó con errores. 9 productos no pudieron actualizarse." },
  ];
  const out: Alert[] = [];
  for (let i = 0; i < 48; i++) {
    const t = pick(tpls);
    const p = pick(PRODUCTS);
    const resolved = rnd() < 0.32;
    out.push({
      id: `A-${4000 + i}`,
      type: t.type,
      severity: resolved ? "resuelta" : t.sev,
      title: t.title(p),
      detail: t.detail(p),
      productId: p.id,
      createdAt: daysAgoISO(14),
      resolved,
    });
  }
  return out.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}
export const ALERTS: Alert[] = genAlerts();

// ---- Logs ----
export type LogType = "importación" | "sincronización" | "publicación" | "sistema" | "precio";
export type LogLevel = "info" | "success" | "warning" | "error";
export type LogEntry = {
  id: string;
  type: LogType;
  level: LogLevel;
  message: string;
  user: string;
  at: string;
};

function genLogs(): LogEntry[] {
  const msgs: Record<LogType, string[]> = {
    importación: ["Extracción Amazon Prime iniciada (categoría Electrónica)", "342 productos encontrados", "Producto importado correctamente", "ASIN no disponible en región", "Importación finalizada: 318 ok, 24 errores"],
    sincronización: ["Sync automática iniciada (03:00)", "Precios actualizados para 412 productos", "Diferencia de stock detectada", "Sync finalizada con advertencias", "Reintento de 9 productos con error"],
    publicación: ["Publicación creada en MLA", "Publicación pausada por falta de stock", "Publicación rechazada: ficha incompleta", "Republicación exitosa", "Actualización de precio en publicación"],
    precio: ["Regla de markup aplicada (1.55x)", "Precio recalculado por comisión ML", "Alerta de margen negativo", "Precio sincronizado con Amazon"],
    sistema: ["Usuario inició sesión", "Configuración de marketplace actualizada", "Regla de publicación modificada", "Backup de catálogo generado", "Token de Mercado Libre renovado"],
  };
  const levels: LogLevel[] = ["info", "success", "warning", "error"];
  const users = ["sistema", "f.tubio", "operador1", "analista_ml", "admin"];
  const out: LogEntry[] = [];
  const types = Object.keys(msgs) as LogType[];
  for (let i = 0; i < 120; i++) {
    const type = pick(types);
    out.push({
      id: `LOG-${7000 + i}`,
      type,
      level: pick(levels),
      message: pick(msgs[type]),
      user: pick(users),
      at: daysAgoISO(10),
    });
  }
  return out.sort((a, b) => +new Date(b.at) - +new Date(a.at));
}
export const LOGS: LogEntry[] = genLogs();

// ---- Users ----
export type Role = "Administrador" | "Operador" | "Analista";
export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: "activo" | "inactivo";
  lastActive: string;
  avatar: string;
};

export const USERS: User[] = [
  { id: "U-1", name: "Federico Tubío", email: "f.tubio@syncbridge.io", role: "Administrador", status: "activo", lastActive: daysAgoISO(0.01), avatar: "FT" },
  { id: "U-2", name: "Carla Méndez", email: "c.mendez@syncbridge.io", role: "Operador", status: "activo", lastActive: daysAgoISO(0.2), avatar: "CM" },
  { id: "U-3", name: "Diego Ramos", email: "d.ramos@syncbridge.io", role: "Operador", status: "activo", lastActive: daysAgoISO(1), avatar: "DR" },
  { id: "U-4", name: "Sofía Aguirre", email: "s.aguirre@syncbridge.io", role: "Analista", status: "activo", lastActive: daysAgoISO(0.5), avatar: "SA" },
  { id: "U-5", name: "Martín Ledesma", email: "m.ledesma@syncbridge.io", role: "Analista", status: "inactivo", lastActive: daysAgoISO(12), avatar: "ML" },
  { id: "U-6", name: "Valentina Rossi", email: "v.rossi@syncbridge.io", role: "Operador", status: "activo", lastActive: daysAgoISO(2), avatar: "VR" },
];

// ---- Helpers ----
export const getProduct = (id: string) => PRODUCTS.find((p) => p.id === id);
export const getPublication = (id: string) => PUBLICATIONS.find((p) => p.id === id);
export const getSync = (id: string) => SYNCS.find((s) => s.id === id);
export const getSale = (id: string) => SALES.find((s) => s.id === id);
export const getAlert = (id: string) => ALERTS.find((a) => a.id === id);
export const countryByCode = (code: string) => COUNTRIES.find((c) => c.code === code);

export const PRODUCT_HISTORY = [
  { at: daysAgoISO(0.3), action: "Precio actualizado", detail: "Precio ML ajustado de US$ 89.90 a US$ 94.50 por regla de markup", user: "sistema" },
  { at: daysAgoISO(1.2), action: "Stock sincronizado", detail: "Stock actualizado desde Amazon: 42 unidades", user: "sistema" },
  { at: daysAgoISO(3), action: "Publicado en Mercado Libre", detail: "Publicación creada en MLA · MLB", user: "c.mendez" },
  { at: daysAgoISO(5), action: "Producto editado", detail: "Título y categoría modificados manualmente", user: "f.tubio" },
  { at: daysAgoISO(8), action: "Importado desde Amazon", detail: "Producto extraído de Amazon Prime (Electrónica)", user: "sistema" },
];

# SyncBridge prototype — conventions for building pages

Stack: Next.js 14 App Router + TypeScript + Tailwind. All pages live under `app/(app)/...` and inherit `AppShell` (sidebar + topbar). Path alias `@/` → repo root. 100% visual mock, NO real APIs. Spanish UI copy.

## Import these (already built — DO NOT recreate)

### Components — `@/components/ui`
- `PageHeader({ title, subtitle?, actions?, breadcrumb? })` — breadcrumb is `{label, href?}[]`. Use at top of every page.
- `KpiCard({ label, value, icon?, delta?, deltaTone?, hint?, accent? })` — accent: "brand"|"green"|"amber"|"red"|"violet"|"cyan".
- `Card({ title?, subtitle?, action?, className?, children })` — white rounded card with optional header.
- `StatusBadge({ value })` — auto-colors known statuses (publicado, activa, error, pendiente, pausada, crítica, media, baja, resuelta, exitoso, advertencia, entregado, confirmado, cancelado, ok, diferencia, info, success, warning, activo, inactivo).
- `Badge({ tone, children, dot? })` — tone: green|amber|red|blue|violet|slate|cyan.
- `Thumb({ color, label, size? })` — mock product image (gradient w/ initials). color is a tailwind gradient string from product.color. size: sm|md|lg.
- `CountryChips({ codes })` — flag chips for ["AR","BR",...].
- `MockNotice({ children })` — small "Demo" pill.

### Charts — `@/components/Charts` (all `"use client"`)
- `LineChart({ series, labels?, color?, color2?, series2?, height?, fill? })`
- `BarChart({ data: {label,value}[], color?, height? })`
- `Donut({ segments: {label,value,color}[], size? })`
- `Sparkline({ data, color? })`
- `ProgressRing({ value, label?, size? })`

### Icons — `@/components/Icons` (all `({className?})=>JSX`, default w-5 h-5)
IconDashboard, IconBox, IconDownload, IconStore, IconSync, IconTag, IconChart, IconCart, IconReport, IconBell, IconSettings, IconList, IconSearch, IconChevron, IconChevronDown, IconPlus, IconCheck, IconAlert, IconEdit, IconHistory, IconExternal, IconFilter, IconUsers, IconShield, IconClock, IconDollar, IconTrendUp, IconLogout, IconMenu, IconX, IconPlay, IconPause, IconGlobe, IconDoc, IconStar, IconArrowRight, IconCpu.

### Formatters — `@/lib/format`
- `money(n, currency?)`, `compact(n)`, `pct(n, digits?)`, `relTime(iso)`, `dateFmt(iso)`, `dateTimeFmt(iso)`.

### Mock data — `@/lib/mock/data`
Exports: `PRODUCTS` (1000), `KPIS`, `PUBLICATIONS`, `SYNCS`, `SALES`, `ALERTS`, `LOGS`, `USERS`, `COUNTRIES`, `CATEGORIES`, `PUB_SERIES`, `SALES_SERIES`, `PROFIT_SERIES`, `MONTHS`, `PRODUCT_HISTORY`.
Helpers: `getProduct(id)`, `getPublication(id)`, `getSync(id)`, `getSale(id)`, `getAlert(id)`, `countryByCode(code)`.

Types & key fields:
- Product: id, sku, name, brand, category, asin, amazonPrice, suggestedPrice, margin(%), stock, status("publicado"|"importado"|"borrador"|"error"|"pausado"), countries(string[]), rating, reviews, updatedAt, syncState, color.
- Publication: id, mlId, productId, title, country, price, currency, stock, status("activa"|"pausada"|"pendiente"|"error"), visits, sales, health, createdAt, category, errorMsg?.
- SyncRun: id, startedAt, duration, type, products, updated, diffs, errors, status("exitoso"|"advertencia"|"error"), trigger.
- Sale: id, order, productId, product, country, price, currency, margin, status("pendiente"|"confirmado"|"entregado"|"cancelado"), date, buyer.
- Alert: id, type, severity("crítica"|"media"|"baja"|"resuelta"), title, detail, productId?, createdAt, resolved.
- LogEntry: id, type, level("info"|"success"|"warning"|"error"), message, user, at.
- User: id, name, email, role("Administrador"|"Operador"|"Analista"), status, lastActive, avatar.
- Country: code, name, site, flag, currency.

## Style rules
- Server components by default. Add `"use client"` ONLY when using useState/onClick/interactivity. Detail pages reading params can be server components.
- Buttons: classes `btn-primary`, `btn-secondary`, `btn-ghost`. Inputs: `input`. Labels: `label`. Card: `card`.
- Every page: `<PageHeader ... breadcrumb={[{label:"Inicio",href:"/"}, ...]} />` then content.
- Use `Link` from `next/link` for ALL navigation. Every button/action should route somewhere real in the prototype.
- Tables: `<table className="w-full text-sm">`, thead row `border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wide text-slate-500`, tbody `divide-y divide-slate-50`, rows `hover:bg-slate-50`. Wrap in `card overflow-hidden` and `overflow-x-auto`.
- Grids of KPIs: `grid grid-cols-2 gap-4 lg:grid-cols-4`.
- Premium/clean: rounded-2xl cards, whitespace, subtle rings/shadows, hover transitions.
- Dynamic route detail pages: `export default function X({ params }: { params: { id: string } })`. If id not found, render a simple "no encontrado" with link back.
- For client pages with interactivity (wizards, mark-resolved, run-sync), use local useState to simulate; show toasts/inline state changes. No real persistence needed.

Keep copy in Spanish, realistic and enterprise. Make it visually rich.

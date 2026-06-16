export function money(n: number, currency = "USD"): string {
  const symbol = currency === "USD" ? "US$" : currency === "ARS" ? "$" : currency === "BRL" ? "R$" : "$";
  return `${symbol} ${n.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function compact(n: number): string {
  if (Math.abs(n) >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (Math.abs(n) >= 1_000) return (n / 1_000).toFixed(1) + "k";
  return n.toString();
}

export function pct(n: number, digits = 1): string {
  return `${n.toFixed(digits)}%`;
}

export function relTime(iso: string): string {
  const d = new Date(iso).getTime();
  const now = new Date("2026-06-16T14:30:00").getTime();
  const diff = Math.round((now - d) / 60000); // minutes
  if (diff < 1) return "hace instantes";
  if (diff < 60) return `hace ${diff} min`;
  const h = Math.round(diff / 60);
  if (h < 24) return `hace ${h} h`;
  const days = Math.round(h / 24);
  if (days < 30) return `hace ${days} d`;
  return new Date(iso).toLocaleDateString("es-AR");
}

export function dateFmt(iso: string): string {
  return new Date(iso).toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function dateTimeFmt(iso: string): string {
  return new Date(iso).toLocaleString("es-AR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

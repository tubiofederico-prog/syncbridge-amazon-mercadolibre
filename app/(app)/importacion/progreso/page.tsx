"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PageHeader, Card, Badge, StatusBadge, MockNotice } from "@/components/ui";
import { ProgressRing } from "@/components/Charts";
import { IconBox, IconCheck, IconAlert, IconClock, IconPause, IconX, IconArrowRight, IconCpu } from "@/components/Icons";

const TARGET_FOUND = 342;
const TARGET_PROCESSED = 318;
const TARGET_ERRORS = 24;

const SAMPLE_LINES = [
  "Conectando con Amazon Prime (región MLA)…",
  "Aplicando filtros: solo Prime · imágenes ON",
  "Procesando ASIN B08CN1XYZ4 ✓ Auriculares Bluetooth Pro",
  "Procesando ASIN B092QR3318 ✓ Cargador rápido USB-C Max",
  "Mapeando categoría → Electrónica",
  "Descargando imágenes (4 de 4) ✓",
  "Procesando ASIN B047LM2290 ✗ ASIN no disponible en región",
  "Procesando ASIN B055TY9921 ✓ Parlante portátil Elite",
  "Calculando precio ML (markup 1.55x)…",
  "Procesando ASIN B071ZX4410 ✓ Smartwatch 2024",
  "Detectado duplicado: SKU AMZ-SON-1042 (omitido)",
  "Procesando ASIN B083CN7782 ✓ Robot aspiradora Plus",
  "Validando ficha técnica…",
  "Procesando ASIN B099LM1188 ✗ Imagen principal inválida",
];

export default function ProgresoPage() {
  const [progress, setProgress] = useState(12);
  const [found, setFound] = useState(40);
  const [processed, setProcessed] = useState(22);
  const [errors, setErrors] = useState(2);
  const [paused, setPaused] = useState(false);
  const [logs, setLogs] = useState<{ id: number; text: string; err: boolean }[]>([
    { id: 0, text: SAMPLE_LINES[0], err: false },
  ]);
  const logIdx = useRef(1);
  const logEnd = useRef<HTMLDivElement>(null);

  const done = progress >= 100;

  useEffect(() => {
    if (done || paused) return;
    const t = setInterval(() => {
      setProgress((p) => {
        const next = Math.min(100, p + Math.random() * 6 + 2);
        const frac = next / 100;
        setFound(Math.round(40 + (TARGET_FOUND - 40) * frac));
        setProcessed(Math.round(22 + (TARGET_PROCESSED - 22) * frac));
        setErrors(Math.round(2 + (TARGET_ERRORS - 2) * frac));
        return next;
      });
      setLogs((prev) => {
        const line = SAMPLE_LINES[logIdx.current % SAMPLE_LINES.length];
        logIdx.current++;
        const entry = { id: logIdx.current, text: line, err: line.includes("✗") };
        return [...prev.slice(-40), entry];
      });
    }, 700);
    return () => clearInterval(t);
  }, [done, paused]);

  useEffect(() => {
    logEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const pctNum = Math.round(progress);
  const etaSec = Math.max(0, Math.round((100 - progress) * 1.4));
  const eta = done ? "—" : `${Math.floor(etaSec / 60)}m ${etaSec % 60}s`;

  return (
    <div>
      <PageHeader
        title="Importación en progreso"
        subtitle="IMP-2042 · Amazon Prime · Electrónica, Audio"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Importación", href: "/importacion" }, { label: "Progreso" }]}
        actions={<MockNotice>simulación en vivo</MockNotice>}
      />

      {done && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-5">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-emerald-500 text-white"><IconCheck className="h-6 w-6" /></span>
            <div>
              <p className="font-semibold text-emerald-900">Extracción completada</p>
              <p className="text-sm text-emerald-700">{TARGET_PROCESSED} productos procesados · {TARGET_ERRORS} errores</p>
            </div>
          </div>
          <Link href="/importacion/resultados" className="btn-primary"><IconArrowRight className="h-4 w-4" /> Ver resultados</Link>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Ring + counters */}
        <Card title="Estado de extracción" className="lg:col-span-1">
          <div className="flex flex-col items-center gap-4 p-6">
            <ProgressRing value={pctNum} size={150} label={done ? "completado" : paused ? "en pausa" : "extrayendo"} />
            <div className="flex items-center gap-2">
              {done ? <StatusBadge value="exitoso" /> : paused ? <Badge tone="amber" dot>En pausa</Badge> : <Badge tone="cyan" dot>Procesando…</Badge>}
              <Badge tone="slate"><IconCpu className="mr-1 inline h-3 w-3" /> motor v2.4</Badge>
            </div>
            {!done && (
              <div className="flex w-full gap-2">
                <button onClick={() => setPaused((p) => !p)} className="btn-secondary flex-1 justify-center">
                  <IconPause className="h-4 w-4" /> {paused ? "Reanudar" : "Pausar"}
                </button>
                <Link href="/importacion" className="btn-ghost flex-1 justify-center text-rose-600">
                  <IconX className="h-4 w-4" /> Cancelar
                </Link>
              </div>
            )}
          </div>
        </Card>

        {/* Counters */}
        <div className="grid grid-cols-2 gap-4 lg:col-span-2 lg:grid-cols-2">
          <Counter icon={<IconBox className="h-5 w-5" />} accent="from-brand-500 to-violet-500" label="Productos encontrados" value={found} />
          <Counter icon={<IconCheck className="h-5 w-5" />} accent="from-emerald-500 to-teal-500" label="Procesados" value={processed} />
          <Counter icon={<IconAlert className="h-5 w-5" />} accent="from-rose-500 to-pink-500" label="Errores" value={errors} />
          <Counter icon={<IconClock className="h-5 w-5" />} accent="from-cyan-500 to-blue-500" label="Tiempo restante" value={eta} isText />
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-6">
        <Card>
          <div className="p-5">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium text-navy-900">Avance general</span>
              <span className="font-semibold text-brand-600">{pctNum}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand-500 to-violet-500 transition-all duration-500"
                style={{ width: `${pctNum}%` }}
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Live log */}
      <div className="mt-6">
        <Card title="Registro en vivo" subtitle="Eventos del motor de extracción">
          <div className="m-5 h-64 overflow-y-auto rounded-xl bg-navy-900 p-4 font-mono text-xs leading-relaxed text-slate-300">
            {logs.map((l) => (
              <div key={l.id} className="flex gap-2">
                <span className="shrink-0 text-slate-500">›</span>
                <span className={l.err ? "text-rose-400" : l.text.includes("✓") ? "text-emerald-300" : "text-slate-300"}>{l.text}</span>
              </div>
            ))}
            {!done && !paused && <div className="mt-1 inline-block h-3 w-2 animate-pulse bg-emerald-400" />}
            <div ref={logEnd} />
          </div>
        </Card>
      </div>
    </div>
  );
}

function Counter({ icon, accent, label, value, isText }: { icon: React.ReactNode; accent: string; label: string; value: number | string; isText?: boolean }) {
  return (
    <div className="card p-5">
      <div className={`mb-3 grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br ${accent} text-white shadow-sm`}>{icon}</div>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums text-navy-900">{isText ? value : (value as number).toLocaleString("es-AR")}</p>
    </div>
  );
}

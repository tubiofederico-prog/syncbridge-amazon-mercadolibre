"use client";
import React from "react";

// Lightweight pure-SVG charts (no external deps) — all data mocked.

export function LineChart({ series, labels, height = 180, color = "#6366f1", fill = true, area2, color2 = "#10b981", series2 }: {
  series: number[]; labels?: string[]; height?: number; color?: string; fill?: boolean; area2?: boolean; color2?: string; series2?: number[];
}) {
  const w = 600;
  const h = height;
  const pad = 24;
  const all = series2 ? [...series, ...series2] : series;
  const max = Math.max(...all) * 1.1;
  const min = Math.min(...all, 0);
  const x = (i: number, len: number) => pad + (i * (w - pad * 2)) / (len - 1);
  const y = (v: number) => h - pad - ((v - min) / (max - min || 1)) * (h - pad * 2);
  const path = (s: number[]) => s.map((v, i) => `${i === 0 ? "M" : "L"} ${x(i, s.length)} ${y(v)}`).join(" ");
  const areaPath = (s: number[]) => `${path(s)} L ${x(s.length - 1, s.length)} ${h - pad} L ${x(0, s.length)} ${h - pad} Z`;
  const gid = `g-${color.replace("#", "")}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height }}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
        <line key={t} x1={pad} x2={w - pad} y1={pad + t * (h - pad * 2)} y2={pad + t * (h - pad * 2)} stroke="#eef1f6" strokeWidth={1} />
      ))}
      {fill && <path d={areaPath(series)} fill={`url(#${gid})`} />}
      {series2 && <path d={path(series2)} fill="none" stroke={color2} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />}
      <path d={path(series)} fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      {series.map((v, i) => (
        <circle key={i} cx={x(i, series.length)} cy={y(v)} r={2.6} fill="#fff" stroke={color} strokeWidth={2} />
      ))}
      {labels && labels.map((l, i) => (
        <text key={i} x={x(i, labels.length)} y={h - 6} textAnchor="middle" fontSize="10" fill="#94a3b8">{l}</text>
      ))}
    </svg>
  );
}

export function BarChart({ data, height = 180, color = "#6366f1" }: { data: { label: string; value: number }[]; height?: number; color?: string }) {
  const w = 600;
  const h = height;
  const pad = 28;
  const max = Math.max(...data.map((d) => d.value)) * 1.15;
  const bw = (w - pad * 2) / data.length;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height }}>
      {[0, 0.5, 1].map((t) => (
        <line key={t} x1={pad} x2={w - pad} y1={pad + t * (h - pad * 2)} y2={pad + t * (h - pad * 2)} stroke="#eef1f6" />
      ))}
      {data.map((d, i) => {
        const bh = ((d.value / max) * (h - pad * 2));
        const x = pad + i * bw + bw * 0.2;
        return (
          <g key={i}>
            <rect x={x} y={h - pad - bh} width={bw * 0.6} height={bh} rx={4} fill={color} opacity={0.85} />
            <text x={x + bw * 0.3} y={h - 8} textAnchor="middle" fontSize="9.5" fill="#94a3b8">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function Donut({ segments, size = 160, thickness = 22 }: { segments: { label: string; value: number; color: string }[]; size?: number; thickness?: number }) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex items-center gap-5">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        {segments.map((s, i) => {
          const len = (s.value / total) * c;
          const el = (
            <circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={s.color} strokeWidth={thickness} strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} strokeLinecap="butt" />
          );
          offset += len;
          return el;
        })}
      </svg>
      <div className="space-y-2">
        {segments.map((s, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <span className="h-3 w-3 rounded-sm" style={{ background: s.color }} />
            <span className="text-slate-600">{s.label}</span>
            <span className="ml-auto font-semibold text-navy-900">{Math.round((s.value / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Sparkline({ data, color = "#6366f1", width = 90, height = 30 }: { data: number[]; color?: string; width?: number; height?: number }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const x = (i: number) => (i * width) / (data.length - 1);
  const y = (v: number) => height - ((v - min) / (max - min || 1)) * height;
  const d = data.map((v, i) => `${i === 0 ? "M" : "L"} ${x(i)} ${y(v)}`).join(" ");
  return (
    <svg width={width} height={height} className="overflow-visible">
      <path d={d} fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ProgressRing({ value, size = 120, label }: { value: number; size?: number; label?: string }) {
  const thickness = 12;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const len = (value / 100) * c;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#eef1f6" strokeWidth={thickness} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#6366f1" strokeWidth={thickness} strokeDasharray={`${len} ${c - len}`} strokeLinecap="round" />
      </svg>
      <div className="absolute text-center">
        <div className="text-xl font-bold text-navy-900">{value}%</div>
        {label && <div className="text-[10px] text-slate-400">{label}</div>}
      </div>
    </div>
  );
}

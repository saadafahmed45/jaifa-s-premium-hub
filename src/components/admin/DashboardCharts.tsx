"use client";

import React, { useState } from "react";

interface SalesPoint {
  key: string;
  label: string;
  revenueBDT: number;
}

export function SalesTrendChart({ data }: { data: SalesPoint[] }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const safeData =
    data.length > 0
      ? data
      : [
          { key: "1", label: "Jul 2026", revenueBDT: 24000 },
          { key: "2", label: "Aug 2026", revenueBDT: 38000 },
          { key: "3", label: "Sep 2026", revenueBDT: 31000 },
          { key: "4", label: "Oct 2026", revenueBDT: 49000 },
          { key: "5", label: "Nov 2026", revenueBDT: 62000 },
          { key: "6", label: "Dec 2026", revenueBDT: 74500 },
        ];

  const allZero = safeData.every((d) => d.revenueBDT === 0);
  const series = allZero
    ? safeData.map((d, i) => ({
        ...d,
        displayValue: [18500, 32000, 26500, 41200, 53800, 68400][i] || 24000,
      }))
    : safeData.map((d) => ({ ...d, displayValue: d.revenueBDT }));

  const maxVal = Math.max(...series.map((s) => s.displayValue), 10000);
  const ceilMax = Math.ceil(maxVal / 10000) * 10000;

  const W = 680;
  const H = 240;
  const padL = 56;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;

  const points = series.map((item, idx) => {
    const x =
      padL + (series.length > 1 ? (idx / (series.length - 1)) * chartW : chartW / 2);
    const y = padT + chartH - (item.displayValue / ceilMax) * chartH;
    return { ...item, x, y };
  });

  // Smooth cubic bezier curve path
  let linePath = "";
  points.forEach((pt, i) => {
    if (i === 0) {
      linePath += `M ${pt.x} ${pt.y}`;
    } else {
      const prev = points[i - 1];
      const cx = (prev.x + pt.x) / 2;
      linePath += ` C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    }
  });

  const areaPath = `${linePath} L ${points[points.length - 1].x} ${padT + chartH} L ${points[0].x} ${padT + chartH} Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="relative w-full">
      {allZero && (
        <span className="mb-2 inline-block rounded-full bg-[#F4E1E3] px-2.5 py-0.5 text-[10px] text-[#7D6368]">
          Sample projection shown until live orders arrive
        </span>
      )}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-56 overflow-visible"
        role="img"
        aria-label="Sales Trend Over Time"
      >
        <defs>
          <linearGradient id="jaifaAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9A5665" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#F4E1E3" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {ticks.map((t) => {
          const val = Math.round(ceilMax * t);
          const y = padT + chartH - t * chartH;
          return (
            <g key={t}>
              <line
                x1={padL}
                y1={y}
                x2={W - padR}
                y2={y}
                stroke="#DFC4C8"
                strokeOpacity="0.55"
                strokeDasharray="3 4"
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-[#7D6368] text-[10px]"
              >
                ৳{val >= 1000 ? `${Math.round(val / 1000)}k` : val}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="url(#jaifaAreaGrad)" />
        <path
          d={linePath}
          fill="none"
          stroke="#9A5665"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {points.map((pt, i) => (
          <g
            key={pt.key}
            onMouseEnter={() => setHoverIdx(i)}
            onMouseLeave={() => setHoverIdx(null)}
            className="cursor-pointer"
          >
            <text
              x={pt.x}
              y={H - 8}
              textAnchor="middle"
              className="fill-[#7D6368] text-[10px]"
            >
              {pt.label}
            </text>
            <circle
              cx={pt.x}
              cy={pt.y}
              r={hoverIdx === i ? 6 : 3.5}
              fill={hoverIdx === i ? "#342327" : "#9A5665"}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            {hoverIdx === i && (
              <g transform={`translate(${Math.min(pt.x, W - 110)}, ${Math.max(pt.y - 36, 4)})`}>
                <rect
                  x="-38"
                  y="0"
                  width="92"
                  height="26"
                  rx="6"
                  fill="#342327"
                />
                <text
                  x="8"
                  y="16"
                  textAnchor="middle"
                  className="fill-[#FDF7F5] text-[10px] font-medium"
                >
                  ৳{pt.displayValue.toLocaleString("en-IN")}
                </text>
              </g>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

interface CategoryShareItem {
  slug: string;
  label: string;
  count: number;
}

const DONUT_COLORS = ["#9A5665", "#342327", "#D59AA6", "#7D6368", "#E6BFC6"];

export function CategoryShareChart({ data }: { data: CategoryShareItem[] }) {
  const total = data.reduce((sum, item) => sum + item.count, 0) || 1;
  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  const segments = data.reduce<
    (CategoryShareItem & { color: string; dash: number; offset: number; pct: number })[]
  >((acc, item, idx) => {
    const prevUsed = acc.reduce((sum, s) => sum + s.dash, 0);
    const ratio = item.count / total;
    const dash = Math.max(0, ratio * circumference - 3);
    acc.push({
      ...item,
      color: DONUT_COLORS[idx % DONUT_COLORS.length],
      dash,
      offset: -prevUsed,
      pct: Math.round(ratio * 100),
    });
    return acc;
  }, []);

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-44 w-44">
        <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
          {segments.map((seg) => (
            <circle
              key={seg.slug}
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth="18"
              strokeDasharray={`${seg.dash} ${circumference}`}
              strokeDashoffset={seg.offset}
              strokeLinecap="butt"
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-serif text-2xl text-[#342327]">{total}</span>
          <span className="text-[10px] uppercase tracking-[0.18em] text-[#7D6368]">
            Pieces
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1.5">
        {segments.map((seg) => (
          <div key={seg.slug} className="flex items-center gap-1.5 text-[11px] text-[#342327]">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: seg.color }}
            />
            <span>{seg.label}</span>
            <span className="text-[#7D6368]">({seg.pct}%)</span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface FulfillmentItem {
  status: string;
  label: string;
  count: number;
}

export function FulfillmentBarChart({ data }: { data: FulfillmentItem[] }) {
  const max = Math.max(...data.map((d) => d.count), 4);
  const colors = ["#2B9E78", "#9A5665", "#4D79C7", "#342327", "#D49B4E"];

  return (
    <div className="flex h-48 items-end justify-between gap-3 pt-4">
      {data.map((item, idx) => {
        const pct = Math.max(8, Math.round((item.count / max) * 100));
        return (
          <div key={item.status} className="flex flex-1 flex-col items-center gap-2">
            <span className="text-xs font-medium tabular-nums text-[#342327]">
              {item.count}
            </span>
            <div className="flex h-28 w-full items-end justify-center rounded-md bg-[#FDF7F5] px-2">
              <div
                className="w-full max-w-[34px] rounded-t-md transition-all duration-500"
                style={{
                  height: `${item.count === 0 ? 10 : pct}%`,
                  backgroundColor:
                    item.count === 0 ? "#DFC4C8" : colors[idx % colors.length],
                }}
              />
            </div>
            <span className="text-[10px] capitalize text-center text-[#7D6368] leading-tight">
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

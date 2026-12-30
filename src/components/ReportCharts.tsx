import { useState } from 'react';
import type { BusinessPlanReport } from '../types/report';

export function MarketSizingChart({ report }: { report: BusinessPlanReport }) {
  const items = report.marketAnalysis.marketSizing;
  if (!items.length) return null;
  const maxVal = Math.max(...items.map((i) => i.valueBillions), 1);
  const fills = ['#1B3B6F', '#4A6FA5', '#8B6A3E'];

  return (
    <figure className="my-7 border-y border-[#E6E1D7] py-6 print-avoid-break">
      <figcaption className="mb-4 font-mono text-[11px] tracking-[0.06em] text-[#6B655D]">
        FIG. 1 — ADDRESSABLE MARKET FUNNEL (TAM / SAM / SOM)
      </figcaption>
      <div className="space-y-4">
        {items.map((item, idx) => {
          const pct = Math.max(6, (item.valueBillions / maxVal) * 100);
          return (
            <div key={item.tier} className="grid grid-cols-1 gap-2 sm:grid-cols-[240px_1fr_88px] sm:items-center sm:gap-4">
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-[11.5px] font-medium text-[#1B3B6F] shrink-0">
                  {item.tier}
                </span>
                <span className="text-[12.5px] leading-[1.35] text-[#4B4640]">{item.label}</span>
              </div>
              <div className="h-6 w-full bg-[#EDE9E0]">
                <div
                  className="h-full transition-all duration-300"
                  style={{ width: `${pct}%`, backgroundColor: fills[idx % fills.length] }}
                />
              </div>
              <div className="font-mono text-[12.5px] font-medium text-[#181615] tabular-nums sm:text-right">
                {item.displayValue}
              </div>
            </div>
          );
        })}
      </div>
    </figure>
  );
}

export function PositioningMatrixChart({ report }: { report: BusinessPlanReport }) {
  const competitors = report.competitiveLandscape.competitors;
  const [hovered, setHovered] = useState<string | null>(null);
  if (!competitors.length) return null;

  const w = 680;
  const h = 320;
  const padL = 56;
  const padR = 32;
  const padT = 26;
  const padB = 46;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const active = competitors.find((c) => c.name === hovered);

  return (
    <figure className="my-7 border-y border-[#E6E1D7] py-6 print-avoid-break">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <figcaption className="font-mono text-[11px] tracking-[0.06em] text-[#6B655D]">
          FIG. 2 — COMPETITIVE POSITIONING MATRIX
        </figcaption>
        <div className="flex items-center gap-4 text-[11.5px] text-[#6B655D]">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#1B3B6F]" aria-hidden="true" />
            Subject Business
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#8B6A3E]" aria-hidden="true" />
            Peer Benchmark
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-auto bg-[#FCFBFA] border border-[#E6E1D7]"
        role="img"
        aria-label="Competitive positioning scatter plot"
      >
        {/* Quadrant hairlines */}
        <line
          x1={padL + plotW / 2}
          y1={padT}
          x2={padL + plotW / 2}
          y2={padT + plotH}
          stroke="#D8D1C5"
          strokeDasharray="4 4"
        />
        <line
          x1={padL}
          y1={padT + plotH / 2}
          x2={padL + plotW}
          y2={padT + plotH / 2}
          stroke="#D8D1C5"
          strokeDasharray="4 4"
        />

        {/* Plot border */}
        <rect x={padL} y={padT} width={plotW} height={plotH} fill="none" stroke="#D8D1C5" strokeWidth="1" />

        {/* Quadrant corner labels */}
        <text x={padL + 10} y={padT + 16} fontSize="10" fill="#6B655D" fontFamily="IBM Plex Mono, monospace">
          Specialist Craft
        </text>
        <text
          x={padL + plotW - 10}
          y={padT + 16}
          textAnchor="end"
          fontSize="10"
          fill="#6B655D"
          fontFamily="IBM Plex Mono, monospace"
        >
          Category Leaders
        </text>
        <text
          x={padL + 10}
          y={padT + plotH - 10}
          fontSize="10"
          fill="#6B655D"
          fontFamily="IBM Plex Mono, monospace"
        >
          Niche / Local
        </text>
        <text
          x={padL + plotW - 10}
          y={padT + plotH - 10}
          textAnchor="end"
          fontSize="10"
          fill="#6B655D"
          fontFamily="IBM Plex Mono, monospace"
        >
          Mass / Value
        </text>

        {/* Axis labels */}
        <text
          x={padL + plotW / 2}
          y={h - 14}
          textAnchor="middle"
          fontSize="11.5"
          fill="#4B4640"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          {report.competitiveLandscape.axisXLabel}
        </text>
        <text
          x={18}
          y={padT + plotH / 2}
          textAnchor="middle"
          fontSize="11.5"
          fill="#4B4640"
          fontFamily="Plus Jakarta Sans, sans-serif"
          transform={`rotate(-90 18 ${padT + plotH / 2})`}
        >
          {report.competitiveLandscape.axisYLabel.replace(/→/g, '').trim()}
        </text>

        {/* Points */}
        {competitors.map((c) => {
          const cx = padL + (c.positionX / 100) * plotW;
          const cy = padT + plotH - (c.positionY / 100) * plotH;
          const isHovered = hovered === c.name;
          const r = c.isSubject ? 8.5 : Math.max(5.5, Math.min(11, 5 + c.marketSharePct * 0.14));
          const alignEnd = cx > padL + plotW * 0.68;

          return (
            <g
              key={c.name}
              className="cursor-pointer"
              onMouseEnter={() => setHovered(c.name)}
              onMouseLeave={() => setHovered(null)}
            >
              {c.isSubject && (
                <circle cx={cx} cy={cy} r={r + 5} fill="none" stroke="#1B3B6F" strokeOpacity="0.35" strokeWidth="1.5" />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={isHovered ? r + 1.5 : r}
                fill={c.isSubject ? '#1B3B6F' : '#8B6A3E'}
                fillOpacity={isHovered ? 1 : 0.88}
              />
              <text
                x={alignEnd ? cx - r - 7 : cx + r + 7}
                y={cy + 4}
                textAnchor={alignEnd ? 'end' : 'start'}
                fontSize={c.isSubject ? '11.5' : '10.5'}
                fontWeight={c.isSubject || isHovered ? '600' : '400'}
                fill={c.isSubject ? '#1B3B6F' : '#181615'}
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {c.name}
              </text>
            </g>
          );
        })}
      </svg>

      {active && (
        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 text-[12.5px] text-[#4B4640]">
          <span>
            <strong className="text-[#181615]">{active.name}</strong> · {active.pricingModel} · {active.differentiator}
          </span>
          <span className="font-mono text-[11.5px] text-[#1B3B6F] tabular-nums">
            Est. share: {active.marketSharePct.toFixed(1)}%
          </span>
        </div>
      )}
    </figure>
  );
}

export function GrowthImpactChart({ report }: { report: BusinessPlanReport }) {
  const items = report.growthStrategy.initiatives;
  if (!items.length) return null;

  return (
    <figure className="my-7 border-y border-[#E6E1D7] py-6 print-avoid-break">
      <figcaption className="mb-4 font-mono text-[11px] tracking-[0.06em] text-[#6B655D]">
        FIG. 3 — GROWTH INITIATIVE IMPACT INDEX (RELATIVE PRIORITY 0–100)
      </figcaption>
      <div className="space-y-3.5">
        {items.map((init, idx) => (
          <div key={init.title} className="grid grid-cols-1 gap-1.5 sm:grid-cols-[240px_1fr_52px] sm:items-center sm:gap-4">
            <div className="text-[12.5px] text-[#181615] truncate">
              <span className="mr-2 font-mono text-[11px] text-[#6B655D]">0{init.rank}</span>
              {init.title}
            </div>
            <div className="h-3.5 w-full bg-[#EDE9E0]">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${Math.max(10, Math.min(100, init.impactScore))}%`,
                  backgroundColor: idx === 0 ? '#1B3B6F' : '#4A6FA5',
                }}
              />
            </div>
            <div className="font-mono text-[12px] font-medium text-[#181615] tabular-nums sm:text-right">
              {Math.round(init.impactScore)}
            </div>
          </div>
        ))}
      </div>
    </figure>
  );
}

export function RevenueProjectionChart({ report }: { report: BusinessPlanReport }) {
  const rows = report.financialFramework.projections;
  if (!rows.length) return null;

  const maxVal = Math.max(...rows.map((r) => Math.max(r.conservativeM, r.baseM, r.upsideM)), 1);
  const w = 680;
  const h = 260;
  const padL = 56;
  const padR = 24;
  const padT = 36;
  const padB = 40;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const slotW = plotW / rows.length;

  return (
    <figure className="my-7 border-y border-[#E6E1D7] py-6 print-avoid-break">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <figcaption className="font-mono text-[11px] tracking-[0.06em] text-[#6B655D]">
          FIG. 4 — THREE-YEAR REVENUE SCENARIOS ({report.financialFramework.currencyLabel} {report.financialFramework.unitLabel.toUpperCase()})
        </figcaption>
        <div className="flex items-center gap-4 text-[11.5px] text-[#6B655D]">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 bg-[#C7C0B3]" aria-hidden="true" />
            Conservative
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 bg-[#1B3B6F]" aria-hidden="true" />
            Base Case
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 bg-[#8B6A3E]" aria-hidden="true" />
            Upside
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-auto"
        role="img"
        aria-label="Three-year revenue projection bar chart"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
          const y = padT + plotH - frac * plotH;
          return (
            <g key={frac}>
              <line
                x1={padL}
                y1={y}
                x2={padL + plotW}
                y2={y}
                stroke={frac === 0 ? '#181615' : '#E6E1D7'}
                strokeWidth={frac === 0 ? 1 : 0.75}
                strokeDasharray={frac === 0 ? undefined : '3 3'}
              />
              <text
                x={padL - 10}
                y={y + 4}
                textAnchor="end"
                fontSize="10.5"
                fill="#6B655D"
                fontFamily="IBM Plex Mono, monospace"
              >
                {(maxVal * frac).toFixed(1)}
              </text>
            </g>
          );
        })}

        {rows.map((r, idx) => {
          const center = padL + slotW * idx + slotW / 2;
          const bw = Math.min(34, slotW * 0.21);
          const gap = 6;
          const startX = center - (bw * 3 + gap * 2) / 2;
          const hCons = (r.conservativeM / maxVal) * plotH;
          const hBase = (r.baseM / maxVal) * plotH;
          const hUp = (r.upsideM / maxVal) * plotH;

          return (
            <g key={r.year}>
              <rect x={startX} y={padT + plotH - hCons} width={bw} height={hCons} fill="#C7C0B3" />
              <rect x={startX + bw + gap} y={padT + plotH - hBase} width={bw} height={hBase} fill="#1B3B6F" />
              <rect x={startX + (bw + gap) * 2} y={padT + plotH - hUp} width={bw} height={hUp} fill="#8B6A3E" />
              <text
                x={startX + bw + gap + bw / 2}
                y={padT + plotH - hBase - 8}
                textAnchor="middle"
                fontSize="11"
                fontWeight="500"
                fill="#1B3B6F"
                fontFamily="IBM Plex Mono, monospace"
              >
                {r.baseM.toFixed(1)}
              </text>
              <text
                x={center}
                y={padT + plotH + 22}
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill="#181615"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {r.year}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

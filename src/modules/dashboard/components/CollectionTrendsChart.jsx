import React, { useEffect, useId, useMemo, useState } from 'react';
import { formatCurrency } from '../../../utils/helpers';

const NICE_STEPS = [
  100, 250, 500, 1000, 2500, 5000, 10000, 20000, 25000, 50000, 100000, 250000,
  500000, 1000000,
];

const computeMaxScale = (maxAmount) => {
  if (maxAmount <= 0) return 4000;
  const targetStep = maxAmount / 4;
  const niceStep =
    NICE_STEPS.find((step) => step >= targetStep) ||
    Math.ceil(targetStep / 1000000) * 1000000;
  return niceStep * 4;
};

const formatAxisTick = (value) => {
  if (value <= 0) return '₹0';
  if (value >= 100000) {
    const lakhs = value / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1)}L`;
  }
  if (value >= 1000) {
    const k = value / 1000;
    return `₹${Number.isInteger(k) ? k : k.toFixed(1)}k`;
  }
  return `₹${value}`;
};

const buildFallbackDates = (days = 14) => {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
  });
  const isoFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  const now = new Date();
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() - (days - 1 - index));
    return {
      date: formatter.format(date),
      isoDate: isoFormatter.format(date),
      amount: 0,
      value: 0,
      count: 0,
    };
  });
};

/** Smooth cubic curve; Y clamped so the stroke never dips under the baseline. */
const buildSmoothPath = (pts, minY, maxY) => {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;

  const clampY = (y) => Math.min(maxY, Math.max(minY, y));
  let d = `M ${pts[0].x} ${pts[0].y}`;

  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i === 0 ? 0 : i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];
    const tension = 5;

    const cp1x = p1.x + (p2.x - p0.x) / tension;
    const cp2x = p2.x - (p3.x - p1.x) / tension;

    // Flat along zero days; otherwise smooth with clamped control points
    let cp1y;
    let cp2y;
    if (p1.amount <= 0 && p2.amount <= 0) {
      cp1y = p1.y;
      cp2y = p2.y;
    } else {
      cp1y = clampY(p1.y + (p2.y - p0.y) / tension);
      cp2y = clampY(p2.y - (p3.y - p1.y) / tension);
      // Keep handles on the "above axis" side of both endpoints (SVG y grows down)
      const segmentFloor = Math.max(p1.y, p2.y);
      cp1y = Math.min(cp1y, segmentFloor);
      cp2y = Math.min(cp2y, segmentFloor);
    }

    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
};

export function CollectionTrendsChart({
  data,
  chartMode = 'area',
  svgWidth = 640,
  svgHeight = 220,
}) {
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [reveal, setReveal] = useState(0);
  const gradId = `collection-fill-${useId().replace(/:/g, '')}`;
  const clipId = `collection-clip-${useId().replace(/:/g, '')}`;

  const normalizedDates = useMemo(() => {
    const rawDates = Array.isArray(data?.dates) ? data.dates : [];
    const source = rawDates.length > 0 ? rawDates : buildFallbackDates(14);
    return source.map((d) => ({
      ...d,
      amount: Math.max(0, Number(d.amount ?? (d.value || 0) * 1000) || 0),
      count: Number(d.count || 0),
    }));
  }, [data]);

  const width = svgWidth;
  const height = svgHeight;
  const paddingLeft = 52;
  const paddingRight = 18;
  const paddingTop = 22;
  const paddingBottom = 28;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;
  const baseLineY = paddingTop + chartHeight;

  const rawMax = Math.max(...normalizedDates.map((d) => d.amount), 0);
  const maxAmount = computeMaxScale(rawMax);
  const yLabels = [4, 3, 2, 1, 0].map((tick) =>
    formatAxisTick((maxAmount / 4) * tick)
  );

  const points = normalizedDates.map((d, index) => {
    const ratio =
      normalizedDates.length > 1 ? index / (normalizedDates.length - 1) : 0.5;
    const x = paddingLeft + ratio * chartWidth;
    const y = Math.min(
      baseLineY,
      Math.max(
        paddingTop,
        paddingTop + chartHeight - (d.amount / maxAmount) * chartHeight
      )
    );
    return { ...d, x, y };
  });

  const linePath = buildSmoothPath(points, paddingTop, baseLineY);
  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x} ${baseLineY} L ${points[0].x} ${baseLineY} Z`
      : '';

  const peakPoint =
    rawMax > 0
      ? points.reduce(
          (best, pt) => (!best || pt.amount > best.amount ? pt : best),
          null
        )
      : null;

  const labelStride = Math.max(1, Math.ceil(points.length / 12));
  const barWidth = Math.max(
    4,
    Math.min(26, (chartWidth / Math.max(points.length, 1)) * 0.62)
  );

  // Left → right open animation on mount / reload
  useEffect(() => {
    setReveal(0);
    let raf = 0;
    const start = performance.now();
    const duration = 1100;
    const easeOut = (t) => 1 - (1 - t) ** 3;

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      setReveal(easeOut(progress));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [normalizedDates]);

  const clipWidth = Math.max(0, reveal * (chartWidth + 20));

  return (
    <div className="relative w-full overflow-hidden select-none">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        style={{ minHeight: `${height}px` }}
        role="img"
        aria-label="Collection trends chart"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f5af38" stopOpacity="0.32" />
            <stop offset="55%" stopColor="#f5af38" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#f5af38" stopOpacity="0.0" />
          </linearGradient>
          <clipPath id={clipId}>
            <rect
              x={paddingLeft - 8}
              y={paddingTop - 8}
              width={clipWidth}
              height={chartHeight + 16}
            />
          </clipPath>
        </defs>

        {/* Y-axis gridlines and labels */}
        {yLabels.map((label, idx) => {
          const y = paddingTop + (idx / (yLabels.length - 1)) * chartHeight;
          return (
            <g key={`${label}-${idx}`}>
              <text
                x={paddingLeft - 10}
                y={y + 3}
                textAnchor="end"
                className="text-[9px] fill-[#9e9289] font-mono select-none"
              >
                {label}
              </text>
              <line
                x1={paddingLeft}
                y1={y}
                x2={width - paddingRight}
                y2={y}
                stroke="#efebe2"
                strokeWidth="1"
              />
            </g>
          );
        })}

        {/* Hover crosshair */}
        {hoveredPoint && (
          <line
            x1={hoveredPoint.x}
            y1={paddingTop}
            x2={hoveredPoint.x}
            y2={baseLineY}
            stroke="#c88a29"
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.6"
          />
        )}

        {/* Chart series with left→right open animation */}
        <g clipPath={`url(#${clipId})`}>
          {chartMode === 'bar' ? (
            points.map((pt) => {
              const barH = Math.max(pt.amount > 0 ? 2 : 1, baseLineY - pt.y);
              const isPeak = peakPoint?.isoDate === pt.isoDate;
              const isHovered = hoveredPoint?.isoDate === pt.isoDate;
              return (
                <rect
                  key={`bar-${pt.isoDate || pt.date}`}
                  x={pt.x - barWidth / 2}
                  y={baseLineY - barH}
                  width={barWidth}
                  height={barH}
                  rx="3"
                  fill={isHovered || isPeak ? '#b57819' : '#d6a046'}
                  opacity={pt.amount > 0 ? 0.92 : 0.22}
                />
              );
            })
          ) : (
            <>
              {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#c88a29"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </>
          )}
        </g>

        {/* Interactive hit areas & labels */}
        {points.map((pt, idx) => {
          const isPeak = peakPoint?.isoDate
            ? peakPoint.isoDate === pt.isoDate
            : peakPoint?.date === pt.date;
          const isHovered = hoveredPoint?.isoDate
            ? hoveredPoint.isoDate === pt.isoDate
            : hoveredPoint?.date === pt.date;
          const showLabel =
            points.length <= 14 ||
            idx % labelStride === 0 ||
            idx === points.length - 1;

          return (
            <g
              key={pt.isoDate || pt.date}
              onMouseEnter={() => setHoveredPoint(pt)}
              onMouseLeave={() => setHoveredPoint(null)}
              className="cursor-pointer"
            >
              <rect
                x={pt.x - Math.max(8, chartWidth / Math.max(points.length, 1) / 2)}
                y={paddingTop}
                width={Math.max(16, chartWidth / Math.max(points.length, 1))}
                height={chartHeight}
                fill="transparent"
              />

              {isHovered && chartMode !== 'bar' && (
                <>
                  <circle cx={pt.x} cy={pt.y} r="5" fill="#c88a29" />
                  <circle cx={pt.x} cy={pt.y} r="2.5" fill="#ffffff" />
                </>
              )}

              {showLabel && (
                <text
                  x={pt.x}
                  y={height - 6}
                  textAnchor="middle"
                  className={`text-[8.5px] select-none font-medium ${
                    isPeak || isHovered
                      ? 'fill-[#2c1b15] font-bold'
                      : 'fill-[#9e9289]'
                  }`}
                >
                  {pt.date}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {hoveredPoint && (
        <div
          className="absolute z-20 pointer-events-none bg-[#2c1b15] text-white text-[10px] font-medium py-1 px-2.5 rounded-lg shadow-lg -translate-x-1/2 -translate-y-full whitespace-nowrap"
          style={{
            left: `${(hoveredPoint.x / width) * 100}%`,
            top: `${(hoveredPoint.y / height) * 100}%`,
            marginTop: '-8px',
          }}
        >
          <div className="font-bold">{hoveredPoint.date}</div>
          <div className="text-amber-300">
            {formatCurrency(hoveredPoint.amount)}
          </div>
          {hoveredPoint.count > 0 && (
            <div className="text-[#e7dccb] text-[9px]">
              {hoveredPoint.count} deposit{hoveredPoint.count === 1 ? '' : 's'}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default CollectionTrendsChart;

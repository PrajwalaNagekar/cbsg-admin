import React, { useId, useState } from 'react';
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

export function CollectionTrendsChart({
  data,
  chartMode = 'area',
  svgWidth = 640,
  svgHeight = 180,
}) {
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const clipId = `collection-reveal-${useId().replace(/:/g, '')}`;
  const gradId = `collection-fill-${useId().replace(/:/g, '')}`;

  const rawDates = data?.dates || [];
  const normalizedDates = rawDates.map((d) => ({
    ...d,
    amount: Number(d.amount ?? (d.value || 0) * 1000),
  }));

  const width = svgWidth;
  const height = svgHeight;
  const paddingLeft = 52;
  const paddingRight = 18;
  const paddingTop = 22;
  const paddingBottom = 26;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const rawMax = Math.max(...normalizedDates.map((d) => d.amount), 0);
  const maxAmount = computeMaxScale(rawMax);
  const yLabels = [4, 3, 2, 1, 0].map((tick) =>
    formatAxisTick((maxAmount / 4) * tick)
  );

  const points = normalizedDates.map((d, index) => {
    const ratio =
      normalizedDates.length > 1 ? index / (normalizedDates.length - 1) : 0.5;
    const x = paddingLeft + ratio * chartWidth;
    const y = paddingTop + chartHeight - (d.amount / maxAmount) * chartHeight;
    return { ...d, x, y };
  });

  const buildSmoothPath = (pts) => {
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
    let d = `M ${pts[0].x} ${pts[0].y}`;

    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i === 0 ? 0 : i - 1];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;

      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
    return d;
  };

  const linePath = buildSmoothPath(points);
  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x} ${paddingTop + chartHeight} L ${points[0].x} ${paddingTop + chartHeight} Z`
      : '';

  const peakPoint =
    rawMax > 0
      ? points.reduce(
          (best, pt) => (!best || pt.amount > best.amount ? pt : best),
          null
        )
      : null;

  if (points.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-xl bg-[#faf7f0]/60 border border-dashed border-[#e8e2d5] text-xs text-[#8a7e75]"
        style={{ minHeight: `${height}px` }}
      >
        No daily collection history available yet.
      </div>
    );
  }

  const labelStride = Math.max(1, Math.ceil(points.length / 12));
  const barWidth = Math.max(
    4,
    Math.min(26, (chartWidth / Math.max(points.length, 1)) * 0.62)
  );
  const baseLineY = paddingTop + chartHeight;

  return (
    <div className="relative w-full overflow-hidden select-none">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        style={{ minHeight: `${height}px` }}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f5af38" stopOpacity="0.28" />
            <stop offset="50%" stopColor="#f5af38" stopOpacity="0.10" />
            <stop offset="100%" stopColor="#f5af38" stopOpacity="0.0" />
          </linearGradient>

          <clipPath id={clipId}>
            <g transform={`translate(${paddingLeft - 6}, 0)`}>
              <rect
                x="0"
                y="-10"
                width={chartWidth + 16}
                height={height + 10}
                className="collection-chart-reveal"
              />
            </g>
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

        {/* Animated chart series */}
        <g clipPath={`url(#${clipId})`}>
          {chartMode === 'bar' ? (
            points.map((pt) => {
              const barH = Math.max(0, baseLineY - pt.y);
              const isPeak = peakPoint?.isoDate === pt.isoDate;
              const isHovered = hoveredPoint?.isoDate === pt.isoDate;
              return (
                <rect
                  key={`bar-${pt.isoDate || pt.date}`}
                  x={pt.x - barWidth / 2}
                  y={pt.y}
                  width={barWidth}
                  height={barH}
                  rx="3"
                  fill={isHovered || isPeak ? '#b57819' : '#d6a046'}
                  opacity={pt.amount > 0 ? 0.92 : 0.15}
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
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              {peakPoint && (
                <>
                  <circle
                    cx={peakPoint.x}
                    cy={peakPoint.y}
                    r="5"
                    fill="#c88a29"
                    className="animate-pulse"
                  />
                  <circle
                    cx={peakPoint.x}
                    cy={peakPoint.y}
                    r="2.5"
                    fill="#ffffff"
                  />
                </>
              )}
            </>
          )}
        </g>

        {/* Interactive points & hover effects */}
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

              {isHovered && (!isPeak || chartMode === 'bar') && (
                <>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="5"
                    fill="#c88a29"
                    className="animate-pulse"
                  />
                  <circle cx={pt.x} cy={pt.y} r="2.5" fill="#ffffff" />
                </>
              )}

              {showLabel && (
                <text
                  x={pt.x}
                  y={height - 5}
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
          <div className="text-amber-300">{formatCurrency(hoveredPoint.amount)}</div>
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

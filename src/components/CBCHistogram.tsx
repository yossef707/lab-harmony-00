import React from 'react';

interface HistogramProps {
  type: 'WBC' | 'RBC' | 'PLT';
  width?: number;
  height?: number;
  className?: string;
}

// Generate smooth curve data for realistic CBC histograms
function generateCurvePoints(peaks: { x: number; height: number; width: number }[], totalWidth: number, totalHeight: number): string {
  const points: { x: number; y: number }[] = [];
  const steps = 200;
  
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * totalWidth;
    let y = 0;
    
    peaks.forEach(peak => {
      const dist = (x - peak.x) / peak.width;
      y += peak.height * Math.exp(-0.5 * dist * dist);
    });
    
    points.push({ x, y: totalHeight - y * totalHeight });
  }
  
  // Build SVG path
  let path = `M ${points[0].x} ${totalHeight}`;
  path += ` L ${points[0].x} ${points[0].y}`;
  
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const cpx1 = prev.x + (curr.x - prev.x) / 3;
    const cpx2 = prev.x + (2 * (curr.x - prev.x)) / 3;
    path += ` C ${cpx1} ${prev.y} ${cpx2} ${curr.y} ${curr.x} ${curr.y}`;
  }
  
  path += ` L ${totalWidth} ${totalHeight} Z`;
  return path;
}

const histogramConfigs = {
  WBC: {
    peaks: [
      { x: 0.25, height: 0.45, width: 0.08 },
      { x: 0.42, height: 0.7, width: 0.06 },
      { x: 0.58, height: 0.85, width: 0.1 },
      { x: 0.78, height: 0.35, width: 0.12 },
    ],
    gradient: ['#3b82f6', '#1d4ed8'],
    fillGradient: ['#3b82f6', '#93c5fd'],
    labels: ['LY', 'MO', 'GR'],
    labelPositions: [0.25, 0.42, 0.68],
  },
  RBC: {
    peaks: [
      { x: 0.45, height: 0.92, width: 0.15 },
      { x: 0.55, height: 0.88, width: 0.12 },
    ],
    gradient: ['#dc2626', '#991b1b'],
    fillGradient: ['#dc2626', '#fca5a5'],
    labels: ['RBC'],
    labelPositions: [0.5],
  },
  PLT: {
    peaks: [
      { x: 0.2, height: 0.9, width: 0.08 },
      { x: 0.35, height: 0.5, width: 0.12 },
      { x: 0.55, height: 0.15, width: 0.18 },
    ],
    gradient: ['#7c3aed', '#4c1d95'],
    fillGradient: ['#7c3aed', '#c4b5fd'],
    labels: ['PLT'],
    labelPositions: [0.25],
  },
};

export function CBCHistogram({ type, width = 200, height = 100, className }: HistogramProps) {
  const config = histogramConfigs[type];
  const chartHeight = height - 24;
  const chartWidth = width - 10;
  
  const peaks = config.peaks.map(p => ({
    x: p.x * chartWidth + 5,
    height: p.height,
    width: p.width * chartWidth,
  }));
  
  const path = generateCurvePoints(peaks, chartWidth, chartHeight);
  const gradientId = `hist-grad-${type}`;
  const fillGradientId = `hist-fill-${type}`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={className} style={{ background: '#fff', borderRadius: 6, border: '1px solid #e2e8f0' }}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={config.gradient[0]} />
          <stop offset="100%" stopColor={config.gradient[1]} />
        </linearGradient>
        <linearGradient id={fillGradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={config.fillGradient[0]} stopOpacity="0.3" />
          <stop offset="100%" stopColor={config.fillGradient[1]} stopOpacity="0.05" />
        </linearGradient>
      </defs>
      
      {/* Grid lines */}
      {[0.25, 0.5, 0.75].map(ratio => (
        <line key={ratio} x1={5} y1={chartHeight * ratio} x2={chartWidth + 5} y2={chartHeight * ratio} stroke="#f1f5f9" strokeWidth="0.5" />
      ))}
      
      {/* Filled area */}
      <g transform={`translate(5, 0)`}>
        <path d={path} fill={`url(#${fillGradientId})`} />
        <path d={path} fill="none" stroke={`url(#${gradientId})`} strokeWidth="1.5" />
      </g>
      
      {/* X-axis */}
      <line x1={5} y1={chartHeight} x2={chartWidth + 5} y2={chartHeight} stroke="#cbd5e1" strokeWidth="1" />
      
      {/* Labels */}
      {config.labels.map((label, i) => (
        <text key={label} x={config.labelPositions[i] * chartWidth + 5} y={height - 4} textAnchor="middle" fontSize="9" fontWeight="600" fill="#64748b" fontFamily="system-ui">
          {label}
        </text>
      ))}
      
      {/* Title */}
      <text x={width - 4} y={12} textAnchor="end" fontSize="10" fontWeight="700" fill={config.gradient[0]} fontFamily="system-ui">
        {type}
      </text>
    </svg>
  );
}

// Generate histogram as inline SVG string for print HTML
export function generateHistogramSVG(type: 'WBC' | 'RBC' | 'PLT'): string {
  const config = histogramConfigs[type];
  const width = 180;
  const height = 90;
  const chartHeight = height - 20;
  const chartWidth = width - 10;
  
  const peaks = config.peaks.map(p => ({
    x: p.x * chartWidth + 5,
    height: p.height,
    width: p.width * chartWidth,
  }));
  
  const path = generateCurvePoints(peaks, chartWidth, chartHeight);
  const gradientId = `print-hist-${type}`;
  const fillId = `print-fill-${type}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" style="background:#fff;border-radius:6px;border:1px solid #e2e8f0">
    <defs>
      <linearGradient id="${gradientId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${config.gradient[0]}"/>
        <stop offset="100%" stop-color="${config.gradient[1]}"/>
      </linearGradient>
      <linearGradient id="${fillId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${config.fillGradient[0]}" stop-opacity="0.3"/>
        <stop offset="100%" stop-color="${config.fillGradient[1]}" stop-opacity="0.05"/>
      </linearGradient>
    </defs>
    ${[0.25, 0.5, 0.75].map(r => `<line x1="5" y1="${chartHeight * r}" x2="${chartWidth + 5}" y2="${chartHeight * r}" stroke="#f1f5f9" stroke-width="0.5"/>`).join('')}
    <g transform="translate(5,0)">
      <path d="${path}" fill="url(#${fillId})"/>
      <path d="${path}" fill="none" stroke="url(#${gradientId})" stroke-width="1.5"/>
    </g>
    <line x1="5" y1="${chartHeight}" x2="${chartWidth + 5}" y2="${chartHeight}" stroke="#cbd5e1" stroke-width="1"/>
    ${config.labels.map((l, i) => `<text x="${config.labelPositions[i] * chartWidth + 5}" y="${height - 3}" text-anchor="middle" font-size="9" font-weight="600" fill="#64748b" font-family="system-ui">${l}</text>`).join('')}
    <text x="${width - 4}" y="12" text-anchor="end" font-size="10" font-weight="700" fill="${config.gradient[0]}" font-family="system-ui">${type}</text>
  </svg>`;
}

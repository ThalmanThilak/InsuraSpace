import React, { useState } from "react";
import { BarChart3, LineChart, ShieldAlert, TrendingUp, Info } from "lucide-react";

type ChartMetric = "portfolios" | "conversions" | "claims";

export function PerformanceChart() {
  const [activeMetric, setActiveMetric] = useState<ChartMetric>("portfolios");

  // Mock data representing monthly broker activity
  const months = ["Nov 25", "Dec 25", "Jan 26", "Feb 26", "Mar 26", "Apr 26", "May 26"];
  
  // Data sets matching InsuraSpace performance parameters
  const data = {
    portfolios: {
      label: "Active Client Portfolios",
      subText: "Cumulative expat accounts successfully boarded",
      yMax: 160,
      points: [85, 92, 108, 115, 126, 138, 142],
      color: "#003781", // primary-blue
      gradientStart: "rgba(0, 55, 129, 0.25)",
      accent: "#0076c0", // secondary-blue
    },
    conversions: {
      label: "Relocation Conversion Efficiency",
      subText: "Percentage of leads fully converted into active clients",
      yMax: 100,
      points: [74, 78, 82, 80, 85, 89, 87.5],
      color: "#10b981", // emerald-500
      gradientStart: "rgba(16, 185, 129, 0.25)",
      accent: "#34d399",
    },
    claims: {
      label: "Claims Triage Duration (Hours)",
      subText: "Average time to parse policies and issue client checklists",
      yMax: 48,
      points: [38, 32, 28, 29, 21, 16, 14],
      color: "#f59e0b", // amber-500
      gradientStart: "rgba(245, 158, 11, 0.25)",
      accent: "#fbbf24",
    },
  };

  const activeDataset = data[activeMetric];
  const points = activeDataset.points;
  const yMax = activeDataset.yMax;

  // Compute SVG viewBox coordinates (width: 600, height: 200)
  const svgWidth = 600;
  const svgHeight = 180;
  const paddingX = 40;
  const paddingY = 20;

  const chartWidth = svgWidth - paddingX * 2;
  const chartHeight = svgHeight - paddingY * 2;

  // Generate coordinates for SVG path
  const coordinates = points.map((val, idx) => {
    const x = paddingX + (idx / (points.length - 1)) * chartWidth;
    const y = paddingY + chartHeight - (val / yMax) * chartHeight;
    return { x, y, value: val };
  });

  // SVG Line path string
  const linePath = coordinates.reduce((path, p, idx) => {
    return idx === 0 ? `M ${p.x} ${p.y}` : `${path} L ${p.x} ${p.y}`;
  }, "");

  // SVG Area gradient path string
  const areaPath = linePath
    ? `${linePath} L ${coordinates[coordinates.length - 1].x} ${paddingY + chartHeight} L ${coordinates[0].x} ${paddingY + chartHeight} Z`
    : "";

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs flex flex-col font-sans select-none hover:shadow-md transition-all duration-300">
      
      {/* Chart Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="space-y-1 text-left">
          <div className="text-[10px] font-extrabold text-[#64748b] tracking-wider uppercase flex items-center gap-1.5">
            <LineChart className="w-3.5 h-3.5 text-primary-blue" />
            <span>Broker Analytics Desk</span>
          </div>
          <h3 className="text-base font-extrabold text-slate-800 tracking-tight">
            {activeDataset.label}
          </h3>
          <p className="text-[11px] text-slate-450 leading-none">
            {activeDataset.subText}
          </p>
        </div>

        {/* Metric Selector Tabs */}
        <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 self-start sm:self-center shrink-0">
          {(["portfolios", "conversions", "claims"] as ChartMetric[]).map((metric) => {
            const isActive = activeMetric === metric;
            let label = "";
            if (metric === "portfolios") label = "Portfolios";
            if (metric === "conversions") label = "Conversions";
            if (metric === "claims") label = "Claims Triage";
            
            return (
              <button
                key={metric}
                onClick={() => setActiveMetric(metric)}
                className={`px-3 py-1 rounded-md text-[10.5px] font-extrabold tracking-tight transition-all cursor-pointer ${
                  isActive
                    ? "bg-white text-slate-800 shadow-3xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main SVG Render */}
      <div className="w-full pt-4 h-[190px] relative">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-full overflow-visible"
        >
          <defs>
            {/* Dynamic Area Fill Gradient */}
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={activeDataset.color} stopOpacity="0.28" />
              <stop offset="100%" stopColor={activeDataset.color} stopOpacity="0.00" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
            const y = paddingY + chartHeight * ratio;
            const gridVal = Math.round(yMax * (1 - ratio));
            return (
              <g key={idx} className="opacity-45">
                <line
                  x1={paddingX}
                  y1={y}
                  x2={svgWidth - paddingX}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text
                  x={paddingX - 10}
                  y={y + 3}
                  textAnchor="end"
                  className="font-mono text-[8px] fill-slate-400 font-semibold"
                >
                  {gridVal}
                  {activeMetric === "conversions" ? "%" : ""}
                  {activeMetric === "claims" ? "h" : ""}
                </text>
              </g>
            );
          })}

          {/* X Axis Labels */}
          {months.map((m, idx) => {
            const x = paddingX + (idx / (months.length - 1)) * chartWidth;
            return (
              <text
                key={idx}
                x={x}
                y={svgHeight - 4}
                textAnchor="middle"
                className="font-mono text-[8.5px] fill-slate-400 font-semibold opacity-85"
              >
                {m}
              </text>
            );
          })}

          {/* Render Area */}
          {areaPath && (
            <path
              d={areaPath}
              fill="url(#chartGradient)"
              className="animate-fade-in"
            />
          )}

          {/* Render Line */}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={activeDataset.color}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-draw-line"
            />
          )}

          {/* Render Data Points */}
          {coordinates.map((c, idx) => {
            return (
              <g key={idx} className="group/point cursor-pointer">
                {/* Glow ring */}
                <circle
                  cx={c.x}
                  cy={c.y}
                  r="6"
                  fill={activeDataset.color}
                  className="opacity-0 group-hover/point:opacity-20 transition-all duration-200"
                />
                {/* Core point */}
                <circle
                  cx={c.x}
                  cy={c.y}
                  r="3.5"
                  fill="white"
                  stroke={activeDataset.color}
                  strokeWidth="2"
                  className="transition-all duration-200"
                />
                {/* Micro Tooltip */}
                <text
                  x={c.x}
                  y={c.y - 10}
                  textAnchor="middle"
                  className="font-mono text-[9px] font-extrabold fill-slate-700 opacity-0 group-hover/point:opacity-100 transition-all duration-200 bg-white"
                >
                  {c.value}
                  {activeMetric === "conversions" ? "%" : ""}
                  {activeMetric === "claims" ? "h" : ""}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Insight Footer */}
      <div className="flex items-start gap-2 bg-slate-50 border border-slate-100 p-3 rounded-lg mt-1 select-none font-sans">
        <Info className="w-4 h-4 text-primary-blue shrink-0 mt-0.5" />
        <p className="text-[10px] text-slate-500 leading-normal text-left font-medium">
          {activeMetric === "portfolios" && (
            <span>Expat client portfolio growth has maintained an upward trajectory. The current active client database sits at <strong>142</strong>, showing a stable <strong>+12.4% MoM</strong> expansion.</span>
          )}
          {activeMetric === "conversions" && (
            <span>Overall lead-to-client relocation conversion averages <strong>87.5%</strong>, successfully outperforming our Q2 benchmark target of <strong>85.0%</strong>.</span>
          )}
          {activeMetric === "claims" && (
            <span>Claims triage automation pipelines have successfully reduced broker evaluation times to a record low of <strong>14 hours</strong>, improving processing speed by <strong>63%</strong> since Q4.</span>
          )}
        </p>
      </div>
    </div>
  );
}

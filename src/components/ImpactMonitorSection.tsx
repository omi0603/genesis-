import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, TrendingUp, RefreshCw } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading';
import { Badge } from './ui/Badge';
import { IMPACT_SERIES } from '../data/platformData';

export const ImpactMonitorSection: React.FC = () => {
  const [timeframe, setTimeframe] = useState<'7d' | '30d' | '90d'>('30d');
  const series = IMPACT_SERIES[timeframe];

  // Build smooth SVG polyline coordinates (viewBox 640 x 200)
  const width = 640;
  const height = 180;
  const padX = 20;
  const padY = 20;

  const toPoints = (values: number[]) =>
    values.map((val, idx) => {
      const x = padX + (idx / (values.length - 1)) * (width - padX * 2);
      // scale 55..100 into height-padY..padY
      const clamped = Math.max(55, Math.min(100, val));
      const y = height - padY - ((clamped - 55) / 45) * (height - padY * 2);
      return { x, y, val };
    });

  const actualCoords = toPoints(series.chartPoints);
  const baselineCoords = toPoints(series.baselinePoints);

  const linePath = (coords: { x: number; y: number }[]) =>
    coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');

  const areaPath = (coords: { x: number; y: number }[]) => {
    const first = coords[0];
    const last = coords[coords.length - 1];
    return `${linePath(coords)} L ${last.x.toFixed(1)} ${height - padY} L ${first.x.toFixed(1)} ${height - padY} Z`;
  };

  return (
    <section
      id="impact-monitor"
      className="relative py-24 sm:py-32 border-t border-white/[0.06]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-10 w-[640px] h-[320px] rounded-full bg-gradient-to-r from-violet-600/12 to-blue-600/12 blur-[140px]"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <SectionHeading
            eyebrow="06 // Real-World Impact Monitor"
            title="Shipping is the beginning of verification, not the end."
            subtitle="Real-World Impact Monitor closes the engineering loop—comparing live production outcomes against counterfactual predictions and feeding anomalies right back into Problem Detective."
            accent="violet"
          />

          {/* Timeframe Switcher */}
          <div className="inline-flex p-1 rounded-xl bg-white/[0.03] border border-white/[0.08] self-start md:self-auto shrink-0">
            {(['7d', '30d', '90d'] as const).map((tf) => {
              const active = tf === timeframe;
              return (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-violet-600 to-blue-500 text-white shadow-sm'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {tf.toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>

        {/* Telemetry Dashboard Card */}
        <div className="mt-10 glass-panel rounded-2xl p-6 sm:p-8 space-y-8">
          {/* KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {series.kpis.map((kpi) => (
              <motion.div
                key={`${timeframe}-${kpi.title}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="p-4 rounded-xl bg-white/[0.025] border border-white/[0.07] space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-zinc-400">{kpi.title}</span>
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-2xl font-mono font-semibold text-white">
                    {kpi.value}
                  </span>
                  <span className="text-xs font-mono text-emerald-400">
                    {kpi.delta}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-zinc-500">{kpi.predicted}</div>
              </motion.div>
            ))}
          </div>

          {/* Chart & Feedback Loop Strip */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 rounded-xl bg-[#07070C] border border-white/[0.07] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-violet-400" />
                  <span className="text-xs font-mono text-zinc-200">
                    Outcome Lift vs. Pre-Genesis Baseline ({series.label})
                  </span>
                </div>
                <div className="flex items-center gap-4 text-[11px] font-mono">
                  <span className="flex items-center gap-1.5 text-violet-300">
                    <span className="w-2.5 h-0.5 bg-violet-400 rounded-full" />
                    Observed Impact
                  </span>
                  <span className="flex items-center gap-1.5 text-zinc-500">
                    <span className="w-2.5 h-0.5 bg-zinc-500 rounded-full" />
                    Legacy Baseline
                  </span>
                </div>
              </div>

              <div className="w-full overflow-hidden">
                <svg
                  viewBox={`0 0 ${width} ${height + 24}`}
                  className="w-full h-44 sm:h-52 overflow-visible"
                  role="img"
                  aria-label="Outcome impact trend chart"
                >
                  <defs>
                    <linearGradient id="impactArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
                    </linearGradient>
                    <linearGradient id="impactStroke" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#8B5CF6" />
                      <stop offset="100%" stopColor="#38BDF8" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal grid lines */}
                  {[0.25, 0.5, 0.75].map((ratio) => {
                    const y = padY + ratio * (height - padY * 2);
                    return (
                      <line
                        key={ratio}
                        x1={padX}
                        y1={y}
                        x2={width - padX}
                        y2={y}
                        stroke="rgba(255,255,255,0.06)"
                        strokeDasharray="4 4"
                      />
                    );
                  })}

                  {/* Baseline dashed path */}
                  <path
                    d={linePath(baselineCoords)}
                    fill="none"
                    stroke="rgba(161,161,170,0.4)"
                    strokeWidth="1.75"
                    strokeDasharray="5 5"
                  />

                  {/* Area under observed curve */}
                  <motion.path
                    key={`area-${timeframe}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.45 }}
                    d={areaPath(actualCoords)}
                    fill="url(#impactArea)"
                  />

                  {/* Observed curve */}
                  <motion.path
                    key={`line-${timeframe}`}
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    d={linePath(actualCoords)}
                    fill="none"
                    stroke="url(#impactStroke)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  {/* Data nodes + X labels */}
                  {actualCoords.map((pt, i) => (
                    <g key={series.xLabels[i]}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="3.5"
                        fill="#06060A"
                        stroke="#A78BFA"
                        strokeWidth="2"
                      />
                      <text
                        x={pt.x}
                        y={height + 12}
                        textAnchor="middle"
                        className="fill-zinc-500 text-[10px] font-mono"
                      >
                        {series.xLabels[i]}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>

            {/* Closed Loop Explanation */}
            <div className="lg:col-span-4 space-y-4 p-5 rounded-xl bg-white/[0.02] border border-white/[0.07]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-mono text-blue-300 uppercase">
                  <RefreshCw className="w-3.5 h-3.5" />
                  Continuous Feedback
                </span>
                <Badge accent="emerald">Loop Active</Badge>
              </div>
              <h3 className="text-base font-semibold text-white">
                Empirical Drift Detection
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                Whenever real-world telemetry diverges from counterfactual projections,
                Project Genesis automatically flags the affected Requirement DNA node and
                opens a fresh Problem Detective dossier.
              </p>
              <div className="pt-2 border-t border-white/[0.07] space-y-2 text-xs font-mono">
                <div className="flex justify-between text-zinc-400">
                  <span>Telemetry Sources</span>
                  <span className="text-white">Traces, Funnels, Support</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Anomaly Threshold</span>
                  <span className="text-violet-300">&gt; 4.5% Delta</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

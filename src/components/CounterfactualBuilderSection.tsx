import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { GitBranch, AlertOctagon, CheckCircle2, Gauge } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading';
import { Badge } from './ui/Badge';
import { COUNTERFACTUAL_SCENARIOS } from '../data/platformData';

export const CounterfactualBuilderSection: React.FC = () => {
  const [selectedId, setSelectedId] = useState(COUNTERFACTUAL_SCENARIOS[1].id);
  const current =
    COUNTERFACTUAL_SCENARIOS.find((s) => s.id === selectedId) ??
    COUNTERFACTUAL_SCENARIOS[1];

  return (
    <section
      id="counterfactual-builder"
      className="relative py-24 sm:py-32 border-t border-white/[0.06]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-1/4 top-20 w-[520px] h-[360px] rounded-full bg-violet-600/10 blur-[140px]"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="04 // Counterfactual Builder"
          title="Stress-test architectural futures before writing code."
          subtitle="Instead of committing to the first plausible design, Counterfactual Builder simulates alternative architectures against your actual latency, cost, and failure constraints."
          accent="violet"
        />

        {/* Scenario Comparison Cards */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-4">
          {COUNTERFACTUAL_SCENARIOS.map((scenario) => {
            const active = scenario.id === current.id;
            return (
              <button
                key={scenario.id}
                type="button"
                onClick={() => setSelectedId(scenario.id)}
                className={`text-left p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between gap-4 ${
                  active
                    ? 'bg-gradient-to-b from-violet-500/14 to-blue-500/8 border-violet-500/55 shadow-[0_0_32px_-8px_rgba(139,92,246,0.45)]'
                    : 'bg-white/[0.02] border-white/[0.08] hover:bg-white/[0.04] hover:border-white/20'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <GitBranch
                      className={`w-4 h-4 ${
                        scenario.recommended ? 'text-emerald-400' : 'text-zinc-400'
                      }`}
                    />
                    <Badge accent={scenario.recommended ? 'emerald' : 'neutral'}>
                      {scenario.badge}
                    </Badge>
                  </div>
                  <h3 className="text-base font-semibold text-white">{scenario.name}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {scenario.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/[0.08] grid grid-cols-2 gap-2 text-xs font-mono">
                  <div>
                    <span className="text-zinc-500 block text-[10px] uppercase">P99 Latency</span>
                    <span className="text-white font-semibold">{scenario.latencyP99}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block text-[10px] uppercase">Infra Delta</span>
                    <span className="text-white font-semibold">{scenario.monthlyCost}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Counterfactual Deep Simulation Panel */}
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mt-6 glass-panel rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8"
        >
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <Gauge className="w-5 h-5 text-violet-400" />
              <h3 className="text-lg sm:text-xl font-semibold text-white">
                {current.name} — Trade-Off Matrix
              </h3>
            </div>

            <div className="space-y-4">
              {current.tradeoffs.map((item) => (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-zinc-200">{item.label}</span>
                    <span className="font-mono text-zinc-400">
                      {item.detail} ({item.score}/100)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.score}%` }}
                      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      className={`h-full rounded-full ${
                        current.recommended
                          ? 'bg-gradient-to-r from-violet-500 to-blue-400'
                          : 'bg-zinc-500'
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-4 bg-[#07070C] border border-white/[0.08] rounded-xl p-5">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-white/[0.025] border border-white/[0.06]">
                  <div className="text-[10px] font-mono text-zinc-500 uppercase">
                    Build Scope
                  </div>
                  <div className="mt-1 font-mono text-white font-medium">
                    {current.complexity}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-white/[0.025] border border-white/[0.06]">
                  <div className="text-[10px] font-mono text-zinc-500 uppercase">
                    Blast Radius
                  </div>
                  <div className="mt-1 font-mono text-white font-medium">
                    {current.blastRadius}
                  </div>
                </div>
              </div>

              <div
                className={`p-4 rounded-xl border ${
                  current.recommended
                    ? 'bg-emerald-500/[0.06] border-emerald-500/25'
                    : 'bg-amber-500/[0.06] border-amber-500/25'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-mono uppercase mb-1.5">
                  {current.recommended ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-300">Mitigated Failure Mode</span>
                    </>
                  ) : (
                    <>
                      <AlertOctagon className="w-4 h-4 text-amber-400" />
                      <span className="text-amber-300">Simulated Failure Risk</span>
                    </>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                  {current.failureMode}
                </p>
              </div>
            </div>

            <div className="text-[11px] font-mono text-zinc-500 flex items-center justify-between pt-2 border-t border-white/[0.06]">
              <span>Counterfactual Engine v2.4</span>
              <span>Deterministic Replay Ready</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

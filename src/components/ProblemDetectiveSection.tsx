import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, ShieldAlert, Microscope, Radar } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading';
import { Badge } from './ui/Badge';
import { DETECTIVE_CASES } from '../data/platformData';

export const ProblemDetectiveSection: React.FC = () => {
  const [activeId, setActiveId] = useState(DETECTIVE_CASES[0].id);
  const current = DETECTIVE_CASES.find((c) => c.id === activeId) ?? DETECTIVE_CASES[0];

  return (
    <section
      id="problem-detective"
      className="relative py-24 sm:py-32 border-t border-white/[0.06]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-24 w-[480px] h-[480px] rounded-full bg-violet-600/10 blur-[130px]"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="02 // Problem Detective"
          title="Isolate structural root causes before writing a single spec."
          subtitle="Problem Detective ingests noisy user complaints, support queues, session replays, and telemetry traces—clustering them into high-confidence problem dossiers with zero guesswork."
          accent="violet"
        />

        {/* Case Switcher Tabs */}
        <div className="mt-10 flex flex-wrap gap-2.5">
          {DETECTIVE_CASES.map((item) => {
            const active = item.id === current.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-all cursor-pointer ${
                  active
                    ? 'bg-violet-500/15 border-violet-500/50 text-white shadow-[0_0_20px_-6px_rgba(139,92,246,0.5)]'
                    : 'bg-white/[0.025] border-white/[0.08] text-zinc-400 hover:text-white hover:border-white/20'
                }`}
              >
                <Search className="w-3.5 h-3.5 text-violet-400" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Interactive Dossier Card */}
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          {/* Left: Signal Cluster Evidence */}
          <div className="lg:col-span-5 glass-panel rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Radar className="w-4 h-4 text-violet-400" />
                <span className="text-xs font-mono uppercase tracking-wider text-zinc-300">
                  Ingested Signal Cluster
                </span>
              </div>
              <Badge accent="violet">{current.signalCount}</Badge>
            </div>

            <div className="space-y-3">
              {current.signals.map((sig) => (
                <div
                  key={sig.source}
                  className="p-3.5 rounded-xl bg-white/[0.025] border border-white/[0.07] space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">{sig.source}</span>
                    <span className="font-mono text-violet-300">{sig.count}</span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">{sig.excerpt}</p>
                </div>
              ))}
            </div>

            <div className="pt-2 flex items-center justify-between text-xs border-t border-white/[0.08]">
              <span className="text-zinc-500 font-mono">Impacted Cohort</span>
              <span className="text-zinc-200 font-medium">{current.affectedCohort}</span>
            </div>
          </div>

          {/* Right: Symptom vs Root Cause Synthesis */}
          <div className="lg:col-span-7 glass-panel rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-mono text-zinc-500 uppercase">
                    {current.domain}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-white mt-0.5">
                    {current.label}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <Badge accent="neutral">Severity: {current.severity}</Badge>
                  <Badge accent="emerald">{current.confidence}% Confidence</Badge>
                </div>
              </div>

              {/* Surface Symptom */}
              <div className="p-4 rounded-xl bg-amber-500/[0.05] border border-amber-500/20">
                <div className="flex items-center gap-2 text-xs font-mono text-amber-300 uppercase mb-1.5">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Observed Surface Symptom
                </div>
                <p className="text-sm text-zinc-200 leading-relaxed">{current.symptom}</p>
              </div>

              {/* Verified Root Cause */}
              <div className="p-5 rounded-xl bg-gradient-to-br from-violet-500/12 to-blue-500/10 border border-violet-500/35">
                <div className="flex items-center gap-2 text-xs font-mono text-violet-300 uppercase mb-2">
                  <Microscope className="w-4 h-4" />
                  Verified Structural Root Cause
                </div>
                <p className="text-sm sm:text-base text-white leading-relaxed font-medium">
                  {current.rootCause}
                </p>
              </div>
            </div>

            {/* Evidence Strength Bar */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-400">Cross-Source Triangulation Score</span>
                <span className="text-violet-300">{current.confidence} / 100</span>
              </div>
              <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${current.confidence}%` }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-400"
                />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Check, Layers, ArrowRight } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading';
import { WORKFLOW_STAGES } from '../data/platformData';

export const HowItWorksSection: React.FC = () => {
  const [selectedStep, setSelectedStep] = useState(0);

  return (
    <section id="how-it-works" className="relative py-24 sm:py-32 border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <SectionHeading
            eyebrow="01 // How Project Genesis Works"
            title="From fragmented reality to verified software."
            subtitle="Most AI tools start with a blank prompt and amplify guesswork. Project Genesis begins with empirical telemetry—verifying that a problem is real before designing or building a single module."
            accent="violet"
          />

          {/* Contrast Pill */}
          <div className="glass-panel rounded-xl p-4 sm:p-5 max-w-md shrink-0">
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5 pr-3 border-r border-white/10">
                <div className="flex items-center gap-1.5 text-zinc-400 font-mono">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400/80" />
                  Prompt-First AI
                </div>
                <p className="text-zinc-500 leading-relaxed">
                  Assumes requirements, hallucinates scope, ships unverified features faster.
                </p>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-violet-300 font-mono">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  Project Genesis
                </div>
                <p className="text-zinc-300 leading-relaxed">
                  Proves root cause, locks Requirement DNA, simulates trade-offs, measures impact.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 5-step interactive architecture */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Vertical Step List */}
          <div className="lg:col-span-5 space-y-2.5">
            {WORKFLOW_STAGES.map((stage, idx) => {
              const active = idx === selectedStep;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setSelectedStep(idx)}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer flex items-start gap-4 ${
                    active
                      ? 'bg-gradient-to-r from-violet-500/12 to-blue-500/8 border-violet-500/45 shadow-[0_0_24px_-8px_rgba(139,92,246,0.4)]'
                      : 'bg-white/[0.02] border-white/[0.07] hover:bg-white/[0.04] hover:border-white/15'
                  }`}
                >
                  <span
                    className={`px-2 py-1 rounded-md text-xs font-mono shrink-0 ${
                      active
                        ? 'bg-violet-500/25 text-violet-200 border border-violet-400/40'
                        : 'bg-white/[0.04] text-zinc-500 border border-white/10'
                    }`}
                  >
                    {stage.step}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-white">{stage.title}</h3>
                      <ArrowRight
                        className={`w-3.5 h-3.5 transition-transform ${
                          active ? 'text-violet-300 translate-x-0.5' : 'text-zinc-600'
                        }`}
                      />
                    </div>
                    <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                      {stage.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Detailed Stage Breakdown Card */}
          <motion.div
            key={WORKFLOW_STAGES[selectedStep].id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:col-span-7 glass-panel rounded-2xl p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-white/[0.08]">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-lg bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-300">
                  <Layers className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-xs font-mono text-violet-300 uppercase tracking-wider">
                    Phase {WORKFLOW_STAGES[selectedStep].step}
                  </div>
                  <h3 className="text-xl font-semibold text-white">
                    {WORKFLOW_STAGES[selectedStep].title}
                  </h3>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-mono bg-blue-500/10 text-blue-300 border border-blue-500/25">
                {WORKFLOW_STAGES[selectedStep].artifactTag}
              </span>
            </div>

            <p className="mt-5 text-sm sm:text-base text-zinc-300 leading-relaxed">
              {WORKFLOW_STAGES[selectedStep].summary}
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {WORKFLOW_STAGES[selectedStep].metrics.map((m) => (
                <div
                  key={m.label}
                  className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.07]"
                >
                  <div className="text-[11px] font-mono text-zinc-500 uppercase">
                    {m.label}
                  </div>
                  <div className="mt-1 text-lg font-mono font-semibold text-white">
                    {m.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-5 border-t border-white/[0.08] space-y-2.5">
              <div className="text-xs font-mono text-zinc-500 uppercase tracking-wider">
                Sample Evidence & Output Trace
              </div>
              {WORKFLOW_STAGES[selectedStep].evidenceLines.map((line) => (
                <div
                  key={line}
                  className="text-xs font-mono text-zinc-300 bg-[#07070C] border border-white/[0.06] rounded-lg px-3.5 py-2.5"
                >
                  {line}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

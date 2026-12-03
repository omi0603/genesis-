import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  Dna,
  GitBranch,
  Cpu,
  Activity,
  CheckCircle2,
  Pause,
  Play,
  ChevronRight,
} from 'lucide-react';
import { WORKFLOW_STAGES } from '../data/platformData';
import { Badge } from './ui/Badge';

const STAGE_ICONS = [Search, Dna, GitBranch, Cpu, Activity];

export const WorkflowVisualization: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % WORKFLOW_STAGES.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  const current = WORKFLOW_STAGES[activeIndex];

  const handleSelectStage = (idx: number) => {
    setActiveIndex(idx);
    setAutoPlay(false);
  };

  return (
    <div className="relative rounded-2xl glass-panel overflow-hidden">
      {/* Top window bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-white/[0.08] bg-white/[0.02]">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
            <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
            <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
          </div>
          <span className="text-xs font-mono text-zinc-400">
            genesis-engine://pipeline/evidence-trace-409
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono text-zinc-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Interactive Architecture Preview
          </span>
          <button
            type="button"
            onClick={() => setAutoPlay((p) => !p)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono text-zinc-300 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors cursor-pointer"
          >
            {autoPlay ? (
              <>
                <Pause className="w-3 h-3 text-violet-400" />
                Auto-cycle
              </>
            ) : (
              <>
                <Play className="w-3 h-3 text-blue-400" />
                Paused
              </>
            )}
          </button>
        </div>
      </div>

      {/* Pipeline Nodes + Animated Connector */}
      <div className="p-4 sm:p-6 lg:p-8 bg-dot-matrix relative">
        <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 lg:gap-4">
          {/* Desktop Animated Flow Beam Behind Cards */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-1/2 left-8 right-8 h-[2px] -translate-y-1/2 bg-white/[0.07] overflow-hidden rounded-full pointer-events-none"
          >
            <div className="h-full w-1/3 bg-gradient-to-r from-transparent via-violet-400 to-blue-400 animate-beam" />
          </div>

          {WORKFLOW_STAGES.map((stage, idx) => {
            const Icon = STAGE_ICONS[idx];
            const isActive = idx === activeIndex;
            const isPast = idx < activeIndex;
            const isViolet = stage.accent === 'violet';

            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => handleSelectStage(idx)}
                className={`relative z-10 text-left p-4 rounded-xl border transition-all duration-300 cursor-pointer group ${
                  isActive
                    ? isViolet
                      ? 'bg-[#131122]/95 border-violet-500/60 shadow-[0_0_28px_-6px_rgba(139,92,246,0.45)]'
                      : 'bg-[#0F1524]/95 border-blue-500/60 shadow-[0_0_28px_-6px_rgba(59,130,246,0.45)]'
                    : 'bg-[#0B0B12]/90 border-white/[0.08] hover:border-white/20 hover:bg-[#10101B]/95'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-colors ${
                      isActive
                        ? isViolet
                          ? 'bg-violet-500/20 border-violet-400/50 text-violet-300'
                          : 'bg-blue-500/20 border-blue-400/50 text-blue-300'
                        : isPast
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                          : 'bg-white/[0.04] border-white/10 text-zinc-400 group-hover:text-zinc-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="text-[11px] font-mono text-zinc-500">
                    {stage.step}
                  </span>
                </div>

                <div className="text-sm font-semibold text-white tracking-tight">
                  {stage.title}
                </div>
                <p className="mt-1 text-xs text-zinc-400 leading-snug line-clamp-2">
                  {stage.subtitle}
                </p>

                {/* Active progress indicator */}
                {isActive && (
                  <motion.div
                    layoutId="workflow-active-bar"
                    className={`mt-3 h-0.5 rounded-full ${
                      isViolet
                        ? 'bg-gradient-to-r from-violet-500 to-blue-400'
                        : 'bg-gradient-to-r from-blue-500 to-violet-400'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Live Stage Artifact Inspector */}
        <div className="mt-6 rounded-xl border border-white/[0.08] bg-[#08080E]/95 p-5 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              {/* Left: Summary & Evidence Log */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge accent={current.accent}>
                    Stage {current.step} • {current.shortTitle}
                  </Badge>
                  <span className="text-xs font-mono text-zinc-300">
                    {current.artifactTitle}
                  </span>
                  <Badge accent="emerald">{current.artifactTag}</Badge>
                </div>

                <p className="text-sm sm:text-[15px] text-zinc-300 leading-relaxed">
                  {current.summary}
                </p>

                <div className="space-y-2 pt-1">
                  {current.evidenceLines.map((line) => (
                    <div
                      key={line}
                      className="flex items-start gap-2.5 text-xs font-mono text-zinc-300 bg-white/[0.025] border border-white/[0.06] rounded-lg px-3 py-2"
                    >
                      <ChevronRight className="w-3.5 h-3.5 text-violet-400 shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Stage Metrics */}
              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
                {current.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="flex items-center justify-between p-3.5 rounded-lg bg-white/[0.03] border border-white/[0.07]"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          current.accent === 'violet' ? 'text-violet-400' : 'text-blue-400'
                        }`}
                      />
                      <span className="text-xs text-zinc-400">{metric.label}</span>
                    </div>
                    <span className="text-sm font-mono font-semibold text-white">
                      {metric.value}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

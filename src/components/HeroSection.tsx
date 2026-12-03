import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Sparkles } from 'lucide-react';
import { Button } from './ui/Button';
import { WorkflowVisualization } from './WorkflowVisualization';

interface HeroSectionProps {
  onStartBuilding: () => void;
  onExplorePlatform: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onStartBuilding,
  onExplorePlatform,
}) => {
  return (
    <section
      id="top"
      className="relative pt-28 sm:pt-36 pb-20 sm:pb-28 overflow-hidden bg-grid-subtle"
    >
      {/* Ambient radial lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full bg-gradient-to-r from-violet-600/20 via-indigo-500/15 to-blue-500/20 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#06060A] to-transparent"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 text-xs font-mono text-violet-200 mb-7"
          >
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            <span>Evidence-Driven AI Software Engineer</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="text-4xl sm:text-6xl lg:text-[68px] font-semibold tracking-[-0.03em] leading-[1.05] text-white"
          >
            Software begins with a problem.{' '}
            <span className="gradient-text-accent">Not a prompt.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 text-base sm:text-xl text-zinc-400 leading-relaxed max-w-2xl mx-auto"
          >
            Discover real problems. Validate ideas. Design intelligent solutions.
            Build software that makes a difference.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24 }}
            className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5"
          >
            <Button
              variant="primary"
              size="lg"
              onClick={onStartBuilding}
              className="w-full sm:w-auto"
            >
              Start Building
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={onExplorePlatform}
              className="w-full sm:w-auto"
            >
              <Compass className="w-4 h-4 text-blue-400" />
              Explore Platform
            </Button>
          </motion.div>

          {/* Subtle discipline strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-mono text-zinc-500"
          >
            <span>01. Signal Forensics</span>
            <span className="hidden sm:inline text-zinc-700">/</span>
            <span>02. Traceable Requirement DNA</span>
            <span className="hidden sm:inline text-zinc-700">/</span>
            <span>03. Counterfactual Simulation</span>
            <span className="hidden sm:inline text-zinc-700">/</span>
            <span>04. Closed-Loop Impact</span>
          </motion.div>
        </div>

        {/* Animated Workflow Visualization */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="mt-14 sm:mt-16"
        >
          <WorkflowVisualization />
        </motion.div>
      </div>
    </section>
  );
};

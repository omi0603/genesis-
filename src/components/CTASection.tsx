import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Compass } from 'lucide-react';
import { Button } from './ui/Button';

interface CTASectionProps {
  onStartBuilding: () => void;
  onExplorePlatform: () => void;
}

export const CTASection: React.FC<CTASectionProps> = ({
  onStartBuilding,
  onExplorePlatform,
}) => {
  return (
    <section className="relative py-24 sm:py-32 border-t border-white/[0.06] overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-violet-600/[0.07] to-transparent"
      />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.55 }}
          className="glass-panel rounded-3xl p-8 sm:p-14 text-center relative overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[480px] h-[240px] rounded-full bg-gradient-to-r from-violet-500/25 to-blue-500/25 blur-[90px]"
          />

          <div className="relative max-w-2xl mx-auto space-y-6">
            <span className="inline-block text-xs font-mono uppercase tracking-widest text-violet-300">
              Private Beta Onboarding
            </span>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-white leading-[1.1]">
              Build software anchored to{' '}
              <span className="gradient-text-accent">verified truth.</span>
            </h2>
            <p className="text-base sm:text-lg text-zinc-400 leading-relaxed">
              Join engineering teams replacing speculative prompt loops with
              evidence-driven discovery, traceable Requirement DNA, and measured
              real-world impact.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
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
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

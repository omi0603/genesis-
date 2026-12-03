import React from 'react';

interface FooterProps {
  onStartBuilding: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onStartBuilding }) => {
  const scrollTo = (id: string) => {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="border-t border-white/[0.07] bg-[#050508]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500/25 to-blue-500/25 border border-white/15 flex items-center justify-center">
                <span className="w-2 h-2 rounded-full bg-violet-400" />
              </span>
              <span className="text-sm font-semibold tracking-[0.14em] text-white uppercase">
                Project <span className="text-violet-300">Genesis</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-sm">
              An evidence-driven AI software engineer built to turn verified
              real-world problems into resilient, measurable software.
            </p>
            <div className="inline-flex items-center gap-2 text-[11px] font-mono text-zinc-400 px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/[0.07]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Platform Architecture Preview
            </div>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 text-xs">
            <div className="space-y-3">
              <div className="font-mono uppercase tracking-wider text-zinc-500">
                Pipeline
              </div>
              <ul className="space-y-2.5 text-zinc-400">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#how-it-works')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    How Genesis Works
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#problem-detective')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Problem Detective
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#requirement-dna')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Requirement DNA
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="font-mono uppercase tracking-wider text-zinc-500">
                Execution
              </div>
              <ul className="space-y-2.5 text-zinc-400">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#counterfactual-builder')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Counterfactual Builder
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#application-builder')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Application Builder
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#impact-monitor')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Real-World Impact Monitor
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="font-mono uppercase tracking-wider text-zinc-500">
                Access
              </div>
              <ul className="space-y-2.5 text-zinc-400">
                <li>
                  <button
                    type="button"
                    onClick={onStartBuilding}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Start Building
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#top')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Back to Top
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 font-mono">
          <span>© {new Date().getFullYear()} PROJECT GENESIS. All rights reserved.</span>
          <span>Software begins with a problem. Not a prompt.</span>
        </div>
      </div>
    </footer>
  );
};

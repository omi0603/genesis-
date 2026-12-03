import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Dna, Link2, ShieldCheck, Terminal } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading';
import { Badge } from './ui/Badge';
import { REQUIREMENT_GENES } from '../data/platformData';

export const RequirementDNASection: React.FC = () => {
  const [selectedId, setSelectedId] = useState(REQUIREMENT_GENES[0].id);
  const selected =
    REQUIREMENT_GENES.find((g) => g.id === selectedId) ?? REQUIREMENT_GENES[0];

  const badgeAccentForType = (type: string) => {
    if (type === 'Functional') return 'violet';
    if (type === 'Invariant') return 'blue';
    if (type === 'Acceptance') return 'emerald';
    return 'neutral';
  };

  return (
    <section
      id="requirement-dna"
      className="relative py-24 sm:py-32 border-t border-white/[0.06]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-1/3 w-[420px] h-[420px] rounded-full bg-blue-600/10 blur-[130px]"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="03 // Requirement DNA"
          title="Every specification inherits its proof from real evidence."
          subtitle="Requirement DNA encodes validated problems into immutable, testable genes—linking functional contracts, invariants, and boundary constraints directly back to empirical evidence."
          accent="blue"
        />

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Interactive Gene Sequence List */}
          <div className="lg:col-span-6 space-y-3">
            {REQUIREMENT_GENES.map((gene, idx) => {
              const active = gene.id === selected.id;
              return (
                <button
                  key={gene.id}
                  type="button"
                  onClick={() => setSelectedId(gene.id)}
                  className={`w-full text-left p-4 sm:p-5 rounded-xl border transition-all duration-200 cursor-pointer relative overflow-hidden ${
                    active
                      ? 'bg-[#0E1322]/95 border-blue-500/55 shadow-[0_0_28px_-8px_rgba(59,130,246,0.45)]'
                      : 'bg-white/[0.02] border-white/[0.08] hover:bg-white/[0.04] hover:border-white/20'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-mono text-blue-300 font-semibold">
                        {gene.code}
                      </span>
                      <Badge accent={badgeAccentForType(gene.type)}>
                        {gene.type}
                      </Badge>
                    </div>
                    <span className="text-[11px] font-mono text-zinc-500">
                      Link #{idx + 1} • {gene.confidence}
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-base font-semibold text-white">
                    {gene.title}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-400 flex items-center gap-1.5 font-mono">
                    <Link2 className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                    {gene.sourceEvidence}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right: DNA Lineage & Contract Inspector */}
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.28 }}
            className="lg:col-span-6 glass-panel rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-blue-500/15 border border-blue-500/35 flex items-center justify-center text-blue-300">
                    <Dna className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] font-mono text-blue-300 uppercase">
                      Compiled Specification Node
                    </div>
                    <div className="text-base font-semibold text-white">
                      {selected.code} — {selected.title}
                    </div>
                  </div>
                </div>
                <Badge accent="emerald">Traceable</Badge>
              </div>

              {/* Lineage Chain */}
              <div className="space-y-3">
                <div className="text-xs font-mono text-zinc-500 uppercase tracking-wider">
                  Bi-Directional Evidence Lineage
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-xs font-mono">
                  <span className="px-3 py-1.5 rounded-lg bg-violet-500/10 border border-violet-500/25 text-violet-200">
                    {selected.sourceEvidence}
                  </span>
                  <span className="text-zinc-500 hidden sm:inline">→</span>
                  <span className="px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/25 text-blue-200">
                    {selected.code}
                  </span>
                  <span className="text-zinc-500 hidden sm:inline">→</span>
                  <span className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-200">
                    Contract Assertion
                  </span>
                </div>
              </div>

              {/* Formal Specification */}
              <div className="p-4 rounded-xl bg-white/[0.025] border border-white/[0.07]">
                <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 uppercase mb-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                  Canonical Requirement Statement
                </div>
                <p className="text-sm sm:text-base text-zinc-100 leading-relaxed">
                  {selected.specification}
                </p>
              </div>
            </div>

            {/* Deterministic Assertion Preview */}
            <div className="rounded-xl bg-[#06060A] border border-white/[0.08] p-4">
              <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 mb-2">
                <span className="flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-violet-400" />
                  Verification Invariant
                </span>
                <span>Immutable Hash: #e94a1c</span>
              </div>
              <code className="block text-xs font-mono text-blue-300 break-all leading-relaxed">
                {selected.verificationRule}
              </code>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

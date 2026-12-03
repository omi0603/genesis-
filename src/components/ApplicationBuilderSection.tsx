import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Cpu, FileCode2, Check, Copy, Layers3 } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading';
import { Badge } from './ui/Badge';
import { BUILDER_ARTIFACTS } from '../data/platformData';

export const ApplicationBuilderSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState(BUILDER_ARTIFACTS[0].id);
  const [copied, setCopied] = useState(false);

  const current =
    BUILDER_ARTIFACTS.find((a) => a.id === activeTab) ?? BUILDER_ARTIFACTS[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in non-HTTPS contexts; ignore silently
    }
  };

  return (
    <section
      id="application-builder"
      className="relative py-24 sm:py-32 border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Narrative & Guarantees */}
          <div className="lg:col-span-5 space-y-8">
            <SectionHeading
              eyebrow="05 // Application Builder"
              title="Production code anchored to verified contracts."
              subtitle="Application Builder translates locked Requirement DNA and your chosen counterfactual into modular TypeScript services, API boundaries, and automated verification suites."
              accent="blue"
            />

            <div className="space-y-3.5">
              {[
                {
                  title: 'Zero Spec Drift',
                  desc: 'Every generated interface and handler carries immutable Requirement DNA references.',
                },
                {
                  title: 'Boundary-First Architecture',
                  desc: 'Typed contracts and fallback guards are synthesized before UI or service glue code.',
                },
                {
                  title: 'Evidence-Bound Test Suites',
                  desc: 'Acceptance tests replay the exact failure conditions discovered by Problem Detective.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.07] flex items-start gap-3.5"
                >
                  <span className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-300 shrink-0 mt-0.5">
                    <Layers3 className="w-3.5 h-3.5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                    <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Interactive Code/Blueprint Viewer */}
          <div className="lg:col-span-7 glass-panel rounded-2xl overflow-hidden">
            {/* File Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-white/[0.08] bg-white/[0.02]">
              <div className="flex flex-wrap items-center gap-1.5">
                {BUILDER_ARTIFACTS.map((artifact) => {
                  const active = artifact.id === current.id;
                  const shortName = artifact.filePath.split('/').pop() ?? artifact.filePath;
                  return (
                    <button
                      key={artifact.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(artifact.id);
                        setCopied(false);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                        active
                          ? 'bg-blue-500/15 text-blue-200 border border-blue-500/40'
                          : 'text-zinc-400 hover:text-white hover:bg-white/[0.05] border border-transparent'
                      }`}
                    >
                      <FileCode2 className="w-3.5 h-3.5" />
                      {shortName}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono text-zinc-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    Copy
                  </>
                )}
              </button>
            </div>

            {/* File Metadata Strip */}
            <div className="px-5 py-3 bg-[#090910] border-b border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
                <Cpu className="w-3.5 h-3.5 text-violet-400" />
                <span>{current.filePath}</span>
              </div>
              <Badge accent="violet">{current.dnaRef}</Badge>
            </div>

            {/* Code Block */}
            <motion.div
              key={current.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="p-5 sm:p-6 bg-[#06060A] overflow-x-auto"
            >
              <p className="text-xs text-zinc-400 mb-4 font-sans">{current.description}</p>
              <pre className="text-xs sm:text-[13px] font-mono leading-relaxed text-zinc-200">
                <code>{current.code}</code>
              </pre>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

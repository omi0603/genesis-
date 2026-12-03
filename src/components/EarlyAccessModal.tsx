import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import { Button } from './ui/Button';

interface EarlyAccessModalProps {
  open: boolean;
  onClose: () => void;
}

export const EarlyAccessModal: React.FC<EarlyAccessModalProps> = ({ open, onClose }) => {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Engineering Lead');
  const [focus, setFocus] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid work email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setError('');
    setEmail('');
    setFocus('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="early-access-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={resetAndClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-lg glass-panel rounded-2xl p-6 sm:p-8"
          >
            <button
              type="button"
              onClick={resetAndClose}
              aria-label="Close modal"
              className="absolute top-4 right-4 p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {submitted ? (
              <div className="py-4 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center mx-auto text-emerald-400">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3
                  id="early-access-title"
                  className="text-xl font-semibold text-white"
                >
                  Early Access Request Recorded
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed max-w-sm mx-auto">
                  Thank you. We noted <span className="text-zinc-200">{email}</span> ({role})
                  for our private beta cohort. Backend onboarding integration is not
                  connected yet in this frontend preview.
                </p>
                <div className="pt-2">
                  <Button variant="secondary" size="md" onClick={resetAndClose}>
                    Return to Landing Page
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2 pr-8">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-violet-300">
                    <Sparkles className="w-3.5 h-3.5" />
                    Project Genesis Private Beta
                  </span>
                  <h3
                    id="early-access-title"
                    className="text-xl sm:text-2xl font-semibold text-white"
                  >
                    Start Building with Evidence
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                    Reserve workspace onboarding for your engineering team. Currently in
                    preview—no live backend submission yet.
                  </p>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="genesis-email"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      Work Email
                    </label>
                    <input
                      id="genesis-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#07070C] border border-white/12 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet-500 transition-colors"
                    />
                    {error && (
                      <p className="mt-1.5 text-xs text-rose-400">{error}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="genesis-role"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      Primary Role
                    </label>
                    <select
                      id="genesis-role"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#07070C] border border-white/12 text-sm text-white focus:outline-none focus:border-violet-500 transition-colors"
                    >
                      <option value="Engineering Lead">Engineering Lead</option>
                      <option value="Founder / CTO">Founder / CTO</option>
                      <option value="Product Architect">Product Architect</option>
                      <option value="Staff Software Engineer">Staff Software Engineer</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="genesis-problem"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      First Problem Space (Optional)
                    </label>
                    <textarea
                      id="genesis-problem"
                      rows={2}
                      value={focus}
                      onChange={(e) => setFocus(e.target.value)}
                      placeholder="e.g., Reducing enterprise onboarding drop-off or support escalations..."
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#07070C] border border-white/12 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet-500 transition-colors resize-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <Button type="button" variant="ghost" size="md" onClick={resetAndClose}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" size="md">
                    Request Access
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

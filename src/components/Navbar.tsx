import React, { useEffect, useState } from 'react';
import { Menu, X, ArrowRight } from 'lucide-react';
import { Button } from './ui/Button';

interface NavbarProps {
  onStartBuilding: () => void;
  onExplorePlatform: () => void;
}

const NAV_LINKS = [
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Problem Detective', href: '#problem-detective' },
  { label: 'Requirement DNA', href: '#requirement-dna' },
  { label: 'Counterfactual', href: '#counterfactual-builder' },
  { label: 'Builder', href: '#application-builder' },
  { label: 'Impact', href: '#impact-monitor' },
];

export const Navbar: React.FC<NavbarProps> = ({ onStartBuilding, onExplorePlatform }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#06060A]/85 backdrop-blur-xl border-b border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setMobileOpen(false);
          }}
          className="flex items-center gap-2.5 group shrink-0"
        >
          <span className="relative w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500/25 via-indigo-500/20 to-blue-500/25 border border-white/15 flex items-center justify-center shadow-[0_0_20px_-4px_rgba(139,92,246,0.5)] group-hover:border-violet-400/50 transition-colors">
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3v6" />
              <circle cx="12" cy="12" r="3" className="stroke-violet-400" />
              <path d="M5.6 18.4l4.2-4.2" />
              <path d="M18.4 18.4l-4.2-4.2" />
            </svg>
          </span>
          <span className="text-sm font-semibold tracking-[0.14em] text-white uppercase">
            Project <span className="text-violet-300">Genesis</span>
          </span>
        </a>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.href)}
              className="px-3 py-1.5 text-xs font-medium text-zinc-400 hover:text-white rounded-md hover:bg-white/[0.05] transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <Button variant="ghost" size="sm" onClick={onExplorePlatform}>
            Explore Platform
          </Button>
          <Button variant="primary" size="sm" onClick={onStartBuilding}>
            Start Building
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden p-2 rounded-lg text-zinc-300 hover:text-white hover:bg-white/[0.06] border border-white/10 transition-colors cursor-pointer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#090910]/95 backdrop-blur-2xl border-b border-white/[0.08] px-4 py-5 space-y-2">
          <nav className="flex flex-col space-y-1" aria-label="Mobile Navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="pt-3 border-t border-white/[0.08] flex flex-col sm:flex-row gap-2.5">
            <Button
              variant="secondary"
              size="md"
              className="w-full"
              onClick={() => {
                setMobileOpen(false);
                onExplorePlatform();
              }}
            >
              Explore Platform
            </Button>
            <Button
              variant="primary"
              size="md"
              className="w-full"
              onClick={() => {
                setMobileOpen(false);
                onStartBuilding();
              }}
            >
              Start Building
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </header>
  );
};

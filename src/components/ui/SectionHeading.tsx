import React from 'react';
import { motion } from 'framer-motion';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  accent?: 'violet' | 'blue';
  align?: 'left' | 'center';
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  subtitle,
  accent = 'violet',
  align = 'left',
}) => {
  const eyebrowStyle =
    accent === 'violet'
      ? 'text-violet-300 border-violet-500/30 bg-violet-500/10'
      : 'text-blue-300 border-blue-500/30 bg-blue-500/10';

  const alignClasses = align === 'center' ? 'text-center mx-auto items-center' : 'text-left items-start';

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`flex flex-col max-w-3xl ${alignClasses}`}
    >
      <span
        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider border mb-5 ${eyebrowStyle}`}
      >
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            accent === 'violet' ? 'bg-violet-400' : 'bg-blue-400'
          }`}
        />
        {eyebrow}
      </span>
      <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-white leading-[1.12]">
        {title}
      </h2>
      <p className="mt-4 text-base sm:text-lg text-zinc-400 leading-relaxed max-w-2xl">
        {subtitle}
      </p>
    </motion.div>
  );
};

import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle } from '@phosphor-icons/react';

interface ToastProps {
  message: string | null;
}

const EASE_WEIGHTED = [0.22, 1, 0.36, 1] as const;

export const Toast: React.FC<ToastProps> = ({ message }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          transition={{ duration: 0.3, ease: EASE_WEIGHTED }}
          className="no-print fixed right-4 bottom-24 z-50 flex items-center gap-2 rounded-xl border border-white/[0.12] bg-[#1F1F1F] px-4 py-3 text-[#EDEDED] sm:right-6"
        >
          <CheckCircle size={16} weight="regular" className="shrink-0 text-[#4CC38A]" />
          <span className="body-5">{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

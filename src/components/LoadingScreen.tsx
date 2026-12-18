import { memo } from 'react';
import { m } from 'motion/react';
import { CLOUDINARY_LOGO_URL } from '../lib/devicePerf';

export const LoadingScreen = memo(function LoadingScreen() {
  return (
    <m.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center"
    >
      <div className="relative">
        {/* Pure GPU CSS Spinning Ring */}
        <div className="w-24 h-24 rounded-full border-2 border-[#00FF7F]/20 border-t-[#00FF7F] animate-loader-spin will-change-transform" />

        {/* Logo in Center */}
        <m.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <img
            src={CLOUDINARY_LOGO_URL}
            alt="PROTEC Logo"
            width={48}
            height={48}
            decoding="async"
            fetchPriority="high"
            className="w-12 h-12 object-contain"
            referrerPolicy="no-referrer"
          />
        </m.div>
      </div>

      <m.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.12, ease: 'easeOut' }}
        className="mt-8 flex flex-col items-center"
      >
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-white/90 to-white/60 font-black tracking-[0.2em] uppercase text-xs mb-2 italic">
          PROTEC COMPUTER
        </span>
        <div className="w-32 h-[1px] bg-white/10 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#00FF7F] to-transparent animate-loader-bar will-change-transform" />
        </div>
      </m.div>
    </m.div>
  );
});

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Scene } from './components/Scene';
import { LoadingScreen } from './components/LoadingScreen';
import { ArrowUpRight } from 'lucide-react';
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { LazyMotion, domAnimation, m, AnimatePresence } from 'motion/react';
import { CLOUDINARY_LOGO_URL, getDevicePerformanceTier } from './lib/devicePerf';

const SECTION_SHORTCUTS = [
  { num: '01', label: 'Início', href: '#inicio' },
  { num: '02', label: 'O que fazemos', href: '#fazemos' },
  { num: '03', label: 'Performance', href: '#performance' },
  { num: '04', label: 'Peças & Acessórios', href: '#pecas' },
  { num: '05', label: 'Localização & Contacto', href: '#localizacao' },
] as const;

export default function App() {
  const [scrolled, setScrolled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const scrolledRef = useRef(false);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const minSplashDoneRef = useRef(false);
  const mediaReadyRef = useRef(false);

  const perfTier = useMemo(() => getDevicePerformanceTier(), []);

  const tryFinishLoading = useCallback(() => {
    if (minSplashDoneRef.current && mediaReadyRef.current) {
      setIsLoading(false);
    }
  }, []);

  const handleMediaReady = useCallback(() => {
    mediaReadyRef.current = true;
    tryFinishLoading();
  }, [tryFinishLoading]);

  useEffect(() => {
    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;
      const y = window.scrollY;
      const next = y > 48;
      if (next !== scrolledRef.current) {
        scrolledRef.current = next;
        setScrolled(next);
      }

      // GPU-only scaleX scroll progress indicator (zero React re-renders)
      if (progressBarRef.current) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    // Fast native-app splash: minimum 550ms, auto-dismisses as soon as video is ready (max 1100ms cap)
    const minTimer = window.setTimeout(() => {
      minSplashDoneRef.current = true;
      tryFinishLoading();
    }, 550);

    const maxTimer = window.setTimeout(() => {
      setIsLoading(false);
    }, 1100);

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, [tryFinishLoading]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleJumpToSection = useCallback((href: string) => {
    setMenuOpen(false);
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const navBlurClass =
    perfTier === 'low' ? '' : 'backdrop-blur-md md:backdrop-blur-lg';

  const navSurfaceClass =
    perfTier === 'low'
      ? scrolled
        ? 'bg-[#090B10]/94 border-white/15 py-2 shadow-[0_14px_32px_-12px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.12)]'
        : 'bg-[#090B10]/82 border-white/15 py-2.5 md:py-3 shadow-[0_10px_24px_-12px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.12)]'
      : scrolled
        ? 'bg-[#090B10]/80 border-white/15 py-2 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.12)]'
        : 'bg-[#090B10]/45 border-white/15 py-2.5 md:py-3 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.12)]';

  return (
    <LazyMotion features={domAnimation} strict>
      <main className="relative w-full min-h-screen bg-[#050608] overflow-x-clip touch-manipulation">
        {/* Razor-thin spatial scroll depth bar */}
        <div className="fixed top-0 left-0 right-0 h-[2px] z-[60] pointer-events-none bg-white/5">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-gradient-to-r from-[#00FF7F] via-[#0055FF] to-[#00FF7F] will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        {/* Splash overlay runs on top while Scene & video preload in parallel */}
        <AnimatePresence>
          {isLoading && <LoadingScreen key="loader" />}
        </AnimatePresence>

        {/* Compact 3-zone floating Top Bar (keeps mobile sticky footprint well under 15%) */}
        <header className="fixed top-0 left-0 w-full z-50 px-3 pt-3 md:px-6 md:pt-5 pointer-events-none">
          <m.div
            initial={false}
            animate={{
              scale: scrolled ? 0.94 : 1,
              y: scrolled ? 2 : 0,
            }}
            transition={{
              type: 'spring',
              stiffness: 400,
              damping: 30,
              mass: 0.8,
            }}
            className={`max-w-6xl mx-auto flex justify-between items-center gap-6 border rounded-[24px] px-3.5 md:px-6 pointer-events-auto will-change-transform transition-[background-color,border-color,padding,box-shadow] duration-300 ease-out ${navBlurClass} ${navSurfaceClass}`}
          >
              {/* Zone 1: Brand lockup */}
              <a
                href="#inicio"
                className="flex items-center gap-3 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00FF7F] rounded-xl"
              >
                <div
                  className={`flex items-center justify-center rounded-[14px] border transition-[background-color,padding,border-color,box-shadow] duration-300 ease-out ${
                    scrolled
                      ? 'bg-white/95 p-1.5 border-white shadow-[0_8px_20px_-6px_rgba(0,0,0,0.35)]'
                      : 'bg-transparent p-0 border-transparent shadow-none'
                  }`}
                >
                  <m.img
                    initial={false}
                    animate={{
                      scale: scrolled ? 1.08 : 1,
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 300,
                      damping: 20,
                    }}
                    src={CLOUDINARY_LOGO_URL}
                    alt="PROTEC COMPUTER Logo"
                    width={56}
                    height={56}
                    decoding="async"
                    fetchPriority="high"
                    className="h-10 md:h-12 w-auto object-contain origin-left will-change-transform"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div
                  className={`grid transition-[grid-template-columns,opacity,transform] duration-300 ease-in-out ${
                    scrolled
                      ? 'grid-cols-[0fr] opacity-0 -translate-x-3 pointer-events-none'
                      : 'grid-cols-[1fr] opacity-100 translate-x-0'
                  }`}
                >
                  <span className="overflow-hidden whitespace-nowrap text-sm md:text-base font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-white/90 to-white/70 leading-none font-display uppercase italic pr-1">
                    PROTEC COMPUTER
                  </span>
                </div>
              </a>

              {/* Zone 2: Clean single-line navigation links */}
              <nav aria-label="Navegação principal" className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-300">
                <a href="#fazemos" className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#00FF7F]">
                  Serviços
                </a>
                <a href="#performance" className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#00FF7F]">
                  Performance
                </a>
                <a href="#pecas" className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#00FF7F]">
                  Peças
                </a>
                <a href="#localizacao" className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#00FF7F]">
                  Contacto
                </a>
              </nav>

              {/* Zone 3: Hamburger menu trigger for section shortcuts */}
              <div className="flex items-center shrink-0">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-label={menuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
                  aria-expanded={menuOpen}
                  aria-controls="section-shortcut-menu"
                  className={`relative flex flex-col items-center justify-center gap-[5px] w-11 h-11 rounded-[14px] border shrink-0 transition-colors duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00FF7F] ${
                    menuOpen
                      ? 'bg-[#00FF7F] border-[#00FF7F] text-gray-950'
                      : 'bg-white/10 hover:bg-white/16 border-white/15 text-white'
                  }`}
                >
                  <span
                    className={`block w-5 h-[2px] rounded-full bg-current transition-transform duration-200 will-change-transform ${
                      menuOpen ? 'translate-y-[3.5px] rotate-45' : ''
                    }`}
                  />
                  <span
                    className={`block w-5 h-[2px] rounded-full bg-current transition-transform duration-200 will-change-transform ${
                      menuOpen ? '-translate-y-[3.5px] -rotate-45' : ''
                    }`}
                  />
                </button>
              </div>
            </m.div>

            {/* Quick-jump Section Shortcut Menu */}
            <AnimatePresence>
              {menuOpen && (
                <>
                  <m.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    onClick={() => setMenuOpen(false)}
                    aria-hidden="true"
                    className="fixed inset-0 bg-black/50 pointer-events-auto -z-10"
                  />

                  <m.nav
                    id="section-shortcut-menu"
                    aria-label="Atalhos das secções"
                    initial={{ opacity: 0, y: -10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className={`max-w-6xl mx-auto mt-2.5 flex justify-end pointer-events-none will-change-transform`}
                  >
                    <div
                      className={`w-full sm:w-80 rounded-[22px] border border-white/15 bg-[#0A0D14]/94 p-2.5 shadow-[0_24px_54px_-12px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.12)] pointer-events-auto ${navBlurClass}`}
                    >
                      <div className="flex flex-col divide-y divide-white/[0.07]">
                        {SECTION_SHORTCUTS.map((item) => (
                          <a
                            key={item.href}
                            href={item.href}
                            onClick={(e) => {
                              e.preventDefault();
                              handleJumpToSection(item.href);
                            }}
                            className="group flex items-center justify-between min-h-[48px] px-3.5 py-2.5 rounded-xl text-white/90 hover:text-white hover:bg-white/[0.06] active:bg-white/[0.1] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00FF7F]"
                          >
                            <span className="flex items-center gap-3.5">
                              <span className="text-[11px] font-bold tracking-[0.16em] text-[#00FF7F] tabular-nums">
                                {item.num}
                              </span>
                              <span className="text-sm font-semibold tracking-tight">
                                {item.label}
                              </span>
                            </span>
                            <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-[#00FF7F] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150" />
                          </a>
                        ))}
                      </div>

                      <div className="pt-2.5 mt-1.5 border-t border-white/10">
                        <a
                          href="https://wa.me/258846254794"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center justify-center gap-2 w-full min-h-[46px] rounded-xl bg-[#00FF7F] text-gray-950 font-black text-sm tracking-tight hover:bg-[#00e673] active:scale-[0.98] transition-transform duration-150 shadow-[0_8px_24px_-6px_rgba(0,255,127,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                          <span>Falar no WhatsApp</span>
                          <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
                        </a>
                      </div>
                    </div>
                  </m.nav>
                </>
              )}
            </AnimatePresence>
          </header>

        {/* Scene mounts immediately so video & hero preload behind the splash */}
        <Scene perfTier={perfTier} onMediaReady={handleMediaReady} />
      </main>
    </LazyMotion>
  );
}

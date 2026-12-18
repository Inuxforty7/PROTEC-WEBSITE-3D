import { memo, useEffect, useRef, useState, type CSSProperties } from 'react';
import { m } from 'motion/react';
import {
  Shield,
  Battery,
  Monitor,
  Keyboard,
  Phone,
  MapPin,
  Cpu,
  Zap,
  Users,
  Star,
  ArrowUpRight,
} from 'lucide-react';
import type { PerformanceTier } from '../lib/devicePerf';
import {
  HeroScrollStage,
  SpatialChapter,
  ChapterTextLayer,
  ChapterDivider,
  SpatialBentoGrid,
  SpatialBentoTile,
  SpatialScrollStrip,
} from './ScrollMotion';

const WHATSAPP_BASE = 'https://wa.me/258846254794';

const PARTS = [
  { icon: Battery, title: 'Baterias', detail: 'Originais e compatíveis' },
  { icon: Phone, title: 'Carregadores', detail: 'Todas as voltagens' },
  { icon: Monitor, title: "LCD's", detail: 'Troca com precisão' },
  { icon: Keyboard, title: 'Teclados', detail: 'PT / EN sob medida' },
  { icon: Shield, title: "Cover's", detail: 'Carcaças e dobradiças' },
  { icon: Zap, title: 'Fontes', detail: 'Desktop e workstation' },
] as const;

const MARQUEE_UNITS = [0, 1] as const;
const FIVE_STARS = [0, 1, 2, 3, 4] as const;
const CURRENT_YEAR = new Date().getFullYear();

interface PageContentProps {
  perfTier: PerformanceTier;
  videoDuration?: number;
}

const MarqueeTrack = memo(function MarqueeTrack() {
  return (
    <div className="flex shrink-0 items-center gap-8 md:gap-14 pr-8 md:pr-14">
      {MARQUEE_UNITS.map((unit) => (
        <div key={unit} className="flex items-center gap-8 md:gap-14">
          <div className="flex items-center gap-2.5">
            <div className="flex gap-0.5" aria-hidden="true">
              {FIVE_STARS.map((j) => (
                <Star key={j} className="w-3.5 h-3.5 md:w-4 md:h-4 text-amber-400 fill-amber-400" />
              ))}
            </div>
            <span className="text-white font-semibold text-xs md:text-sm tracking-wide tabular-nums">
              5.0 no Google
            </span>
          </div>

          <span aria-hidden="true" className="text-white/25 text-xs select-none">
            ·
          </span>

          <span className="text-zinc-300 font-medium text-xs md:text-sm tracking-wide tabular-nums">
            <strong className="text-white font-semibold">+1000</strong> reparações concluídas
          </span>

          <span aria-hidden="true" className="text-white/25 text-xs select-none">
            ·
          </span>

          <span className="text-zinc-200 text-xs md:text-sm font-medium tracking-wide">
            Diagnóstico Rápido
          </span>

          <span aria-hidden="true" className="text-white/25 text-xs select-none">
            ·
          </span>
        </div>
      ))}
    </div>
  );
});

export const PageContent = memo(function PageContent({
  perfTier,
  videoDuration = 5.224,
}: PageContentProps) {
  const heroRef = useRef<HTMLElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const [heroVisible, setHeroVisible] = useState(true);
  const [marqueeVisible, setMarqueeVisible] = useState(true);

  // Pause Hero & Marquee GPU animations completely when scrolled off-screen
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const heroEl = heroRef.current;
    const marqueeEl = marqueeRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === heroEl) {
            setHeroVisible(entry.isIntersecting);
          } else if (entry.target === marqueeEl) {
            setMarqueeVisible(entry.isIntersecting);
          }
        }
      },
      { rootMargin: '80px 0px' }
    );

    if (heroEl) observer.observe(heroEl);
    if (marqueeEl) observer.observe(marqueeEl);
    return () => observer.disconnect();
  }, []);

  const cardSurface = perfTier === 'low' ? 'ds-card-low' : 'ds-card';
  const tileSurface = perfTier === 'low' ? 'ds-tile-low' : 'ds-tile';
  const heroLoopStyle = {
    '--video-loop-dur': `${videoDuration}s`,
  } as CSSProperties;

  return (
    <div className="w-full pointer-events-none">
      {/* Page 1: Scroll-reactive Hero stage with split depth departure */}
      <HeroScrollStage
        id="inicio"
        sectionRef={heroRef}
        style={heroLoopStyle}
        perfTier={perfTier}
        className={`relative min-h-[100svh] flex flex-col justify-end px-4 sm:px-6 md:px-12 lg:px-16 max-w-6xl mx-auto pointer-events-auto pb-14 md:pb-20 pt-28 ${
          heroVisible ? '' : 'hero-paused'
        }`}
        headline={
          <>
            <m.h1
              initial={{ opacity: 0, y: 20, skewX: -2 }}
              animate={{ opacity: 1, y: 0, skewX: 0 }}
              transition={{ duration: 0.75, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="text-[clamp(2.25rem,10.8vw,2.85rem)] sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tighter leading-[0.89] mb-3.5 sm:mb-5 font-display uppercase italic text-left"
            >
              {/* Sculpted Glass Shape Cutout Reveal strictly framing the headline */}
              <span className="relative inline-block -mx-2.5 px-2.5 pr-4 py-2 sm:-mx-4 sm:px-4 sm:pr-6 sm:py-3">
                {/* Static rounded overflow mask so inner glass plate runs on pure GPU translate3d */}
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[16px] overflow-hidden pointer-events-none select-none contain-paint"
                >
                  <span
                    data-video-sync
                    className={`absolute inset-0 rounded-[16px] overflow-hidden animate-glass-cut-reveal will-change-transform ${
                      perfTier === 'low' ? 'glass-cut-surface-low' : 'glass-cut-surface'
                    }`}
                  >
                    {/* Precision selection-cut corner crop marks */}
                    <span className="absolute top-1.5 left-1.5 w-2.5 h-2.5 border-t-[1.5px] border-l-[1.5px] border-[#00FF7F]/85 rounded-tl-[4px]" />
                    <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 border-t-[1.5px] border-r-[1.5px] border-white/55 rounded-tr-[4px]" />
                    <span className="absolute bottom-1.5 left-1.5 w-2.5 h-2.5 border-b-[1.5px] border-l-[1.5px] border-white/55 rounded-bl-[4px]" />
                    <span className="absolute bottom-1.5 right-1.5 w-2.5 h-2.5 border-b-[1.5px] border-r-[1.5px] border-[#00FF7F]/85 rounded-br-[4px]" />

                    {/* Specular diagonal reflection sweeping across the frosted glass shape */}
                    {perfTier !== 'low' && (
                      <span
                        data-video-sync
                        className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/22 to-transparent animate-glass-cut-sheen will-change-transform"
                      />
                    )}
                  </span>
                </span>

                {/* Leading luminous selection-cut beam tracing the reveal slice */}
                <span
                  aria-hidden="true"
                  className="absolute inset-0 overflow-hidden rounded-[16px] pointer-events-none select-none z-10"
                >
                  <span
                    data-video-sync
                    className="absolute inset-y-0 left-0 w-full animate-glass-cut-beam will-change-transform"
                  >
                    <span className="block h-full w-[2px] bg-gradient-to-b from-white via-[#00FF7F] to-[#0055FF]" />
                  </span>
                </span>

                {/* Crisp, original-color headline text floating cleanly above the glass shape */}
                <span className="relative z-20 inline-block text-white text-shadow-hero">
                  Assistência de
                </span>
                <br />
                <span
                  data-video-sync
                  className="relative z-20 inline-block text-transparent bg-clip-text bg-gradient-to-r from-[#00FF7F] via-[#0055FF] to-[#00FF7F] bg-[length:200%_auto] animate-text-gradient"
                >
                  Computadores.
                </span>
              </span>
            </m.h1>

            {/* Subtitles: crisp single-line mobile stretch with clear 3-tier hierarchy under the display headline */}
            <m.div
              initial={{ opacity: 0, x: -18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.75, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-start gap-2 sm:gap-2.5 mb-7 sm:mb-8 relative will-change-transform"
            >
              <p className="text-[clamp(0.76rem,3.8vw,1.1rem)] sm:text-xl md:text-2xl lg:text-[1.65rem] font-medium text-white tracking-[-0.015em] leading-snug whitespace-nowrap text-shadow-sub">
                Especialistas em montagem, reparação e venda.
              </p>

              <div
                aria-hidden="true"
                className="w-10 sm:w-12 h-px bg-gradient-to-r from-[#00FF7F]/80 via-white/30 to-transparent"
              />

              <p className="text-[clamp(0.7rem,3.35vw,0.94rem)] sm:text-base md:text-lg text-zinc-100 font-medium tracking-[0.015em] leading-snug whitespace-nowrap text-shadow-sub">
                Consertando o presente,{' '}
                <span className="text-[#00FF7F] font-semibold">garantindo o futuro.</span>
              </p>
            </m.div>
          </>
        }
        cta={
          <m.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-start gap-4 w-full sm:w-auto will-change-transform"
          >
            <m.a
              href="#localizacao"
              whileHover={{ scale: 1.03, y: -3 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              className="group relative flex items-center justify-center gap-3.5 bg-[#00FF7F] text-gray-950 min-h-[56px] px-8 md:px-10 py-3.5 rounded-full font-black text-base md:text-lg tracking-tight overflow-hidden transition-shadow duration-300 shadow-[0_12px_32px_-8px_rgba(0,255,127,0.45)] hover:shadow-[0_16px_42px_-6px_rgba(0,255,127,0.65)] will-change-transform w-full sm:w-auto whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {/* Pure CSS Shimmer Effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-500 ease-in-out pointer-events-none" />

              <span className="relative z-10">REPARAR AGORA</span>
              <span className="relative z-10 flex items-center justify-center w-8 h-8 rounded-full bg-gray-950/12 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="w-5 h-5 stroke-[2.5]" />
              </span>
            </m.a>
          </m.div>
        }
      />

      {/* Scroll-reactive Social Proof Bridge */}
      <SpatialScrollStrip
        perfTier={perfTier}
        className={`w-full bg-[#07090D]/80 border-y border-white/10 py-3.5 overflow-hidden relative flex z-20 pointer-events-auto ${
          perfTier === 'low' ? '' : 'backdrop-blur-md'
        }`}
      >
        <div ref={marqueeRef} className="relative flex w-full overflow-hidden">
          <div className="absolute inset-y-0 left-0 w-12 md:w-28 bg-gradient-to-r from-[#050608] to-transparent z-10 pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-12 md:w-28 bg-gradient-to-l from-[#050608] to-transparent z-10 pointer-events-none" />

          <div
            className={`flex whitespace-nowrap w-max animate-marquee will-change-transform ${
              marqueeVisible ? '' : 'marquee-paused'
            }`}
          >
            <MarqueeTrack />
            <MarqueeTrack />
          </div>
        </div>
      </SpatialScrollStrip>

      {/*
        Living Spatial Storytelling Flow:
        Every chapter & typography layer responds physically to scroll progress with
        directional momentum, layered depth parallax, and self-drawing dividers.
      */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 lg:px-16 py-16 md:py-28 space-y-20 md:space-y-32 pointer-events-auto">
        {/* Chapter 01: Enters physically from the right */}
        <SpatialChapter
          id="fazemos"
          direction="from-right"
          perfTier={perfTier}
          sectionClassName="flex flex-col items-end"
          cardClassName={`w-full md:max-w-[520px] p-7 sm:p-8 md:p-10 rounded-[28px] ${cardSurface}`}
        >
          <ChapterTextLayer depth={1} className="flex items-center justify-between gap-4 mb-5">
            <span className="text-xs font-medium text-zinc-400 tracking-wide">
              Assistência Técnica
            </span>
            <span className="font-display text-xs font-bold text-[#00FF7F] tabular-nums">
              01
            </span>
          </ChapterTextLayer>

          <ChapterTextLayer depth={2}>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-[1.04] mb-4 font-display">
              O que <span className="text-[#00FF7F] italic">fazemos.</span>
            </h2>
          </ChapterTextLayer>

          <ChapterTextLayer depth={3}>
            <p className="text-[15px] md:text-base text-zinc-300 leading-[1.65] font-normal mb-7">
              Diagnóstico preciso e soluções rápidas para hardware e software. Cuidamos da sua máquina com rigor.
            </p>
          </ChapterTextLayer>

          <ChapterDivider className="mb-5" />

          <ChapterTextLayer
            depth={1}
            className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-zinc-400"
          >
            <span className="text-zinc-200 font-medium">Reparação de placa</span>
            <span aria-hidden="true" className="text-white/25">·</span>
            <span className="text-zinc-200 font-medium">Limpeza térmica</span>
            <span aria-hidden="true" className="text-white/25">·</span>
            <span className="text-zinc-200 font-medium">Software e dados</span>
          </ChapterTextLayer>
        </SpatialChapter>

        {/* Chapter 02: Enters physically from the left */}
        <SpatialChapter
          id="performance"
          direction="from-left"
          perfTier={perfTier}
          sectionClassName="flex flex-col items-start"
          cardClassName={`w-full md:max-w-[520px] p-7 sm:p-8 md:p-10 rounded-[28px] ${cardSurface}`}
        >
          <ChapterTextLayer depth={1} className="flex items-center justify-between gap-4 mb-5">
            <span className="text-xs font-medium text-zinc-400 tracking-wide">
              Engenharia & Upgrade
            </span>
            <span className="font-display text-xs font-bold text-[#0055FF] tabular-nums">
              02
            </span>
          </ChapterTextLayer>

          <ChapterTextLayer depth={2}>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-[1.04] mb-4 font-display">
              Performance <span className="text-[#0055FF] italic">Máxima.</span>
            </h2>
          </ChapterTextLayer>

          <ChapterTextLayer depth={3}>
            <p className="text-[15px] md:text-base text-zinc-300 leading-[1.65] font-normal mb-7">
              Upgrade de componentes e montagem personalizada para trabalho ou gaming de elite.
            </p>
          </ChapterTextLayer>

          <ChapterDivider className="mb-5" />

          {/* Clean unboxed technical signature */}
          <ChapterTextLayer depth={1} className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex items-center justify-center w-10 h-10 rounded-[14px] bg-[#0055FF]/15 text-[#4D8BFF] shrink-0">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-white text-sm leading-tight">Hardware Expert</h3>
                <p className="text-xs text-zinc-400 mt-0.5">Performance garantida</p>
              </div>
            </div>
            <a
              href={`${WHATSAPP_BASE}?text=${encodeURIComponent('Olá PROTEC! Gostaria de fazer um upgrade ou montagem personalizada.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00FF7F] hover:text-white transition-colors min-h-[44px] px-2 whitespace-nowrap shrink-0"
            >
              <span>Consultar</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </ChapterTextLayer>
        </SpatialChapter>

        {/* Chapter 03: Parts Grid (Asymmetric Lead Card + Differential Dual-Column Depth Grid) */}
        <section id="pecas">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-7 items-stretch">
            {/* Editorial Lead Card */}
            <SpatialChapter
              direction="from-left"
              perfTier={perfTier}
              sectionClassName="lg:col-span-5 flex"
              cardClassName={`w-full p-7 sm:p-8 md:p-10 rounded-[28px] flex flex-col justify-between ${cardSurface}`}
            >
              <div>
                <ChapterTextLayer depth={1} className="flex items-center justify-between gap-4 mb-5">
                  <span className="text-xs font-medium text-zinc-400 tracking-wide">
                    Stock Disponível
                  </span>
                  <span className="font-display text-xs font-bold text-[#00FF7F] tabular-nums">
                    03
                  </span>
                </ChapterTextLayer>

                <ChapterTextLayer depth={2}>
                  <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-[1.04] mb-4 font-display">
                    Peças & <br />
                    <span className="text-[#00FF7F] italic">Acessórios.</span>
                  </h2>
                </ChapterTextLayer>

                <ChapterTextLayer depth={3}>
                  <p className="text-[15px] md:text-base text-zinc-300 leading-[1.65] font-normal">
                    Stock completo para todas as marcas e modelos. Toque em qualquer componente para verificar disponibilidade imediata.
                  </p>
                </ChapterTextLayer>
              </div>

              <div className="mt-8">
                <ChapterDivider className="mb-4" />
                <ChapterTextLayer depth={1} className="flex items-center justify-between text-xs text-zinc-400">
                  <span>Todas as marcas</span>
                  <span className="text-zinc-200 font-medium">Entrega & instalação</span>
                </ChapterTextLayer>
              </div>
            </SpatialChapter>

            {/* Ergonomic 2-Column Touch Grid with differential column parallax */}
            <SpatialBentoGrid
              perfTier={perfTier}
              className="lg:col-span-7 grid grid-cols-2 gap-3.5 md:gap-4"
            >
              {(gridProgress) => (
                <>
                  {PARTS.map((item, i) => {
                    const whatsappHref = `${WHATSAPP_BASE}?text=${encodeURIComponent(
                      `Olá PROTEC COMPUTER! Gostaria de consultar disponibilidade e preço para ${item.title}.`
                    )}`;

                    return (
                      <SpatialBentoTile
                        key={item.title}
                        index={i}
                        progress={gridProgress}
                        perfTier={perfTier}
                        href={whatsappHref}
                        className={`${tileSurface} p-5 md:p-6 rounded-[22px] min-h-[118px] md:min-h-[132px] flex flex-col justify-between group hover:border-[#00FF7F]/35 transition-[border-color,background-color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00FF7F]`}
                      >
                        <div className="flex items-center justify-between w-full mb-4">
                          <div className="flex items-center justify-center w-10 h-10 rounded-[13px] bg-white/[0.06] text-[#00FF7F] group-hover:bg-[#00FF7F]/15 transition-colors">
                            <item.icon className="w-5 h-5" />
                          </div>
                          <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover:text-[#00FF7F] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                        </div>

                        <div>
                          <h3 className="font-display font-bold text-white text-sm md:text-base tracking-tight leading-snug">
                            {item.title}
                          </h3>
                          <p className="text-xs text-zinc-400 mt-0.5 leading-snug">
                            {item.detail}
                          </p>
                        </div>
                      </SpatialBentoTile>
                    );
                  })}

                  {/* Full-width catalog prompt row */}
                  <SpatialBentoTile
                    index={6}
                    progress={gridProgress}
                    perfTier={perfTier}
                    href="https://chat.whatsapp.com/your-group-id"
                    className={`col-span-2 ${tileSurface} px-5 py-4 rounded-[18px] min-h-[52px] flex items-center justify-between group hover:border-[#00FF7F]/35 transition-[border-color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00FF7F]`}
                  >
                    <span className="text-zinc-300 font-medium text-xs md:text-sm">
                      ... e muito mais no catálogo atualizado
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#00FF7F] whitespace-nowrap shrink-0">
                      Ver grupo
                      <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </span>
                  </SpatialBentoTile>
                </>
              )}
            </SpatialBentoGrid>
          </div>
        </section>

        {/* Chapter 04: Expansive Conversion Finale & Quiet Footer */}
        <section id="localizacao" className="pt-4 pb-4">
          <SpatialChapter
            direction="from-center"
            mode="finale"
            perfTier={perfTier}
            cardClassName={`${cardSurface} rounded-[32px] p-7 sm:p-9 md:p-12 text-white overflow-hidden relative`}
          >
            {/* Lightweight radial ambient highlight (0ms blur cost) */}
            <div className="absolute -top-28 -right-24 w-[24rem] h-[24rem] rounded-full bg-[radial-gradient(circle,rgba(0,255,127,0.12)_0%,transparent_68%)] pointer-events-none" />
            <div className="absolute -bottom-32 -left-24 w-[22rem] h-[22rem] rounded-full bg-[radial-gradient(circle,rgba(0,85,255,0.12)_0%,transparent_68%)] pointer-events-none" />

            <div className="relative z-10 max-w-2xl mx-auto text-center">
              {/* Clean unboxed editorial metadata */}
              <ChapterTextLayer depth={1} className="flex items-center justify-center gap-2.5 text-xs text-zinc-400 mb-4">
                <span className="font-display font-bold text-[#00FF7F] tabular-nums">04</span>
                <span aria-hidden="true" className="text-white/25">·</span>
                <span className="text-zinc-200 font-medium">Mercado Anexo do Zimpeto</span>
                <span aria-hidden="true" className="text-white/25">·</span>
                <span>Maputo</span>
              </ChapterTextLayer>

              <ChapterTextLayer depth={2}>
                <h2 className="text-3xl sm:text-4xl md:text-6xl font-bold tracking-tight leading-[1.02] mb-4 font-display">
                  Venda & <span className="text-[#00FF7F] italic">Reparação.</span>
                </h2>
              </ChapterTextLayer>

              <ChapterTextLayer depth={3}>
                <p className="text-[15px] md:text-base text-zinc-300 leading-[1.65] mb-8 max-w-lg mx-auto">
                  Especialistas em montagem, reparação e venda de laptops e computadores com diagnóstico rápido.
                </p>
              </ChapterTextLayer>

              {/* Clear visual hierarchy: 1 Dominant Primary CTA + 2 Balanced Secondary Actions */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                <m.a
                  href={WHATSAPP_BASE}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  className="flex items-center justify-center gap-2.5 bg-[#00FF7F] text-gray-950 min-h-[52px] px-7 py-3 rounded-full font-bold text-sm tracking-tight hover:bg-[#00e673] shadow-[0_10px_28px_-6px_rgba(0,255,127,0.4)] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Phone className="w-4 h-4 stroke-[2.25]" />
                  <span>Contacto Direto</span>
                </m.a>

                <m.a
                  href="https://chat.whatsapp.com/your-group-id"
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  className="flex items-center justify-center gap-2.5 bg-white/[0.08] text-white min-h-[52px] px-6 py-3 rounded-full font-semibold text-sm hover:bg-white/[0.15] transition-colors duration-200 border border-white/15 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00FF7F]"
                >
                  <Users className="w-4 h-4" />
                  <span>Grupo (Catálogo)</span>
                </m.a>

                <m.a
                  href="https://maps.google.com/?q=Mercado+Anexo+do+Zimpeto+Maputo"
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  className="flex items-center justify-center gap-2.5 bg-white/[0.06] text-white min-h-[52px] px-6 py-3 rounded-full font-semibold text-sm hover:bg-[#0055FF]/20 hover:border-[#0055FF]/50 transition-colors duration-200 border border-white/18 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00FF7F]"
                >
                  <MapPin className="w-4 h-4 text-[#00FF7F] shrink-0" />
                  <span>Ver no Mapa</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                </m.a>
              </div>
            </div>
          </SpatialChapter>

          {/* Quiet Footer */}
          <footer className="w-full pt-8 pb-4 text-center flex flex-col items-center gap-2">
            <span className="text-[#00FF7F]/90 font-medium italic text-xs">
              "A sua satisfação é o nosso orgulho!"
            </span>
            <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] text-zinc-500">
              <span>© {CURRENT_YEAR} PROTEC COMPUTER</span>
              <span aria-hidden="true" className="text-white/20">·</span>
              <span>
                Desenvolvido por <span className="text-zinc-300 font-medium">TchovaDigital</span>
              </span>
            </div>
          </footer>
        </section>
      </div>
    </div>
  );
});

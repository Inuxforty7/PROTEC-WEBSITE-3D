import {
  createContext,
  useContext,
  useRef,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  m,
  useScroll,
  useTransform,
  useSpring,
  type MotionValue,
} from 'motion/react';
import type { PerformanceTier } from '../lib/devicePerf';

const SPRING_CONFIG = {
  stiffness: 155,
  damping: 26,
  mass: 0.45,
} as const;

interface ChapterScrollCtx {
  progress: MotionValue<number>;
  isFinale: boolean;
  isLow: boolean;
}

const ChapterContext = createContext<ChapterScrollCtx | null>(null);

/**
 * Only mounts a Motion spring loop on medium/high devices.
 * Weak & Battery Saver phones receive the direct scroll MotionValue (0 spring CPU ticks!).
 */
function SpringProgressBridge({
  raw,
  children,
}: {
  raw: MotionValue<number>;
  children: (progress: MotionValue<number>) => ReactNode;
}) {
  const spring = useSpring(raw, SPRING_CONFIG);
  return <>{children(spring)}</>;
}

function AdaptiveProgress({
  raw,
  perfTier,
  children,
}: {
  raw: MotionValue<number>;
  perfTier: PerformanceTier;
  children: (progress: MotionValue<number>) => ReactNode;
}) {
  if (perfTier === 'low') {
    return <>{children(raw)}</>;
  }
  return <SpringProgressBridge raw={raw}>{children}</SpringProgressBridge>;
}

function HeroScrollPlanes({
  progress,
  perfTier,
  headline,
  cta,
}: {
  progress: MotionValue<number>;
  perfTier: PerformanceTier;
  headline: ReactNode;
  cta: ReactNode;
}) {
  const isLow = perfTier === 'low';
  const headY = useTransform(progress, [0, 1], [0, isLow ? -20 : -34]);
  const headScale = useTransform(progress, [0, 0.85], [1, isLow ? 0.95 : 0.92]);
  const headOpacity = useTransform(progress, [0, 0.82], [1, 0.2]);

  const ctaY = useTransform(progress, [0, 1], [0, isLow ? 10 : 18]);
  const ctaOpacity = useTransform(progress, [0, 0.74], [1, 0.14]);

  return (
    <div className="relative w-full max-w-3xl">
      <m.div
        style={{ y: headY, scale: headScale, opacity: headOpacity }}
        className="relative z-10 origin-bottom-left"
      >
        {headline}
      </m.div>

      <m.div
        style={{ y: ctaY, opacity: ctaOpacity }}
        className="relative z-10 origin-left"
      >
        {cta}
      </m.div>
    </div>
  );
}

/**
 * Scroll-reactive Hero stage: recedes smoothly into Z-depth with split plane
 * parallax between the headline block and the CTA button as the user scrolls down.
 */
export function HeroScrollStage({
  id,
  sectionRef: externalRef,
  style,
  className,
  perfTier,
  headline,
  cta,
}: {
  id: string;
  sectionRef?: RefObject<HTMLElement | null>;
  style?: React.CSSProperties;
  className: string;
  perfTier: PerformanceTier;
  headline: ReactNode;
  cta: ReactNode;
}) {
  const internalRef = useRef<HTMLElement>(null);
  const targetRef = externalRef ?? internalRef;
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start start', 'end start'],
  });

  return (
    <section ref={targetRef} id={id} style={style} className={className}>
      <AdaptiveProgress raw={scrollYProgress} perfTier={perfTier}>
        {(progress) => (
          <HeroScrollPlanes
            progress={progress}
            perfTier={perfTier}
            headline={headline}
            cta={cta}
          />
        )}
      </AdaptiveProgress>
    </section>
  );
}

function SpatialChapterCard({
  progress,
  direction,
  isFinale,
  isLow,
  cardClassName,
  children,
}: {
  progress: MotionValue<number>;
  direction: 'from-left' | 'from-right' | 'from-center';
  isFinale: boolean;
  isLow: boolean;
  cardClassName: string;
  children: ReactNode;
}) {
  const xDist = isLow ? 16 : 26;
  const xSign = direction === 'from-right' ? 1 : direction === 'from-left' ? -1 : 0;
  const rotAmt = isLow || direction === 'from-center' ? 0 : 0.75 * xSign;

  const x = useTransform(
    progress,
    isFinale ? [0, 0.85] : [0, 0.34, 0.68, 1],
    isFinale ? [0, 0] : [xDist * xSign, 0, 0, -10 * xSign]
  );

  const y = useTransform(
    progress,
    isFinale ? [0, 0.85] : [0, 0.34, 0.68, 1],
    isFinale ? [isLow ? 18 : 30, 0] : [isLow ? 20 : 34, 0, 0, isLow ? -10 : -18]
  );

  const scale = useTransform(
    progress,
    isFinale ? [0, 0.85] : [0, 0.34, 0.68, 1],
    isFinale ? [0.95, 1] : [0.94, 1, 1, 0.97]
  );

  const rotate = useTransform(
    progress,
    isFinale ? [0, 0.85] : [0, 0.34, 0.68, 1],
    isFinale ? [0, 0] : [rotAmt, 0, 0, -rotAmt * 0.4]
  );

  return (
    <ChapterContext.Provider value={{ progress, isFinale, isLow }}>
      <m.article
        style={isLow ? { x, y, scale } : { x, y, scale, rotate }}
        className={cardClassName}
      >
        {children}
      </m.article>
    </ChapterContext.Provider>
  );
}

/**
 * Spatial Chapter Card: continuous scroll-linked entry, equilibrium, and exit
 * with directional physical inertia (zero spring overhead on low-tier phones).
 */
export function SpatialChapter({
  id,
  direction = 'from-left',
  mode = 'flow',
  perfTier,
  sectionClassName = '',
  cardClassName = '',
  children,
}: {
  id?: string;
  direction?: 'from-left' | 'from-right' | 'from-center';
  mode?: 'flow' | 'finale';
  perfTier: PerformanceTier;
  sectionClassName?: string;
  cardClassName?: string;
  children: ReactNode;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const divRef = useRef<HTMLDivElement>(null);
  const isLow = perfTier === 'low';
  const isFinale = mode === 'finale';

  const { scrollYProgress } = useScroll({
    target: id ? sectionRef : divRef,
    offset: isFinale ? ['start end', 'center center'] : ['start end', 'end start'],
  });

  const body = (
    <AdaptiveProgress raw={scrollYProgress} perfTier={perfTier}>
      {(progress) => (
        <SpatialChapterCard
          progress={progress}
          direction={direction}
          isFinale={isFinale}
          isLow={isLow}
          cardClassName={cardClassName}
        >
          {children}
        </SpatialChapterCard>
      )}
    </AdaptiveProgress>
  );

  if (id) {
    return (
      <section ref={sectionRef} id={id} className={sectionClassName}>
        {body}
      </section>
    );
  }

  return (
    <div ref={divRef} className={sectionClassName}>
      {body}
    </div>
  );
}

function ChapterTextLayerInner({
  ctx,
  depth,
  className,
  children,
}: {
  ctx: ChapterScrollCtx;
  depth: 1 | 2 | 3;
  className: string;
  children: ReactNode;
}) {
  const enterY = depth === 1 ? 8 : depth === 2 ? 14 : 20;
  const exitY = depth === 1 ? -5 : depth === 2 ? -9 : -4;

  const y = useTransform(
    ctx.progress,
    ctx.isFinale ? [0, 0.85] : [0, 0.38, 0.72, 1],
    ctx.isFinale ? [enterY, 0] : [enterY, 0, 0, exitY]
  );

  return (
    <m.div style={{ y }} className={className}>
      {children}
    </m.div>
  );
}

/**
 * Inner parallax text layer inside SpatialChapter.
 * On weak/battery-saver phones, bypasses redundant inner sub-transforms so only
 * the card + headline divider transform per frame (cuts JS scroll work ~80%).
 */
export function ChapterTextLayer({
  depth = 1,
  className = '',
  children,
}: {
  depth?: 1 | 2 | 3;
  className?: string;
  children: ReactNode;
}) {
  const ctx = useContext(ChapterContext);
  if (!ctx || (ctx.isLow && depth !== 2)) {
    return <div className={className}>{children}</div>;
  }
  return (
    <ChapterTextLayerInner ctx={ctx} depth={depth} className={className}>
      {children}
    </ChapterTextLayerInner>
  );
}

function ChapterDividerInner({
  ctx,
  className,
}: {
  ctx: ChapterScrollCtx;
  className: string;
}) {
  const scaleX = useTransform(
    ctx.progress,
    ctx.isFinale ? [0.1, 0.85] : [0.08, 0.36, 0.74, 1],
    ctx.isFinale ? [0.15, 1] : [0.12, 1, 1, 0.35]
  );

  return (
    <m.div style={{ scaleX }} className={`ds-divider origin-left ${className}`} />
  );
}

/**
 * Hairline divider that draws itself horizontally as its chapter glides into focus.
 */
export function ChapterDivider({ className = '' }: { className?: string }) {
  const ctx = useContext(ChapterContext);
  if (!ctx) {
    return <div className={`ds-divider ${className}`} />;
  }
  return <ChapterDividerInner ctx={ctx} className={className} />;
}

/**
 * Dual-column differential parallax grid for Parts & Accessories tiles.
 */
export function SpatialBentoGrid({
  perfTier,
  className = '',
  children,
}: {
  perfTier: PerformanceTier;
  className?: string;
  children: (progress: MotionValue<number>) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  return (
    <div ref={ref} className={className}>
      <AdaptiveProgress raw={scrollYProgress} perfTier={perfTier}>
        {(progress) => children(progress)}
      </AdaptiveProgress>
    </div>
  );
}

function SpatialBentoTileAnimated({
  index,
  progress,
  href,
  className,
  children,
}: {
  index: number;
  progress: MotionValue<number>;
  href: string;
  className: string;
  children: ReactNode;
}) {
  const isRightCol = index % 2 === 1;
  const row = Math.floor(index / 2);

  const enterY = (isRightCol ? 30 : 16) + row * 7;
  const exitY = isRightCol ? -14 : -8;
  const enterX = isRightCol ? 11 : -11;

  const y = useTransform(progress, [0, 0.36 + row * 0.04, 0.74, 1], [enterY, 0, 0, exitY]);
  const x = useTransform(progress, [0, 0.34 + row * 0.04, 1], [enterX, 0, 0]);
  const scale = useTransform(progress, [0, 0.32 + row * 0.04, 0.82, 1], [0.95, 1, 1, 0.97]);

  return (
    <m.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      style={{ x, y, scale }}
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className={className}
    >
      {children}
    </m.a>
  );
}

function SpatialBentoTileLight({
  index,
  progress,
  href,
  className,
  children,
}: {
  index: number;
  progress: MotionValue<number>;
  href: string;
  className: string;
  children: ReactNode;
}) {
  // Single lightweight Y transform per tile (zero x/scale/hover spring overhead on weak phones)
  const isRightCol = index % 2 === 1;
  const y = useTransform(
    progress,
    [0, 0.4, 0.75, 1],
    isRightCol ? [22, 0, 0, -10] : [12, 0, 0, -6]
  );

  return (
    <m.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      style={{ y }}
      className={`active:scale-[0.97] transition-transform duration-150 ${className}`}
    >
      {children}
    </m.a>
  );
}

export function SpatialBentoTile({
  index,
  progress,
  perfTier,
  href,
  className,
  children,
}: {
  index: number;
  progress: MotionValue<number>;
  perfTier: PerformanceTier;
  href: string;
  className: string;
  children: ReactNode;
}) {
  if (perfTier === 'low') {
    return (
      <SpatialBentoTileLight
        index={index}
        progress={progress}
        href={href}
        className={className}
      >
        {children}
      </SpatialBentoTileLight>
    );
  }
  return (
    <SpatialBentoTileAnimated
      index={index}
      progress={progress}
      href={href}
      className={className}
    >
      {children}
    </SpatialBentoTileAnimated>
  );
}

function SpatialScrollStripInner({
  progress,
  perfTier,
  children,
}: {
  progress: MotionValue<number>;
  perfTier: PerformanceTier;
  children: ReactNode;
}) {
  const x = useTransform(progress, [0, 1], perfTier === 'low' ? [10, -10] : [24, -24]);
  return <m.div style={{ x }} className="w-full">{children}</m.div>;
}

/**
 * Scroll-reactive horizontal momentum wrapper for the social proof strip.
 */
export function SpatialScrollStrip({
  perfTier,
  className,
  children,
}: {
  perfTier: PerformanceTier;
  className: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  return (
    <div ref={ref} className={className}>
      <AdaptiveProgress raw={scrollYProgress} perfTier={perfTier}>
        {(progress) => (
          <SpatialScrollStripInner progress={progress} perfTier={perfTier}>
            {children}
          </SpatialScrollStripInner>
        )}
      </AdaptiveProgress>
    </div>
  );
}

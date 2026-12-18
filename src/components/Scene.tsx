import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { m, useScroll, useTransform } from 'motion/react';
import { PageContent } from './PageContent';
import { getOptimizedVideoConfig, type PerformanceTier } from '../lib/devicePerf';

interface SceneProps {
  perfTier: PerformanceTier;
  onMediaReady?: () => void;
}

/**
 * Scroll-linked camera push & atmospheric depth veil.
 * Mounted ONLY on medium/high devices so low-end / Battery Saver phones
 * avoid full-screen video transform & composite overhead.
 */
function CinematicVideoStage({
  videoEl,
}: {
  videoEl: React.ReactNode;
}) {
  const { scrollYProgress } = useScroll();
  const videoScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);
  const depthDimOpacity = useTransform(scrollYProgress, [0, 0.25, 0.85], [0, 0.2, 0.34]);

  return (
    <div className="fixed inset-0 w-full h-full z-0 bg-[#050608] overflow-hidden contain-strict">
      <m.div style={{ scale: videoScale }} className="w-full h-full will-change-transform">
        {videoEl}
      </m.div>
      <div className="absolute inset-0 w-full h-full bg-gradient-to-b from-black/45 via-transparent to-black/75 pointer-events-none z-10" />
      <m.div
        style={{ opacity: depthDimOpacity }}
        className="absolute inset-0 w-full h-full bg-[#050608] pointer-events-none z-10"
      />
    </div>
  );
}

export const Scene = memo(function Scene({ perfTier, onMediaReady }: SceneProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const syncNodesRef = useRef<HTMLElement[] | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [videoDuration, setVideoDuration] = useState<number>(5.224);
  const readyNotifiedRef = useRef(false);
  const lastTimeRef = useRef<number>(0);

  const videoConfig = useMemo(() => getOptimizedVideoConfig(perfTier), [perfTier]);

  const notifyReady = () => {
    setVideoReady(true);
    if (!readyNotifiedRef.current) {
      readyNotifiedRef.current = true;
      onMediaReady?.();
    }
  };

  // Frame-lock CSS animations directly to video.currentTime using cached node refs
  const lockAnimationsToVideo = useCallback((timeSeconds: number) => {
    const container = contentRef.current;
    if (!container) return;
    try {
      if (!syncNodesRef.current) {
        syncNodesRef.current = Array.from(
          container.querySelectorAll<HTMLElement>('[data-video-sync]')
        );
      }
      const timeMs = Math.max(0, timeSeconds * 1000);
      for (const node of syncNodesRef.current) {
        if (typeof node.getAnimations === 'function') {
          const anims = node.getAnimations();
          for (let i = 0; i < anims.length; i++) {
            anims[i].currentTime = timeMs;
          }
        }
      }
    } catch {
      // Fallback: CSS animations continue smoothly at exact --video-loop-dur
    }
  }, []);

  const handleVideoSync = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.duration && Number.isFinite(video.duration) && video.duration >= 2 && video.duration <= 30) {
      setVideoDuration(video.duration);
    }
    lockAnimationsToVideo(video.currentTime || 0);
  };

  // Re-lock once per ~5.22s loop wrap only when near the top Hero viewport
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    const t = video.currentTime;
    if (t < lastTimeRef.current - 1 && window.scrollY < window.innerHeight) {
      lockAnimationsToVideo(t);
    }
    lastTimeRef.current = t;
  };

  // Pause background video when tab/app is hidden; resume cleanly on first touch if Battery Saver blocked autoplay
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const tryPlay = () => {
      if (video.paused && !document.hidden) {
        video.play().catch(() => {
          // Ignore autoplay restriction errors on low-power mode
        });
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        video.pause();
      } else {
        tryPlay();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('touchstart', tryPlay, { passive: true, once: true });
    window.addEventListener('pointerdown', tryPlay, { passive: true, once: true });
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('touchstart', tryPlay);
      window.removeEventListener('pointerdown', tryPlay);
    };
  }, []);

  const videoEl = (
    <video
      ref={videoRef}
      src={videoConfig.src}
      poster={videoConfig.poster}
      onLoadedMetadata={handleVideoSync}
      onPlay={handleVideoSync}
      onTimeUpdate={handleTimeUpdate}
      onLoadedData={notifyReady}
      onCanPlay={notifyReady}
      onError={notifyReady}
      className={`w-full h-full object-cover transform-gpu transition-opacity duration-500 ease-out ${
        videoReady ? 'opacity-95' : 'opacity-75'
      }`}
      autoPlay
      loop
      muted
      playsInline
      preload="auto"
      disablePictureInPicture
      disableRemotePlayback
    />
  );

  return (
    <>
      {perfTier === 'low' ? (
        /* Ultra-light static GPU stage on weak / Battery Saver phones (zero scroll video transforms) */
        <div className="fixed inset-0 w-full h-full z-0 bg-[#050608] overflow-hidden contain-strict">
          {videoEl}
          <div className="absolute inset-0 w-full h-full bg-gradient-to-b from-black/45 via-black/15 to-black/80 pointer-events-none z-10" />
        </div>
      ) : (
        <CinematicVideoStage videoEl={videoEl} />
      )}

      {/* Scrollable Content */}
      <div ref={contentRef} className="relative z-10 w-full">
        <PageContent perfTier={perfTier} videoDuration={videoDuration} />
      </div>
    </>
  );
});

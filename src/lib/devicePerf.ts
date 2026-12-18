export type PerformanceTier = 'low' | 'medium' | 'high';

interface NetworkInformation {
  saveData?: boolean;
  effectiveType?: string;
}

interface NavigatorWithDeviceInfo extends Navigator {
  deviceMemory?: number;
  connection?: NetworkInformation;
}

/**
 * Classifies client device capability once on startup to adapt
 * video resolution, blur cost, and GPU workload for weak mobile devices
 * and Battery Saver / Low Power Mode while keeping the exact visual identity
 * and physical animations intact.
 */
export function getDevicePerformanceTier(): PerformanceTier {
  if (typeof window === 'undefined') return 'medium';

  const nav = navigator as NavigatorWithDeviceInfo;
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  const connection = nav.connection;
  const saveData = Boolean(connection?.saveData);
  const slowNet =
    connection?.effectiveType === 'slow-2g' ||
    connection?.effectiveType === '2g' ||
    connection?.effectiveType === '3g';
  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSmallMobile = window.innerWidth <= 768;

  // Treat Battery Saver / Save-Data / low-RAM / <=4-core phones as ultra-light tier
  if (saveData || slowNet || prefersReduced || memory <= 3 || cores <= 4) {
    return 'low';
  }

  if (isSmallMobile || memory <= 4) {
    return 'medium';
  }

  return 'high';
}

export const CLOUDINARY_LOGO_URL =
  'https://res.cloudinary.com/dwlfwnbt0/image/upload/f_auto,q_auto:eco,w_180/v1775056712/logo_protec_jef7hg.png';

export function getOptimizedVideoConfig(tier: PerformanceTier) {
  const base = 'https://res.cloudinary.com/dwlfwnbt0/video/upload';
  const asset = 'v1775037248/0401_jdqklp';

  if (tier === 'low') {
    // 360p @ 20fps cuts decode RAM & GPU upload by ~65% on weak/battery-saver phones
    return {
      src: `${base}/f_auto,q_auto:low,w_360,fps_20,vc_auto/${asset}.mp4`,
      poster: `${base}/so_0,f_auto,q_auto:low,w_360/${asset}.jpg`,
    };
  }

  if (tier === 'medium') {
    return {
      src: `${base}/f_auto,q_auto:eco,w_540,fps_24,vc_auto/${asset}.mp4`,
      poster: `${base}/so_0,f_auto,q_auto:eco,w_540/${asset}.jpg`,
    };
  }

  return {
    src: `${base}/f_auto,q_auto:good,w_1080,fps_24,vc_auto/${asset}.mp4`,
    poster: `${base}/so_0,f_auto,q_auto:good,w_1080/${asset}.jpg`,
  };
}

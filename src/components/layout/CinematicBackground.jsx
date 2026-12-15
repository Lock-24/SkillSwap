import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

const BACKGROUND_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260809_012548_ef22562c-c0ae-4816-ad9d-f8922af4e6a7.mp4';

const DASHBOARD_ROUTES = [
  '/dashboard',
  '/marketplace',
  '/sessions',
  '/wallet',
  '/mentor-desk',
];

/**
 * Persistent full-viewport cinematic background mounted once at the application root.
 * - Applies consistent atmospheric blur across all dashboard routes (Overview, Marketplace,
 *   My Sessions, Wallet, Mentor Desk) on the background layer only.
 * - Handles mobile autoplay restrictions, Save-Data mode, tab visibility, stall timeouts,
 *   and prefers-reduced-motion gracefully without blocking page rendering.
 */
export function CinematicBackground() {
  const videoRef = useRef(null);
  const stallTimerRef = useRef(null);
  const location = useLocation();
  const { theme } = useTheme();

  const [videoReady, setVideoReady] = useState(false);
  const [videoDisabled, setVideoDisabled] = useState(() => {
    if (typeof navigator !== 'undefined' && navigator.connection?.saveData) {
      return true;
    }
    return false;
  });
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const isDashboardView = DASHBOARD_ROUTES.some((route) =>
    location.pathname.startsWith(route)
  );
  const isLight = theme === 'light';
  const shouldRenderVideo = !reducedMotion && !videoDisabled;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e) => setReducedMotion(e.matches);

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldRenderVideo) return undefined;

    let cancelled = false;

    const attemptPlay = () => {
      if (cancelled || document.hidden) return;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err) => {
          // If the browser blocks autoplay (e.g. mobile Low Power Mode),
          // fall back cleanly instead of leaving a frozen frame or retrying in a loop.
          if (!cancelled && err?.name === 'NotAllowedError') {
            setVideoDisabled(true);
          }
        });
      }
    };

    // Defer playback slightly so initial UI paint is never blocked
    const frameId = requestAnimationFrame(attemptPlay);

    const handleVisibilityChange = () => {
      if (document.hidden) {
        video.pause();
        if (stallTimerRef.current) {
          clearTimeout(stallTimerRef.current);
          stallTimerRef.current = null;
        }
      } else {
        attemptPlay();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (stallTimerRef.current) {
        clearTimeout(stallTimerRef.current);
        stallTimerRef.current = null;
      }
    };
  }, [shouldRenderVideo]);

  function clearStallTimer() {
    if (stallTimerRef.current) {
      clearTimeout(stallTimerRef.current);
      stallTimerRef.current = null;
    }
  }

  function handleStallOrWaiting() {
    if (document.hidden || stallTimerRef.current) return;
    stallTimerRef.current = setTimeout(() => {
      setVideoDisabled(true);
    }, 6000);
  }

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-300"
      style={{ backgroundColor: 'var(--bg-primary)' }}
      aria-hidden="true"
    >
      {/* Static atmospheric gradient fallback visible immediately while video loads or if disabled */}
      <div
        className="absolute inset-0"
        style={{
          background: isLight
            ? 'radial-gradient(circle at 50% 20%, rgba(124,58,237,0.06) 0%, #f8f9fc 70%)'
            : 'radial-gradient(circle at 50% 20%, rgba(139,92,246,0.08) 0%, #080808 70%)',
        }}
      />

      {shouldRenderVideo && (
        <video
          ref={videoRef}
          src={BACKGROUND_VIDEO_URL}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onCanPlay={() => {
            clearStallTimer();
            setVideoReady(true);
          }}
          onPlaying={() => {
            clearStallTimer();
            setVideoReady(true);
          }}
          onWaiting={handleStallOrWaiting}
          onStalled={handleStallOrWaiting}
          onError={() => {
            clearStallTimer();
            setVideoDisabled(true);
          }}
          style={{ willChange: 'transform, filter, opacity' }}
          className={`h-full w-full object-cover transition-[filter,transform,opacity] duration-500 ease-out ${
            !videoReady
              ? 'opacity-0'
              : isLight
              ? 'opacity-15 grayscale'
              : 'opacity-60'
          } ${isDashboardView ? 'scale-105 blur-[14px]' : 'scale-100 blur-0'}`}
        />
      )}

      {/* Theme-aware & route-aware atmospheric overlay */}
      <div
        className="absolute inset-0 transition-all duration-500"
        style={{
          background: isDashboardView
            ? 'var(--overlay-marketplace)'
            : 'var(--overlay-gradient)',
        }}
      />
    </div>
  );
}

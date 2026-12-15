import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

const BACKGROUND_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260809_012548_ef22562c-c0ae-4816-ad9d-f8922af4e6a7.mp4';

/**
 * Persistent full-viewport cinematic background mounted once at the application root.
 * Applies a smooth atmospheric blur on the video layer only when on /marketplace routes,
 * while keeping all foreground UI elements sharp.
 */
export function CinematicBackground() {
  const videoRef = useRef(null);
  const location = useLocation();
  const { theme } = useTheme();
  const [videoError, setVideoError] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const isMarketplace = location.pathname.startsWith('/marketplace');
  const isLight = theme === 'light';

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e) => setReducedMotion(e.matches);

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || reducedMotion || videoError) return undefined;

    function handleVisibilityChange() {
      if (document.hidden) {
        video.pause();
      } else {
        video.play().catch(() => {});
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [reducedMotion, videoError]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-300"
      style={{ backgroundColor: 'var(--bg-primary)' }}
      aria-hidden="true"
    >
      {!reducedMotion && !videoError ? (
        <video
          ref={videoRef}
          src={BACKGROUND_VIDEO_URL}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onError={() => setVideoError(true)}
          className={`h-full w-full object-cover transition-[filter,transform,opacity] duration-500 ease-out ${
            isLight ? 'opacity-15 grayscale' : 'opacity-60'
          } ${isMarketplace ? 'scale-105 blur-[14px]' : 'scale-100 blur-0'}`}
        />
      ) : (
        <div
          className="h-full w-full"
          style={{
            background: isLight
              ? 'radial-gradient(circle at 50% 20%, rgba(124,58,237,0.05) 0%, #f8f9fc 70%)'
              : 'radial-gradient(circle at 50% 20%, rgba(255,255,255,0.06) 0%, #080808 70%)',
          }}
        />
      )}

      {/* Theme-aware & route-aware atmospheric overlay */}
      <div
        className="absolute inset-0 transition-all duration-500"
        style={{
          background: isMarketplace
            ? 'var(--overlay-marketplace)'
            : 'var(--overlay-gradient)',
        }}
      />
    </div>
  );
}

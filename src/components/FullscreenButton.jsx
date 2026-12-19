import { useCallback, useEffect, useState } from 'react';
import { ExitFullscreenIcon, FullscreenIcon } from './Icons';

/**
 * زر ملء الشاشة (Fullscreen API) مع مزامنة الحالة.
 */
export default function FullscreenButton({ className = '' }) {
  const [isSupported, setIsSupported] = useState(
    () => typeof document !== 'undefined' && Boolean(document.fullscreenEnabled),
  );
  const [isFullscreen, setIsFullscreen] = useState(
    () => typeof document !== 'undefined' && Boolean(document.fullscreenElement),
  );

  useEffect(() => {
    const handleChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleChange);
    return () => document.removeEventListener('fullscreenchange', handleChange);
  }, []);

  const handleToggle = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      if (typeof document !== 'undefined' && !document.fullscreenEnabled) {
        setIsSupported(false);
      }
    }
  }, []);

  if (!isSupported) return null;

  const label = isFullscreen ? 'إنهاء ملء الشاشة' : 'ملء الشاشة';
  const Icon = isFullscreen ? ExitFullscreenIcon : FullscreenIcon;

  return (
    <button
      type="button"
      className={`control-button fullscreen-button ${className}`.trim()}
      onClick={handleToggle}
      aria-label={label}
      title={label}
      aria-pressed={isFullscreen}
    >
      <Icon />
      <span className="control-button__label">{label}</span>
    </button>
  );
}

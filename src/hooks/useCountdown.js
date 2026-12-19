import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * عدّاد تنازلي دقيق يعتمد على performance.now().
 * يدعم: تشغيل/إيقاف مؤقت/استئناف/إنهاء فوري/إعادة تشغيل.
 * resetKey يعيد الضبط إلى البداية (تشغيل تلقائي).
 */
export function useCountdown({ duration = 30, resetKey, autoStart = true }) {
  const totalMs = Math.max(0, duration * 1000);

  const [state, setState] = useState(() => ({
    key: resetKey,
    remaining: duration,
    status: autoStart ? 'running' : 'paused', // running | paused | finished
  }));

  const intervalRef = useRef(null);
  const endAtRef = useRef(0);
  const remainingMsRef = useRef(totalMs);
  const statusRef = useRef(state.status);
  const keyRef = useRef(resetKey);

  const clearTick = useCallback(() => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const finish = useCallback(() => {
    if (keyRef.current !== resetKey) return;
    clearTick();
    remainingMsRef.current = 0;
    statusRef.current = 'finished';
    setState({ key: resetKey, remaining: 0, status: 'finished' });
  }, [clearTick, resetKey]);

  const startTick = useCallback(() => {
    clearTick();
    endAtRef.current = performance.now() + remainingMsRef.current;
    intervalRef.current = window.setInterval(() => {
      const remMs = endAtRef.current - performance.now();
      if (remMs <= 0) {
        clearTick();
        remainingMsRef.current = 0;
        statusRef.current = 'finished';
        setState((prev) =>
          prev.key === keyRef.current && prev.status === 'finished' && prev.remaining === 0
            ? prev
            : { key: keyRef.current, remaining: 0, status: 'finished' },
        );
        return;
      }
      const remaining = Math.ceil(remMs / 1000);
      remainingMsRef.current = remMs;
      setState((prev) => {
        if (prev.key === keyRef.current && prev.status === 'running' && prev.remaining === remaining) {
          return prev;
        }
        return { key: keyRef.current, remaining, status: 'running' };
      });
    }, 100);
  }, [clearTick]);

  // Reset on key/duration change.
  useEffect(() => {
    keyRef.current = resetKey;
    clearTick();
    remainingMsRef.current = totalMs;
    if (totalMs === 0) {
      statusRef.current = 'finished';
      setState({ key: resetKey, remaining: 0, status: 'finished' });
      return undefined;
    }
    statusRef.current = 'running';
    setState({ key: resetKey, remaining: duration, status: 'running' });
    endAtRef.current = performance.now() + totalMs;
    intervalRef.current = window.setInterval(() => {
      const remMs = endAtRef.current - performance.now();
      if (remMs <= 0) {
        clearTick();
        remainingMsRef.current = 0;
        statusRef.current = 'finished';
        setState((prev) =>
          prev.key === keyRef.current && prev.status === 'finished' && prev.remaining === 0
            ? prev
            : { key: keyRef.current, remaining: 0, status: 'finished' },
        );
        return;
      }
      const remaining = Math.ceil(remMs / 1000);
      remainingMsRef.current = remMs;
      setState((prev) => {
        if (prev.key === keyRef.current && prev.status === 'running' && prev.remaining === remaining) {
          return prev;
        }
        return { key: keyRef.current, remaining, status: 'running' };
      });
    }, 100);

    return () => {
      clearTick();
    };
  }, [duration, resetKey, totalMs, clearTick]);

  const pause = useCallback(() => {
    if (keyRef.current !== resetKey) return;
    if (statusRef.current !== 'running') return;
    const remMs = Math.max(0, endAtRef.current - performance.now());
    remainingMsRef.current = remMs;
    clearTick();
    statusRef.current = 'paused';
    const remaining = Math.ceil(remMs / 1000);
    setState({ key: resetKey, remaining, status: 'paused' });
  }, [clearTick, resetKey]);

  const resume = useCallback(() => {
    if (keyRef.current !== resetKey) return;
    if (statusRef.current !== 'paused') return;
    if (remainingMsRef.current <= 0) {
      finish();
      return;
    }
    statusRef.current = 'running';
    setState((prev) => ({ key: resetKey, remaining: prev.remaining, status: 'running' }));
    startTick();
  }, [finish, resetKey, startTick]);

  const isCurrent = state.key === resetKey;
  const remaining = isCurrent ? state.remaining : duration;
  const status = isCurrent ? state.status : 'running';
  const isFinished = status === 'finished';
  const isPaused = status === 'paused';

  return {
    remaining,
    status,
    isFinished,
    isPaused,
    isFinalStretch: !isFinished && !isPaused && remaining <= 5,
    progress: duration > 0 ? Math.min(1, Math.max(0, remaining / duration)) : 0,
    pause,
    resume,
    finish,
  };
}

export default useCountdown;

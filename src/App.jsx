import { Component, useCallback, useEffect, useRef, useState } from 'react';
import ChallengePage from './components/ChallengePage';
import HomePage from './components/HomePage';
import ParticleField from './components/ParticleField';
import { useQuestionCycle } from './hooks/useQuestionCycle';
import { playCue, unlockAudio } from './utils/sound';

/** مدة خروج الشاشة الحالية قبل تركيب الشاشة التالية (تتزامن مع pageOut في CSS). */
const PAGE_TRANSITION_MS = 240;

/**
 * حاجز أخطاء بسيط: إن حدث خطأ غير متوقع في الواجهة تظهر رسالة عربية واضحة
 * بدلاً من شاشة بيضاء، مع زر فعلي لإعادة المحاولة.
 */
class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fatal-error" lang="ar" dir="rtl">
          <div className="fatal-error__card">
            <span className="fatal-error__mark" aria-hidden="true">
              !
            </span>
            <h1>تعذّر عرض الواجهة</h1>
            <p>
              حدث خطأ غير متوقع أثناء تحميل التحدي. حاول إعادة المحاولة، وإن استمرت
              المشكلة فأعد فتح الصفحة.
            </p>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => window.location.reload()}
            >
              إعادة المحاولة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function AppContent() {
  const {
    currentQuestion,
    questionRunId,
    cycleProgress,
    startChallenge,
    nextQuestion,
    replayQuestion,
    leaveChallenge,
  } = useQuestionCycle();

  const [view, setView] = useState('home');
  const [leaving, setLeaving] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

  const viewRef = useRef('home');
  const leavingRef = useRef(false);
  const transitionTimerRef = useRef(null);
  const soundRef = useRef(false);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = query.matches;
    const handleChange = (event) => {
      reducedMotionRef.current = event.matches;
    };
    if (typeof query.addEventListener === 'function') {
      query.addEventListener('change', handleChange);
      return () => query.removeEventListener('change', handleChange);
    }
    return undefined;
  }, []);

  useEffect(
    () => () => {
      window.clearTimeout(transitionTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  const commitView = useCallback((nextView) => {
    viewRef.current = nextView;
    leavingRef.current = false;
    setLeaving(false);
    setView(nextView);
  }, []);

  /**
   * انتقال سلس بين الشاشتين مع احترام تقليل الحركة.
   */
  const runTransition = useCallback((afterLeave) => {
    if (leavingRef.current) return;
    if (reducedMotionRef.current) {
      afterLeave();
      return;
    }
    leavingRef.current = true;
    setLeaving(true);
    window.clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = window.setTimeout(() => {
      transitionTimerRef.current = null;
      leavingRef.current = false;
      setLeaving(false);
      afterLeave();
    }, PAGE_TRANSITION_MS);
  }, []);

  const handleStart = useCallback(() => {
    if (viewRef.current !== 'home' || leavingRef.current) return;
    if (soundRef.current) {
      unlockAudio();
      playCue('start');
    }
    runTransition(() => {
      const firstQuestion = startChallenge();
      if (firstQuestion) commitView('challenge');
    });
  }, [commitView, runTransition, startChallenge]);

  const handleNext = useCallback(() => {
    if (viewRef.current !== 'challenge' || leavingRef.current) return;
    if (soundRef.current) playCue('next');
    nextQuestion();
  }, [nextQuestion]);

  const handleReplay = useCallback(() => {
    if (viewRef.current !== 'challenge' || leavingRef.current) return;
    if (soundRef.current) playCue('next');
    replayQuestion();
  }, [replayQuestion]);

  const handleHome = useCallback(() => {
    if (viewRef.current !== 'challenge' || leavingRef.current) return;
    runTransition(() => {
      leaveChallenge();
      commitView('home');
    });
  }, [commitView, leaveChallenge, runTransition]);

  const handleToggleSound = useCallback(() => {
    const next = !soundRef.current;
    soundRef.current = next;
    setSoundOn(next);
    if (next) {
      unlockAudio();
      playCue('toggle');
    }
  }, []);

  return (
    <div className="app" data-view={view}>
      <ParticleField mode={view} />
      {view === 'challenge' && currentQuestion ? (
        <ChallengePage
          question={currentQuestion}
          questionRunId={questionRunId}
          cycleProgress={cycleProgress}
          onNext={handleNext}
          onReplay={handleReplay}
          onHome={handleHome}
          soundOn={soundOn}
          onToggleSound={handleToggleSound}
          leaving={leaving}
        />
      ) : (
        <HomePage
          onStart={handleStart}
          soundOn={soundOn}
          onToggleSound={handleToggleSound}
          leaving={leaving}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AppContent />
    </AppErrorBoundary>
  );
}

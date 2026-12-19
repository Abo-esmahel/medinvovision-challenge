import { useCallback, useEffect, useRef, useState } from 'react';
import { useCountdown } from '../hooks/useCountdown';
import { playCue } from '../utils/sound';
import AnswerCards from './AnswerCards';
import Header from './Header';
import QuestionCard from './QuestionCard';
import ThinkingZone from './ThinkingZone';
import Timer from './Timer';
import {
  ArrowLeftIcon,
  HomeIcon,
  PauseIcon,
  PlayIcon,
  RevealIcon,
  ReplayIcon,
  PresentIcon,
} from './Icons';

export const QUESTION_DURATION_SECONDS = 30;

/**
 * شاشة التحدي: السؤال هو البطل البصري.
 * حالات واضحة: running / paused / finished / revealed(manual).
 */
export default function ChallengePage({
  question,
  questionRunId,
  cycleProgress,
  onNext,
  onReplay,
  onHome,
  soundOn = false,
  onToggleSound,
  leaving = false,
}) {
  const { remaining, progress, isFinished, isPaused, isFinalStretch, pause, resume } = useCountdown({
    duration: QUESTION_DURATION_SECONDS,
    resetKey: questionRunId,
  });

  const [revealedManually, setRevealedManually] = useState(false);
  const [presenterMode, setPresenterMode] = useState(false);
  const [notice, setNotice] = useState('');
  const noticeTimerRef = useRef(null);

  // Reset per-question transient state.
  useEffect(() => {
    setRevealedManually(false);
    setNotice('');
  }, [questionRunId]);

  useEffect(() => () => window.clearTimeout(noticeTimerRef.current), []);

  const showAnswers = isFinished || revealedManually;
  const canPauseResume = !showAnswers;
  const canReveal = !showAnswers;

  // Audio cues (natural finish/ticks only) — no replay on reveal.
  const cueKeysRef = useRef({ tick: null, finish: null });
  useEffect(() => {
    cueKeysRef.current = { tick: null, finish: null };
  }, [questionRunId]);

  useEffect(() => {
    if (!soundOn) return;
    if (isFinished) {
      const key = `${questionRunId}-finish`;
      if (cueKeysRef.current.finish !== key) {
        cueKeysRef.current.finish = key;
        playCue('finish');
      }
      return;
    }
    if (isFinalStretch && !isPaused && !revealedManually) {
      const key = `${questionRunId}-${remaining}`;
      if (cueKeysRef.current.tick !== key) {
        cueKeysRef.current.tick = key;
        playCue('tick');
      }
    }
  }, [soundOn, isFinished, isFinalStretch, isPaused, revealedManually, remaining, questionRunId]);

  const flashNotice = useCallback((msg) => {
    setNotice(msg);
    window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setNotice(''), 1400);
  }, []);

  const handleReveal = useCallback(() => {
    if (showAnswers) return;
    pause();
    setRevealedManually(true);
    flashNotice('تم كشف وجهات النظر');
  }, [showAnswers, pause, flashNotice]);

  const handleTogglePause = useCallback(() => {
    if (!canPauseResume) return;
    if (isPaused) {
      resume();
      flashNotice('استئناف المؤقت');
    } else {
      pause();
      flashNotice('تم إيقاف المؤقت');
    }
  }, [canPauseResume, isPaused, pause, resume, flashNotice]);

  const handleReplay = useCallback(() => {
    if (onReplay) onReplay();
  }, [onReplay]);

  const handleTogglePresenter = useCallback(() => {
    setPresenterMode((v) => !v);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.defaultPrevented) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target;
      const tag = target && target.tagName ? target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) return;

      const key = e.key.toLowerCase();

      if (key === 'escape' && presenterMode) {
        setPresenterMode(false);
        return;
      }

      const isInteractiveFocus = tag === 'button' || tag === 'a' || tag === 'summary';
      if ((key === ' ' || key === 'enter') && isInteractiveFocus) return;

      if (key === ' ' || key === 'p') {
        e.preventDefault();
        handleTogglePause();
        return;
      }
      if (key === 'c') {
        e.preventDefault();
        handleReveal();
        return;
      }
      if (key === 'r') {
        e.preventDefault();
        handleReplay();
        return;
      }
      if (key === 'n' || key === 'arrowleft') {
        e.preventDefault();
        if (onNext) onNext();
        return;
      }
      if (key === 'm') {
        e.preventDefault();
        handleTogglePresenter();
        return;
      }
      if (key === 'h') {
        e.preventDefault();
        if (onHome) onHome();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTogglePause, handleReveal, handleReplay, handleTogglePresenter, onNext, onHome, presenterMode]);

  const statusText = showAnswers
    ? (isFinished ? 'انتهى الوقت — حان وقت النقاش' : 'تم كشف وجهات النظر — حان وقت النقاش')
    : isPaused
      ? 'المؤقت متوقف مؤقتاً'
      : isFinalStretch
        ? 'الثواني الأخيرة'
        : 'مساحة للتفكير';

  const statusClass = showAnswers
    ? 'stage-status stage-status--finished'
    : isPaused
      ? 'stage-status stage-status--paused'
      : isFinalStretch
        ? 'stage-status stage-status--final'
        : 'stage-status';

  const phase = showAnswers
    ? isFinished
      ? 'finished'
      : 'revealed'
    : isPaused
      ? 'paused'
      : 'running';

  return (
    <div
      className={`challenge-page page ${leaving ? 'page--leaving' : ''} ${
        showAnswers ? 'challenge-page--revealed' : ''
      } ${presenterMode ? 'challenge-page--presenter' : ''}`.trim()}
      data-phase={phase}
      data-run={questionRunId}
    >
      <Header
        variant="challenge"
        cycleProgress={cycleProgress}
        soundOn={soundOn}
        onToggleSound={onToggleSound}
        presenterMode={presenterMode}
        onTogglePresenter={handleTogglePresenter}
      />

      <main className="challenge-main">
        <section className="challenge-stage" aria-labelledby="challenge-question-heading">
          <div className="stage-top">
            <div className="question-area" key={questionRunId}>
              <p className="stage-kicker">سؤال للنقاش</p>
              <QuestionCard question={question} />
            </div>

            <aside className="timer-area" aria-label="مؤقت السؤال">
              <Timer
                remaining={remaining}
                progress={progress}
                isFinalStretch={isFinalStretch && !isPaused}
                isFinished={showAnswers ? isFinished : false}
                isPaused={isPaused}
                runKey={questionRunId}
              />
              <p className={statusClass} role="status" aria-live="polite">
                <span className="stage-status__dot" aria-hidden="true" />
                <span>{statusText}</span>
              </p>
            </aside>
          </div>

          <div className="stage-body" aria-live="off" key={`body-${questionRunId}`}>
            <div
              className={`stage-body__layer stage-body__layer--thinking ${
                showAnswers ? 'is-hidden' : 'is-visible'
              }`.trim()}
              aria-hidden={showAnswers}
            >
              <ThinkingZone remaining={remaining} isPaused={isPaused} />
            </div>
            <div
              className={`stage-body__layer stage-body__layer--answers ${
                showAnswers ? 'is-visible' : 'is-hidden'
              }`.trim()}
              aria-hidden={!showAnswers}
            >
              <AnswerCards question={question} runKey={questionRunId} />
            </div>
          </div>

          <footer className="stage-actions">
            <div className="stage-actions__primary">
              <button
                type="button"
                className="btn btn--primary btn--next"
                data-phase={showAnswers ? 'revealed' : 'thinking'}
                onClick={onNext}
              >
                <span>السؤال التالي</span>
                <ArrowLeftIcon aria-hidden="true" />
              </button>

              {!presenterMode ? (
                <button type="button" className="btn btn--ghost btn--home" onClick={onHome}>
                  <HomeIcon aria-hidden="true" />
                  <span>الرئيسية</span>
                </button>
              ) : null}
            </div>

            <div className="stage-actions__secondary" aria-label="أدوات العرض">
              <button
                type="button"
                className="btn btn--ghost btn--tool"
                onClick={handleReveal}
                disabled={!canReveal}
              >
                <RevealIcon aria-hidden="true" />
                <span>اكشف وجهات النظر</span>
              </button>

              <button
                type="button"
                className={`btn btn--ghost btn--tool ${isPaused && canPauseResume ? 'is-active' : ''}`.trim()}
                onClick={handleTogglePause}
                aria-pressed={isPaused && canPauseResume}
                disabled={!canPauseResume}
              >
                {isPaused && canPauseResume ? <PlayIcon aria-hidden="true" /> : <PauseIcon aria-hidden="true" />}
                <span>{isPaused && canPauseResume ? 'استئناف' : 'إيقاف مؤقت'}</span>
              </button>

              <button type="button" className="btn btn--ghost btn--tool" onClick={handleReplay}>
                <ReplayIcon aria-hidden="true" />
                <span>إعادة السؤال</span>
              </button>

              <button
                type="button"
                className={`btn btn--ghost btn--tool btn--presenter ${presenterMode ? 'is-active' : ''}`.trim()}
                onClick={handleTogglePresenter}
                aria-pressed={presenterMode}
                title="وضع العرض (M)"
              >
                <PresentIcon aria-hidden="true" />
                <span className="btn__label">{presenterMode ? 'إنهاء وضع العرض' : 'وضع العرض'}</span>
              </button>
            </div>
          </footer>

          {!presenterMode ? (
            <p className="stage-shortcuts" aria-hidden="true">
              <span><kbd>مسافة</kbd> إيقاف/استئناف</span>
              <span><kbd>C</kbd> كشف</span>
              <span><kbd>R</kbd> إعادة</span>
              <span><kbd>N</kbd> التالي</span>
              <span><kbd>M</kbd> وضع العرض</span>
            </p>
          ) : (
            <p className="stage-shortcuts stage-shortcuts--presenter" aria-hidden="true">
              <span>وضع العرض مفعّل — اضغط <kbd>M</kbd> أو <kbd>Esc</kbd> للخروج</span>
            </p>
          )}

          <div className="stage-notice" aria-live="polite" aria-atomic="true">
            {notice ? <span className="stage-notice__pill">{notice}</span> : null}
          </div>
        </section>
      </main>
    </div>
  );
}

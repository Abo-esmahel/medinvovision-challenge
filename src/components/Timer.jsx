const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * مؤقّت دائري هادئ: رقم كبير + حلقة دقيقة.
 * الثواني الأخيرة تتحول إلى لون الإشارة الدافئ دون وميض.
 */
export default function Timer({
  remaining,
  progress,
  isFinalStretch = false,
  isFinished = false,
  isPaused = false,
  runKey,
}) {
  const clampedProgress = Math.min(1, Math.max(0, progress));
  const dashOffset = CIRCUMFERENCE * (1 - clampedProgress);
  // 0 → 1 عبر الثواني الأخيرة الخمس؛ يغذّي انتقال اللون في الحلقة بشكل تدريجي.
  const urgency =
    isFinalStretch && !isFinished && !isPaused
      ? Math.min(1, Math.max(0, (6 - remaining) / 5))
      : 0;
  const spokenTime =
    remaining === 1 ? 'ثانية واحدة' : remaining === 2 ? 'ثانيتان' : `${remaining} ثانية`;
  const ariaLabel = isFinished ? 'انتهى الوقت' : `الوقت المتبقي ${spokenTime}`;

  const stateClass = isFinished
    ? 'timer--finished timer--complete'
    : isPaused
      ? 'timer--paused'
      : isFinalStretch
        ? 'timer--final'
        : '';

  return (
    <div
      className={`timer ${stateClass}`.trim()}
      role="timer"
      aria-label={ariaLabel}
      style={{ '--urgency': urgency.toFixed(3) }}
      data-remaining={remaining}
      data-state={isFinished ? 'finished' : isPaused ? 'paused' : isFinalStretch ? 'final' : 'running'}
    >
      <div className="timer__dial" key={runKey}>
        <svg className="timer__svg" viewBox="0 0 120 120" aria-hidden="true">
          <circle className="timer__track" cx="60" cy="60" r={RADIUS} />
          <circle
            className="timer__progress"
            cx="60"
            cy="60"
            r={RADIUS}
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
          />
          <circle
            className="timer__progress-warm"
            cx="60"
            cy="60"
            r={RADIUS}
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
          />
        </svg>

        <div className="timer__center" aria-hidden="true">
          <span className="timer__value" key={`${runKey}-tick-${remaining}`}>{remaining}</span>
          <span className="timer__unit">ثانية</span>
        </div>
      </div>
      <p className="timer__caption">الوقت المتبقي</p>
    </div>
  );
}

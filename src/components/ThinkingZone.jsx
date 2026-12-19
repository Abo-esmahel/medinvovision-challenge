/**
 * حالة التفكير: مساحة هادئة بلا تلميحات عن الخيارات.
 */
export default function ThinkingZone({ remaining, isPaused = false }) {
  const spokenTime =
    remaining === 1 ? 'ثانية واحدة' : remaining === 2 ? 'ثانيتان' : `${remaining} ثانية`;

  return (
    <section className={`thinking-zone ${isPaused ? 'is-paused' : ''}`.trim()} aria-label="مساحة التفكير">
      <div className="thinking-zone__inner">
        <p className="thinking-zone__eyebrow">{isPaused ? 'المؤقت متوقف مؤقتاً' : 'قبل أن تظهر وجهات النظر'}</p>
        <p className="thinking-zone__title">
          {isPaused ? 'توقّف النقاش لحظة — ثم استكمل.' : 'خذ لحظة للتفكير بصوتٍ عالٍ.'}
        </p>
        <p className="thinking-zone__text">
          {isPaused
            ? 'يمكنك استئناف المؤقت عند الجاهزية، أو كشف وجهات النظر الآن إذا انتهى النقاش.'
            : 'لا توجد إجابة صحيحة واحدة. شارك منطقك، وافترض، واسأل — ثم قارنه بما سيظهر بعد انتهاء الوقت.'}
        </p>
      </div>
      <div className="thinking-zone__aside" aria-hidden="true">
        <span className="thinking-zone__rule" />
        <span className="thinking-zone__time">متبقٍ {spokenTime}</span>
      </div>
    </section>
  );
}

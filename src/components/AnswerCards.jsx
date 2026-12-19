const LETTERS = ['A', 'B', 'C'];

/**
 * ثلاث وجهات نظر للنقاش — تظهر فقط بعد انتهاء الوقت.
 * تُعرض كمقالات قراءة (ليست أزرار اختيار).
 */
export default function AnswerCards({ question, runKey }) {
  return (
    <section className="answers" aria-labelledby="answers-heading" data-run={runKey}>
      <div className="answers__header">
        <div className="answers__heading">
          <p className="answers__eyebrow">بعد انتهاء الوقت</p>
          <h2 id="answers-heading" className="answers__title">
            ثلاث وجهات نظر للنقاش
          </h2>
        </div>
        <p className="answers__note">
          ليست إجابات صحيحة أو خاطئة — بل مداخل مختلفة للتفكير. أيها أقرب إلى رأيك؟ ولماذا؟
        </p>
      </div>

      <div className="answers__grid">
        {LETTERS.map((letter, index) => (
          <article
            className="answer-card"
            key={letter}
            style={{ '--card-index': index }}
            aria-label={`وجهة نظر ${letter}`}
          >
            <div className="answer-card__head">
              <span className="answer-card__letter" aria-hidden="true">
                {letter}
              </span>
              <span className="answer-card__label">وجهة نظر</span>
            </div>
            <p className="answer-card__text">{question.answers[letter]}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

/**
 * عرض السؤال: التصنيف كسطر علوي صغير، ثم نص السؤال كعنصر بطولي.
 */
export default function QuestionCard({ question }) {
  const isLong = question.question.length > 175;

  return (
    <article className="question-card">
      <div className="question-card__meta">
        <span className="category-chip">
          <span className="category-chip__dot" aria-hidden="true" />
          {question.category}
        </span>
      </div>

      <h1
        id="challenge-question-heading"
        className={`question-card__text ${isLong ? 'question-card__text--long' : ''}`.trim()}
      >
        {question.question}
      </h1>
    </article>
  );
}

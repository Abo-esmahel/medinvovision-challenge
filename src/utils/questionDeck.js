/**
 * أدوات نقية لاختيار الأسئلة عشوائياً.
 * منفصلة عن React لتسهيل اختبارها والتحقق من صحة الدورات.
 */

/**
 * خلط عشوائي موثوق بخوارزمية Fisher–Yates (نسخة تُرجع مصفوفة جديدة ولا تعدّل الأصل).
 * @template T
 * @param {T[]} items
 * @param {() => number} rng دالة عشوائية تُرجع رقماً في المجال [0, 1)
 * @returns {T[]}
 */
export function fisherYatesShuffle(items, rng = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * ينشئ دورة جديدة (كل الأسئلة مرة واحدة بترتيب عشوائي).
 * إذا كان أول سؤال في الدورة الجديدة مطابقاً لآخر سؤال عُرض في الدورة السابقة،
 * يُستبدل موضعه بعنصر عشوائي آخر من الدورة، فلا يتكرر السؤال نفسه مرتين متتاليتين.
 *
 * @template {{ id: number | string }} T
 * @param {T[]} questions
 * @param {number | string | null} previousQuestionId
 * @param {() => number} rng
 * @returns {T[]}
 */
export function createQuestionDeck(questions, previousQuestionId = null, rng = Math.random) {
  const deck = fisherYatesShuffle(questions, rng);

  if (deck.length > 1 && deck[0].id === previousQuestionId) {
    const swapIndex = 1 + Math.floor(rng() * (deck.length - 1));
    [deck[0], deck[swapIndex]] = [deck[swapIndex], deck[0]];
  }

  return deck;
}

/**
 * يسحب السؤال التالي من قائمة الانتظار، أو يبدأ دورة جديدة عند نفادها.
 * دالة نقية: تعيد القائمة الجديدة والسؤال المسحوب دون تعديل المدخلات.
 *
 * @template {{ id: number | string }} T
 * @param {{ queue: T[], lastQuestionId: number | string | null, questions: T[], rng?: () => number }} options
 * @returns {{ question: T | null, queue: T[], lastQuestionId: number | string | null, startedNewCycle: boolean }}
 */
export function drawNextQuestion({ queue, lastQuestionId, questions, rng = Math.random }) {
  let workingQueue = queue;
  let startedNewCycle = false;

  if (workingQueue.length === 0) {
    workingQueue = createQuestionDeck(questions, lastQuestionId, rng);
    startedNewCycle = true;
  }

  if (workingQueue.length === 0) {
    return {
      question: null,
      queue: workingQueue,
      lastQuestionId,
      startedNewCycle: false,
    };
  }

  const [question, ...rest] = workingQueue;
  return {
    question,
    queue: rest,
    lastQuestionId: question.id,
    startedNewCycle,
  };
}

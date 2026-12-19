import { useCallback, useRef, useState } from 'react';
import { QUESTIONS } from '../data/questions';
import { drawNextQuestion } from '../utils/questionDeck';

/**
 * يدير دورة الأسئلة العشوائية طوال جلسة التصفح:
 * - كل الأسئلة تظهر مرة واحدة قبل أي تكرار.
 * - بعد استنفاد الدورة تبدأ دورة جديدة بخلط جديد.
 * - لا يتكرر السؤال نفسه مرتين متتاليتين، حتى بين الدورات.
 * - الرجوع للرئيسية لا يعيد ضبط الدورة؛ بل تستمر من حيث توقفت.
 */
export function useQuestionCycle(questions = QUESTIONS) {
  const [currentQuestion, setCurrentQuestion] = useState(null);
  // يزداد مع كل سؤال جديد ويُستخدم مفتاحاً لإعادة تشغيل المؤقت وحركات الدخول.
  const [questionRunId, setQuestionRunId] = useState(0);
  // موضع السؤال الحالي داخل الجولة الحالية (1..عدد الأسئلة) لعرض عدّاد التقدّم.
  const [cycleProgress, setCycleProgress] = useState({
    position: 0,
    total: questions.length,
    cycle: 0,
  });

  const queueRef = useRef([]);
  const lastQuestionIdRef = useRef(null);
  const currentQuestionRef = useRef(null);
  // قائمة الأسئلة التي ظهرت خلال الدورة الحالية (للتتبع والاختبار).
  const shownInCycleRef = useRef([]);
  const cycleNumberRef = useRef(0);

  const serveNextQuestion = useCallback(() => {
    const result = drawNextQuestion({
      queue: queueRef.current,
      lastQuestionId: lastQuestionIdRef.current,
      questions,
    });

    if (!result.question) return null;

    if (result.startedNewCycle) {
      shownInCycleRef.current = [];
      cycleNumberRef.current += 1;
    }

    queueRef.current = result.queue;
    lastQuestionIdRef.current = result.lastQuestionId;
    shownInCycleRef.current = [...shownInCycleRef.current, result.question.id];
    setCycleProgress({
      position: shownInCycleRef.current.length,
      total: questions.length,
      cycle: cycleNumberRef.current,
    });

    currentQuestionRef.current = result.question;
    setCurrentQuestion(result.question);
    setQuestionRunId((runId) => runId + 1);

    return result.question;
  }, [questions]);

  /** يبدأ التحدي بسؤال جديد. لا يفعل شيئاً إذا كان التحدي مفتوحاً بالفعل. */
  const startChallenge = useCallback(() => {
    if (currentQuestionRef.current) return currentQuestionRef.current;
    return serveNextQuestion();
  }, [serveNextQuestion]);

  /** ينتقل إلى السؤال التالي. */
  const nextQuestion = useCallback(() => serveNextQuestion(), [serveNextQuestion]);

  /**
   * يعيد تشغيل السؤال الحالي من البداية (لإعادة ضبط المؤقت/الحالة)
   * دون سحب سؤال جديد أو تغيير دورة الأسئلة.
   */
  const replayQuestion = useCallback(() => {
    if (!currentQuestionRef.current) return null;
    setQuestionRunId((runId) => runId + 1);
    return currentQuestionRef.current;
  }, []);

  /** يغلق واجهة التحدي دون استهلاك سؤال إضافي؛ تستمر الدورة عند العودة. */
  const leaveChallenge = useCallback(() => {
    currentQuestionRef.current = null;
    setCurrentQuestion(null);
  }, []);

  return {
    currentQuestion,
    questionRunId,
    cycleProgress,
    startChallenge,
    nextQuestion,
    replayQuestion,
    leaveChallenge,
  };
}

export default useQuestionCycle;

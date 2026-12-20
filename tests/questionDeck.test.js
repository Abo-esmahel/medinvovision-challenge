import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS, CATEGORIES } from '../src/data/questions.js';
import {
  createQuestionDeck,
  drawNextQuestion,
  fisherYatesShuffle,
} from '../src/utils/questionDeck.js';

function mulberry32(seed) {
  let state = seed >>> 0;
  return function random() {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('بنك الأسئلة يحتوي على 30 سؤالاً فريداً و3 خيارات لكل سؤال', () => {
  assert.equal(QUESTIONS.length, 30);
  assert.equal(new Set(QUESTIONS.map((question) => question.id)).size, 30);

  for (const question of QUESTIONS) {
    assert.equal(typeof question.question, 'string');
    assert.ok(question.question.length > 40, `نص السؤال ${question.id} قصير بشكل غير متوقع`);
    assert.deepEqual(Object.keys(question.answers), ['A', 'B', 'C']);
    for (const letter of ['A', 'B', 'C']) {
      assert.equal(typeof question.answers[letter], 'string');
      assert.ok(question.answers[letter].length > 20);
    }
  }
});

test('توزيع الأسئلة على ثلاث مجموعات: 10 أسئلة لكل مجموعة', () => {
  const groupOne = QUESTIONS.filter((q) => q.category === CATEGORIES.medicalEngineering);
  const groupTwo = QUESTIONS.filter((q) => q.category === CATEGORIES.medicalScientific);
  const groupThree = QUESTIONS.filter((q) => q.category === CATEGORIES.aiDigitalScience);

  assert.equal(groupOne.length, 10);
  assert.equal(groupTwo.length, 10);
  assert.equal(groupThree.length, 10);
  assert.deepEqual(
    groupOne.map((q) => q.id),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  );
  assert.deepEqual(
    groupTwo.map((q) => q.id),
    [11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
  );
  assert.deepEqual(
    groupThree.map((q) => q.id),
    [21, 22, 23, 24, 25, 26, 27, 28, 29, 30],
  );
});

test('Fisher–Yates يُرجع تبديلاً كاملاً دون تعديل المصفوفة الأصلية', () => {
  const original = QUESTIONS.map((q) => q.id);
  const snapshot = [...original];
  const shuffled = fisherYatesShuffle(original, mulberry32(11));

  assert.deepEqual(original, snapshot, 'المصفوفة الأصلية يجب ألا تتغير');
  assert.equal(shuffled.length, original.length);
  assert.deepEqual([...shuffled].sort((a, b) => a - b), [...original].sort((a, b) => a - b));
});

test('كل دورة تعرض جميع الأسئلة الثلاثين مرة واحدة دون تكرار', () => {
  for (let seed = 1; seed <= 150; seed += 1) {
    const rng = mulberry32(seed);
    let queue = [];
    let lastQuestionId = null;

    for (let cycle = 0; cycle < 5; cycle += 1) {
      const shown = [];
      for (let draw = 0; draw < QUESTIONS.length; draw += 1) {
        const result = drawNextQuestion({
          queue,
          lastQuestionId,
          questions: QUESTIONS,
          rng,
        });
        assert.ok(result.question);
        queue = result.queue;
        lastQuestionId = result.lastQuestionId;
        shown.push(result.question.id);
      }

      assert.equal(shown.length, 30);
      assert.equal(new Set(shown).size, 30, 'لا يُسمح بتكرار أي سؤال داخل الدورة');
      assert.deepEqual(
        [...shown].sort((a, b) => a - b),
        Array.from({ length: 30 }, (_, index) => index + 1),
      );
      assert.equal(queue.length, 0, 'يجب أن تنتهي الدورة بعد عرض الأسئلة الثلاثين');
    }
  }
});

test('لا يتكرر السؤال نفسه مرتين متتاليتين حتى بين الدورات', () => {
  for (let seed = 1; seed <= 300; seed += 1) {
    const rng = mulberry32(seed * 7919);
    let queue = [];
    let lastQuestionId = null;
    let previousShownId = null;

    for (let draw = 0; draw < 200; draw += 1) {
      const result = drawNextQuestion({
        queue,
        lastQuestionId,
        questions: QUESTIONS,
        rng,
      });
      queue = result.queue;
      lastQuestionId = result.lastQuestionId;

      assert.notEqual(
        result.question.id,
        previousShownId,
        `تكرر السؤال ${result.question.id} مرتين متتاليتين (seed=${seed}, draw=${draw})`,
      );
      previousShownId = result.question.id;
    }
  }
});

test('createQuestionDeck يستبعد أن يكون أول سؤال مساوياً لآخر سؤال عُرض', () => {
  for (let seed = 1; seed <= 200; seed += 1) {
    const rng = mulberry32(seed * 31);
    for (const previousId of [1, 7, 13, 20, 25, 30]) {
      const deck = createQuestionDeck(QUESTIONS, previousId, rng);
      assert.equal(deck.length, 30);
      assert.equal(new Set(deck.map((q) => q.id)).size, 30);
      assert.notEqual(deck[0].id, previousId);
    }
  }
});

test('drawNextQuestion يعيد null بأمان عند غياب الأسئلة', () => {
  const result = drawNextQuestion({
    queue: [],
    lastQuestionId: null,
    questions: [],
    rng: Math.random,
  });

  assert.equal(result.question, null);
  assert.deepEqual(result.queue, []);
});

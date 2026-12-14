import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTION_BANK, CoreTopic } from './questionBank';
import { checkAnswer } from '../utils/mathEngine';

test('question bank contains at least 10 questions for every core CSEC topic (50+ total)', () => {
  assert.ok(QUESTION_BANK.length >= 50, `Expected >= 50 questions, got ${QUESTION_BANK.length}`);
  const topics: CoreTopic[] = ['distance', 'gradients', 'equations', 'parallel', 'intersecting'];
  for (const t of topics) {
    const count = QUESTION_BANK.filter((q) => q.topic === t).length;
    assert.ok(count >= 10, `Topic ${t} has only ${count} questions`);
  }
});

test('all 50 questions have unique IDs and valid answers', () => {
  const ids = new Set<string>();
  for (const q of QUESTION_BANK) {
    assert.ok(!ids.has(q.id), `Duplicate ID: ${q.id}`);
    ids.add(q.id);
    if (q.answer.type === 'mcq') {
      assert.ok(q.options && q.options.includes(q.answer.value), `MCQ option missing in ${q.id}`);
      assert.equal(checkAnswer(q.answer.value, q.answer), true);
    } else if (q.answer.type === 'number') {
      assert.equal(checkAnswer(String(q.answer.value), q.answer), true);
    } else if (q.answer.type === 'coord') {
      assert.equal(checkAnswer(`(${q.answer.x}, ${q.answer.y})`, q.answer), true);
    } else if (q.answer.type === 'equation') {
      const str = q.answer.kind === 'x' ? `x = ${q.answer.k}` : `y = ${q.answer.m}x + ${q.answer.c}`;
      assert.equal(checkAnswer(str, q.answer), true);
    }
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { CSEC_PAST_PAPERS } from './pastPapers';
import { checkAnswer } from '../utils/mathEngine';

test('CSEC past papers contain only Paper 2 items with Year and Month, and no Specimen or Paper 3', () => {
  assert.ok(CSEC_PAST_PAPERS.length >= 5);
  const seenIds = new Set<string>();

  for (const q of CSEC_PAST_PAPERS) {
    assert.ok(!seenIds.has(q.id), `Duplicate past paper ID: ${q.id}`);
    seenIds.add(q.id);
    assert.equal(q.paper, 'Paper 2');
    assert.ok(q.year >= 2005 && q.year <= 2026);
    assert.ok(q.month === 'January' || q.month === 'May/June');
    const combined = `${q.stem} ${q.questionNumber}`.toLowerCase();
    assert.ok(!combined.includes('specimen'), 'Must not include specimen papers');
    assert.ok(!combined.includes('paper 3'), 'Must not include Paper 3');

    for (const part of q.parts) {
      assert.ok(part.solutionLines.length >= 1, `Missing solutionLines in ${part.id}`);
      if (part.answer.type === 'number') {
        assert.equal(checkAnswer(String(part.answer.value), part.answer), true);
      } else if (part.answer.type === 'coord') {
        assert.equal(checkAnswer(`(${part.answer.x}, ${part.answer.y})`, part.answer), true);
      } else if (part.answer.type === 'equation') {
        const str =
          part.answer.kind === 'x'
            ? `x = ${part.answer.k}`
            : `y = ${part.answer.m}x + ${part.answer.c}`;
        assert.equal(checkAnswer(str, part.answer), true);
      }
    }
  }
});

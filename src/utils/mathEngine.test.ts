import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toFrac,
  formatEq,
  parseNumberOrFrac,
  parseCoord,
  parseLinearEquation,
  checkAnswer,
  computeSegmentMetrics,
  computeIntersection,
} from './mathEngine';

test('fraction formatting and number parsing handle negatives and exact ratios', () => {
  assert.equal(toFrac(1.5), '3/2');
  assert.equal(toFrac(-0.5), '-1/2');
  assert.equal(toFrac(0), '0');
  assert.equal(parseNumberOrFrac('-3/2'), -1.5);
  assert.equal(parseNumberOrFrac('−4 / 8'), -0.5);
});

test('coordinate parser accepts parentheses, brackets, spaces, and fractions', () => {
  assert.deepEqual(parseCoord('(-1, 0.5)'), { x: -1, y: 0.5 });
  assert.deepEqual(parseCoord('3/2, -5'), { x: 1.5, y: -5 });
  assert.equal(parseCoord('not a coord'), null);
});

test('linear equation parser supports slope-intercept, standard, point-slope, and vertical/horizontal lines', () => {
  const eq1 = parseLinearEquation('y = 2x - 3');
  assert.ok(eq1 && eq1.kind === 'y');
  assert.equal(eq1.m, 2);
  assert.equal(eq1.c, -3);

  const eq2 = parseLinearEquation('3x + 2y = 6');
  assert.ok(eq2 && eq2.kind === 'y');
  assert.ok(Math.abs(eq2.m - -1.5) < 1e-6);
  assert.ok(Math.abs(eq2.c - 3) < 1e-6);

  const eq3 = parseLinearEquation('y - 2 = 3(x - 1)');
  assert.ok(eq3 && eq3.kind === 'y');
  assert.ok(Math.abs(eq3.m - 3) < 1e-6);
  assert.ok(Math.abs(eq3.c - -1) < 1e-6);

  const eq4 = parseLinearEquation('y = -1/2x + 4');
  assert.ok(eq4 && eq4.kind === 'y');
  assert.ok(Math.abs(eq4.m - -0.5) < 1e-6);
  assert.ok(Math.abs(eq4.c - 4) < 1e-6);

  const eqVert = parseLinearEquation('x = 3');
  assert.ok(eqVert && eqVert.kind === 'x');
  assert.equal(eqVert.k, 3);

  const eqHoriz = parseLinearEquation('y = -4');
  assert.ok(eqHoriz && eqHoriz.kind === 'y');
  assert.equal(eqHoriz.m, 0);
  assert.equal(eqHoriz.c, -4);

  assert.equal(parseLinearEquation('y = x^2 + 1'), null);
});

test('answer checker validates equivalent forms for equations and coordinates', () => {
  assert.equal(checkAnswer('2x - y = 3', { type: 'equation', kind: 'y', m: 2, c: -3 }), true);
  assert.equal(checkAnswer('y = -1/2 x + 4', { type: 'equation', kind: 'y', m: -0.5, c: 4 }), true);
  assert.equal(checkAnswer('(-1, 1/2)', { type: 'coord', x: -1, y: 0.5 }), true);
  assert.equal(checkAnswer('5/3', { type: 'number', value: 5 / 3 }), true);
});

test('segment metrics and perpendicular bisector math are accurate', () => {
  const m = computeSegmentMetrics({ x: -2, y: 0 }, { x: 4, y: 2 });
  assert.deepEqual(m.midpoint, { x: 1, y: 1 });
  assert.ok(Math.abs(m.m - 1 / 3) < 1e-6);
  assert.ok(Math.abs(m.mPerp - -3) < 1e-6);
  assert.equal(m.bisectorEq, 'y = -3x + 4');
  assert.equal(formatEq(-1, 0), 'y = -x');
});

test('intersection solver finds unique points and detects parallel lines', () => {
  const l1 = parseLinearEquation('y = 2x - 1')!;
  const l2 = parseLinearEquation('y = -x + 5')!;
  const res = computeIntersection(l1, l2);
  assert.equal(res.status, 'unique');
  if (res.status === 'unique') {
    assert.ok(Math.abs(res.point.x - 2) < 1e-6);
    assert.ok(Math.abs(res.point.y - 3) < 1e-6);
  }

  const p1 = parseLinearEquation('y = 2x + 3')!;
  const p2 = parseLinearEquation('2x - y = 2')!;
  const parRes = computeIntersection(p1, p2);
  assert.equal(parRes.status, 'parallel');
});

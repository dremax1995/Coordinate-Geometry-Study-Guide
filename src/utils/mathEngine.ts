export interface Point {
  x: number;
  y: number;
}

export type ParsedLinear =
  | { kind: 'y'; m: number; c: number; A: number; B: number; C: number }
  | { kind: 'x'; k: number; m: number; c: number; A: number; B: number; C: number };

export type AnswerSpec =
  | { type: 'number'; value: number; tol?: number }
  | { type: 'coord'; x: number; y: number }
  | { type: 'equation'; kind: 'y'; m: number; c: number }
  | { type: 'equation'; kind: 'x'; k: number }
  | { type: 'mcq'; value: string };

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function toFrac(val: number, maxDen = 24): string {
  if (!Number.isFinite(val)) return 'Undefined';
  if (Math.abs(val) < 1e-8) return '0';
  const sign = val < 0 ? '-' : '';
  const abs = Math.abs(val);
  if (Math.abs(abs - Math.round(abs)) < 1e-6) {
    return sign + String(Math.round(abs));
  }
  for (let d = 2; d <= maxDen; d++) {
    const n = Math.round(abs * d);
    if (Math.abs(abs - n / d) < 1e-6) {
      const g = gcd(n, d);
      return `${sign}${n / g}/${d / g}`;
    }
  }
  return val.toFixed(2);
}

export function formatNum(v: number): string {
  if (!Number.isFinite(v)) return 'Undefined';
  if (Math.abs(v) < 1e-8) return '0';
  if (Math.abs(v - Math.round(v)) < 1e-6) return String(Math.round(v));
  return Number(v.toFixed(2)).toString();
}

export function formatEq(m: number, c: number): string {
  if (!Number.isFinite(m)) return `x = ${formatNum(c)}`;
  if (Math.abs(m) < 1e-7) {
    return `y = ${toFrac(c)}`;
  }
  let mStr = '';
  if (Math.abs(m - 1) < 1e-7) {
    mStr = '';
  } else if (Math.abs(m + 1) < 1e-7) {
    mStr = '-';
  } else {
    const f = toFrac(m);
    mStr = f.includes('/') ? `${f} ` : f;
  }
  let rhs = `${mStr}x`;
  if (Math.abs(c) > 1e-7) {
    rhs += c > 0 ? ` + ${toFrac(c)}` : ` - ${toFrac(Math.abs(c))}`;
  }
  return `y = ${rhs}`;
}

export function toFracTex(val: number, maxDen = 24): string {
  if (!Number.isFinite(val)) return '\\text{Undefined}';
  if (Math.abs(val) < 1e-8) return '0';
  const sign = val < 0 ? '-' : '';
  const abs = Math.abs(val);
  if (Math.abs(abs - Math.round(abs)) < 1e-6) {
    return sign + String(Math.round(abs));
  }
  for (let d = 2; d <= maxDen; d++) {
    const n = Math.round(abs * d);
    if (Math.abs(abs - n / d) < 1e-6) {
      const g = gcd(n, d);
      return `${sign}\\frac{${n / g}}{${d / g}}`;
    }
  }
  return val.toFixed(2);
}

export function formatEqTex(m: number, c: number): string {
  if (!Number.isFinite(m)) return `x = ${formatNum(c)}`;
  if (Math.abs(m) < 1e-7) {
    return `y = ${toFracTex(c)}`;
  }
  let mStr = '';
  if (Math.abs(m - 1) < 1e-7) {
    mStr = '';
  } else if (Math.abs(m + 1) < 1e-7) {
    mStr = '-';
  } else {
    mStr = toFracTex(m);
  }
  let rhs = `${mStr}x`;
  if (Math.abs(c) > 1e-7) {
    rhs += c > 0 ? ` + ${toFracTex(c)}` : ` - ${toFracTex(Math.abs(c))}`;
  }
  return `y = ${rhs}`;
}

export function parseNumberOrFrac(str: string): number {
  if (typeof str !== 'string') return NaN;
  const s = str.trim().replace(/[−–]/g, '-');
  if (!s) return NaN;
  if (/^[+-]?\d+(?:\.\d+)?$/.test(s)) return parseFloat(s);
  const m = s.match(/^([+-]?\d+(?:\.\d+)?)\s*\/\s*([+-]?\d+(?:\.\d+)?)$/);
  if (m) {
    const den = parseFloat(m[2]);
    return den === 0 ? NaN : parseFloat(m[1]) / den;
  }
  return NaN;
}

export function parseCoord(str: string): Point | null {
  if (!str) return null;
  const cleaned = str.trim().replace(/[()[\]]/g, '').replace(/[−–]/g, '-');
  const parts = cleaned.split(',');
  if (parts.length !== 2) return null;
  const x = parseNumberOrFrac(parts[0]);
  const y = parseNumberOrFrac(parts[1]);
  if (Number.isNaN(x) || Number.isNaN(y)) return null;
  return { x, y };
}

function evalLinearExpr(raw: string, xVal: number, yVal: number): number {
  const s = raw
    .replace(/[−–]/g, '-')
    .replace(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)(?=\s*[xy(])/gi, '($1/$2)')
    .replace(/\s+/g, '');
  if (!s) throw new Error('Empty expression');

  let i = 0;
  const peek = () => s[i];
  const consume = () => s[i++];

  function parseSum(): number {
    let val = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      val = op === '+' ? val + right : val - right;
    }
    return val;
  }

  function parseTerm(): number {
    let val = parseUnary();
    while (true) {
      const ch = peek();
      if (ch === '*') {
        consume();
        val *= parseUnary();
      } else if (ch === '/') {
        consume();
        const d = parseUnary();
        if (Math.abs(d) < 1e-12) throw new Error('Division by zero');
        val /= d;
      } else if (ch === 'x' || ch === 'X' || ch === 'y' || ch === 'Y' || ch === '(') {
        val *= parseUnary();
      } else {
        break;
      }
    }
    return val;
  }

  function parseUnary(): number {
    if (peek() === '+') {
      consume();
      return parseUnary();
    }
    if (peek() === '-') {
      consume();
      return -parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    const ch = peek();
    if (ch === '(') {
      consume();
      const val = parseSum();
      if (consume() !== ')') throw new Error('Missing closing bracket');
      return val;
    }
    if (ch === 'x' || ch === 'X') {
      consume();
      return xVal;
    }
    if (ch === 'y' || ch === 'Y') {
      consume();
      return yVal;
    }
    const numMatch = s.slice(i).match(/^\d+(?:\.\d+)?/);
    if (numMatch) {
      i += numMatch[0].length;
      return parseFloat(numMatch[0]);
    }
    throw new Error(`Unexpected character: ${ch}`);
  }

  const res = parseSum();
  if (i !== s.length) throw new Error('Trailing characters');
  return res;
}

export function parseLinearEquation(eqStr: string): ParsedLinear | null {
  if (!eqStr || !eqStr.includes('=')) return null;
  const parts = eqStr.split('=');
  if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) return null;
  try {
    const f = (x: number, y: number) =>
      evalLinearExpr(parts[0], x, y) - evalLinearExpr(parts[1], x, y);
    const C = f(0, 0);
    const A = f(1, 0) - C;
    const B = f(0, 1) - C;
    // Check linearity at non-collinear test point
    const chk = f(2.7, -3.1) - (2.7 * A - 3.1 * B + C);
    if (Math.abs(chk) > 1e-5) return null;
    if (Math.abs(A) < 1e-9 && Math.abs(B) < 1e-9) return null;

    const nz = (v: number) => (Math.abs(v) < 1e-12 ? 0 : v);
    if (Math.abs(B) > 1e-9) {
      return { kind: 'y', m: nz(-A / B), c: nz(-C / B), A: nz(A), B: nz(B), C: nz(C) };
    }
    return { kind: 'x', k: nz(-C / A), m: Infinity, c: nz(-C / A), A: nz(A), B: nz(B), C: nz(C) };
  } catch {
    return null;
  }
}

export function checkAnswer(userRaw: string, spec: AnswerSpec): boolean {
  const u = (userRaw || '').trim();
  if (!u) return false;
  if (spec.type === 'number') {
    const val = parseNumberOrFrac(u);
    if (Number.isNaN(val)) return false;
    return Math.abs(val - spec.value) <= (spec.tol ?? 0.02);
  }
  if (spec.type === 'coord') {
    const pt = parseCoord(u);
    if (!pt) return false;
    return Math.abs(pt.x - spec.x) <= 0.02 && Math.abs(pt.y - spec.y) <= 0.02;
  }
  if (spec.type === 'equation') {
    const parsed = parseLinearEquation(u);
    if (!parsed) return false;
    if (spec.kind === 'x') {
      return parsed.kind === 'x' && Math.abs(parsed.k - spec.k) < 1e-4;
    }
    if (parsed.kind !== 'y') return false;
    return Math.abs(parsed.m - spec.m) < 1e-4 && Math.abs(parsed.c - spec.c) < 1e-4;
  }
  if (spec.type === 'mcq') {
    return u === spec.value;
  }
  return false;
}

export function computeSegmentMetrics(a: Point, b: Point) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distSq = dx * dx + dy * dy;
  const distance = Math.sqrt(distSq);
  const midpoint: Point = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const m = dx === 0 ? Infinity : dy / dx;
  const mPerp = dx === 0 ? 0 : dy === 0 ? Infinity : -dx / dy;
  const bisectorC = Number.isFinite(mPerp) ? midpoint.y - mPerp * midpoint.x : midpoint.x;
  const bisectorEq = Number.isFinite(mPerp)
    ? formatEq(mPerp, bisectorC)
    : `x = ${formatNum(midpoint.x)}`;

  return {
    dx,
    dy,
    distSq,
    distance,
    midpoint,
    m,
    mPerp,
    bisectorC,
    bisectorEq,
  };
}

export function computeIntersection(
  l1: ParsedLinear,
  l2: ParsedLinear
): { status: 'unique'; point: Point } | { status: 'parallel' } | { status: 'coincident' } {
  const det = l1.A * l2.B - l2.A * l1.B;
  if (Math.abs(det) < 1e-8) {
    // Check if coincident by comparing normalized C
    const scale1 = Math.hypot(l1.A, l1.B);
    const scale2 = Math.hypot(l2.A, l2.B);
    const sameSign = l1.A * l2.A + l1.B * l2.B >= 0 ? 1 : -1;
    const diffC = Math.abs(l1.C / scale1 - (sameSign * l2.C) / scale2);
    return diffC < 1e-6 ? { status: 'coincident' } : { status: 'parallel' };
  }
  const x = (l1.B * l2.C - l2.B * l1.C) / det;
  const y = (l2.A * l1.C - l1.A * l2.C) / det;
  return { status: 'unique', point: { x, y } };
}

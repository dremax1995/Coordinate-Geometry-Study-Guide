const COMMON_FRACTIONS: Record<string, string> = {
  '1/2': 'one half',
  '1/3': 'one third',
  '2/3': 'two thirds',
  '1/4': 'one quarter',
  '3/4': 'three quarters',
  '1/5': 'one fifth',
  '2/5': 'two fifths',
  '3/5': 'three fifths',
  '4/5': 'four fifths',
  '5/3': 'five thirds',
};

function speakFraction(num: string, den: string): string {
  const n = num.trim();
  const d = den.trim();
  const key = `${n}/${d}`;
  if (COMMON_FRACTIONS[key]) {
    return COMMON_FRACTIONS[key];
  }
  return `${n}, over ${d}`;
}

export function cleanMathSpeech(rawText: string): string {
  let text = rawText
    .replace(/<[^>]+>/g, ' ')
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&lsquo;|&rsquo;/g, "'")
    .replace(/&amp;/g, 'and')
    .replace(/\$/g, ' ');

  // Convert common LaTeX constructs into natural spoken English
  text = text
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\dfrac\{([^}]*)\}\{([^}]*)\}/g, (_, a, b) => speakFraction(a, b))
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, (_, a, b) => speakFraction(a, b))
    .replace(/\\sqrt\{([^}]*)\}/g, 'the square root of $1')
    .replace(/m_\{\\perp\}|m_⊥/g, 'perpendicular gradient m')
    .replace(/\\perp/g, 'is perpendicular to')
    .replace(/\\parallel/g, 'is parallel to')
    .replace(/\\times/g, ' times ')
    .replace(/\\div/g, ' divided by ')
    .replace(/\\pm/g, ' plus or minus ')
    .replace(/\\quad|\\;|\\,|\\:/g, ', ')
    .replace(/([A-Za-z])_\{([^}]+)\}/g, '$1 $2')
    .replace(/([A-Za-z])_([0-9A-Za-z]+)/g, '$1 $2')
    .replace(/\^2\b/g, ' squared')
    .replace(/\^\{2\}/g, ' squared')
    .replace(/\^\{\\circ\}|\^\\circ|°/g, ' degrees');

  // Convert Unicode math symbols and equations
  text = text
    .replace(/y\s*=\s*mx\s*\+\s*c/gi, 'y equals m x plus c')
    .replace(/ax\s*\+\s*by\s*=\s*c/gi, 'a x plus b y equals c')
    .replace(/x₁/g, 'x 1')
    .replace(/x₂/g, 'x 2')
    .replace(/y₁/g, 'y 1')
    .replace(/y₂/g, 'y 2')
    .replace(/m₁/g, 'm 1')
    .replace(/m₂/g, 'm 2')
    .replace(/Δx/g, 'change in x')
    .replace(/Δy/g, 'change in y')
    .replace(/√/g, 'square root of ')
    .replace(/⊥/g, ' perpendicular ')
    .replace(/∥/g, ' parallel ')
    .replace(/×/g, ' times ')
    .replace(/÷/g, ' divided by ')
    .replace(/²/g, ' squared')
    .replace(/→/g, ' gives ')
    .replace(/≤/g, ' is less than or equal to ')
    .replace(/≥/g, ' is greater than or equal to ')
    .replace(/≠/g, ' is not equal to ');

  // Spoken negative signs before numbers or variables (e.g. -3, −7, (-3, 5))
  text = text
    .replace(/[−-]\s*(\d+(?:\.\d+)?)/g, (match, num, offset, str) => {
      const prev = offset > 0 ? str[offset - 1] : '';
      if (/\d|\)|[A-Za-z]/.test(prev)) {
        return ` minus ${num}`;
      }
      return `negative ${num}`;
    })
    .replace(/−/g, ' minus ')
    .replace(/=/g, ' equals ')
    .replace(/\+/g, ' plus ')
    .replace(/([A-Z])\(([^,)]+),\s*([^)]+)\)/g, 'point $1 at $2, $3')
    .replace(/\{|\}/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return text;
}

export function clampSpeechText(text: string, maxChars = 1500): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxChars) return cleaned;
  return cleaned.slice(0, maxChars);
}

export function normalizeSpeechForKey(rawText: string): string {
  return clampSpeechText(cleanMathSpeech(rawText));
}

export function hashSpeechKey(cleanText: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < cleanText.length; i += 1) {
    const code = cleanText.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + (i & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${part1}${part2}`;
}

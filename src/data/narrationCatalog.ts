import { WORKED_EXAMPLES } from './lessons';
import { hashSpeechKey, normalizeSpeechForKey } from '../utils/speechText';

export interface NarrationEntry {
  id: string;
  cleanText: string;
  category: 'ui' | 'overview' | 'derivation' | 'example';
}

const STATIC_NARRATION_TEXTS: Array<{
  text: string;
  category: NarrationEntry['category'];
}> = [
  // Global controls & previews (App.tsx)
  { text: 'Voice narration is now enabled.', category: 'ui' },
  { text: 'Hello! I am Kore, your natural female study guide narrator.', category: 'ui' },
  { text: 'Hello! I am Charon, your natural male study guide narrator.', category: 'ui' },
  {
    text: 'Welcome to Grade 11 Coordinate Geometry. Let us check the gradient formula y 2 minus y 1 over x 2 minus x 1 together.',
    category: 'ui',
  },
  {
    text: 'Welcome to Grade 11 Coordinate Geometry. Remember, y equals m x plus c tells us the gradient m and the y-intercept c.',
    category: 'ui',
  },

  // Overview & Rules tab (OverviewTab.tsx)
  {
    text: 'Welcome to your Grade 11 Coordinate Geometry Study Guide. Start with the Label First rule and the Flip and Switch rule, then explore the Unique Line Discovery lab.',
    category: 'overview',
  },
  {
    text: 'Rule 1 is Label First. Write x 1, y 1 above your first point and x 2, y 2 above your second point so you never mix up the subtraction order.',
    category: 'overview',
  },
  {
    text: 'Rule 2 is Flip and Switch. For perpendicular lines, flip the gradient fraction upside down and switch the sign between positive and negative.',
    category: 'overview',
  },
  {
    text: 'Key CSEC reminders: Use y equals m x plus c as the primary straight-line form. Horizontal lines have gradient zero, vertical lines have undefined gradient, and parallel lines share the same gradient.',
    category: 'overview',
  },
  {
    text: 'Step 1. One point alone is not enough. Infinitely many straight lines pass through A 1, 2.',
    category: 'overview',
  },
  {
    text: 'Step 2. Two distinct points A 1, 2 and B 4, 5 lock down one unique straight line.',
    category: 'overview',
  },
  {
    text: 'Step 3. One point plus a fixed gradient also determines a unique straight line.',
    category: 'overview',
  },

  // Lesson topic intros & formula cards
  {
    text: 'Distance equals the square root of x 2 minus x 1 squared, plus y 2 minus y 1 squared.',
    category: 'overview',
  },
  {
    text: 'Midpoint M equals x 1 plus x 2 divided by 2, comma y 1 plus y 2 divided by 2.',
    category: 'overview',
  },
  {
    text: 'Gradient m equals rise divided by run, which is y 2 minus y 1 over x 2 minus x 1. Positive slopes go uphill, negative slopes go downhill, horizontal lines have zero gradient, and vertical lines are undefined.',
    category: 'overview',
  },
  {
    text: 'Type any straight line equation such as y equals x minus 100 or 3 x plus 2 y equals 6, then zoom out or click Auto Fit to view distant intercepts.',
    category: 'overview',
  },

  // Formula Derivation Canvas stages (FormulaDerivationCanvas.tsx)
  {
    text: 'Step 1. Plot points A x 1, y 1 and B x 2, y 2 and join them with segment A B of length d.',
    category: 'derivation',
  },
  {
    text: 'Step 2. Draw a horizontal leg from A and a vertical leg from B meeting at right-angled corner C.',
    category: 'derivation',
  },
  {
    text: 'Step 3. The horizontal side equals x 2 minus x 1, and the vertical side equals y 2 minus y 1.',
    category: 'derivation',
  },
  {
    text: 'Step 4. By Pythagoras theorem, d squared equals x 2 minus x 1 squared plus y 2 minus y 1 squared. Taking the square root gives the distance formula.',
    category: 'derivation',
  },
  {
    text: 'Step 1. Plot endpoints A x 1, y 1 and B x 2, y 2 to locate their exact halfway point M.',
    category: 'derivation',
  },
  {
    text: 'Step 2. Project down to the x-axis. The halfway x-coordinate is the average x 1 plus x 2 divided by 2.',
    category: 'derivation',
  },
  {
    text: 'Step 3. Project across to the y-axis. The halfway y-coordinate is the average y 1 plus y 2 divided by 2.',
    category: 'derivation',
  },
  {
    text: 'Step 4. Where the two averages meet gives midpoint M, splitting segment A B into two equal halves.',
    category: 'derivation',
  },
];

export function getAllNarrationEntries(): NarrationEntry[] {
  const seen = new Map<string, NarrationEntry>();

  const add = (raw: string, category: NarrationEntry['category']) => {
    const cleanText = normalizeSpeechForKey(raw);
    if (!cleanText) return;
    const id = hashSpeechKey(cleanText);
    if (!seen.has(id)) {
      seen.set(id, { id, cleanText, category });
    }
  };

  for (const item of STATIC_NARRATION_TEXTS) {
    add(item.text, item.category);
  }

  for (const list of Object.values(WORKED_EXAMPLES)) {
    for (const ex of list) {
      add(ex.prompt.replace(/\$/g, ''), 'example');
      for (const step of ex.steps) {
        const raw = step.speech || `${step.algebraLines.join('. ')}. ${step.note ? step.note : ''}`;
        add(raw.replace(/\$/g, ''), 'example');
      }
    }
  }

  return Array.from(seen.values());
}

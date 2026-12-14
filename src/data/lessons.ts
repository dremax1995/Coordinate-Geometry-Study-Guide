import { AnswerSpec } from '../utils/mathEngine';

export interface StaticGridConfig {
  range: number;
  lines?: Array<{ m: number; c: number; color?: string; dash?: string; label?: string; lx?: number; ly?: number }>;
  segments?: Array<{ x1: number; y1: number; x2: number; y2: number; color?: string }>;
  points?: Array<{ x: number; y: number; label?: string; color?: string; dx?: number; dy?: number }>;
}

export interface GuidedStep {
  algebraLines: string[];
  note?: string;
  speech?: string;
  checkin?: {
    question: string;
    placeholder?: string;
    answer: AnswerSpec;
    hint: string;
  };
}

export interface WorkedExample {
  id: string;
  title: string;
  prompt: string;
  visual: boolean;
  gridConfig?: StaticGridConfig;
  steps: GuidedStep[];
}

export const WORKED_EXAMPLES: Record<
  'distance' | 'gradients' | 'equations' | 'parallel' | 'intersecting',
  WorkedExample[]
> = {
  distance: [
    {
      id: 'dist-ex1',
      title: 'Example 1: Midpoint & Distance with Negatives',
      prompt: 'Find (a) the midpoint and (b) the length of the segment joining $A(-3, 5)$ and $B(9, 17)$.',
      visual: false,
      steps: [
        {
          algebraLines: [
            '(x_1, y_1) = (-3, 5)',
            '(x_2, y_2) = (9, 17)',
          ],
          note: 'Label First: writing $(x_1, y_1)$ and $(x_2, y_2)$ prevents swapping subtraction order later.',
          speech: 'Step 1. Label First: x 1, y 1 is negative 3, 5 and x 2, y 2 is 9, 17.',
        },
        {
          algebraLines: [
            'M = \\left(\\frac{x_1 + x_2}{2},\\; \\frac{y_1 + y_2}{2}\\right)',
            'M = \\left(\\frac{-3 + 9}{2},\\; \\frac{5 + 17}{2}\\right)',
            'M = \\left(\\frac{6}{2},\\; \\frac{22}{2}\\right)',
            'M = (3, 11)',
          ],
          note: 'Adding $5$ and $17$ gives $22$, and dividing by $2$ gives $11$ — halfway between $5$ and $17$.',
          speech: 'Step 2. Average the x values to get 3. Add 5 and 17 to get 22 and divide by 2 to get 11. The midpoint is 3, 11.',
          checkin: {
            question: 'Next for Distance: calculate $\\Delta x = x_2 - x_1 = 9 - (-3)$. What is $\\Delta x$?',
            placeholder: 'e.g. 12',
            answer: { type: 'number', value: 12 },
            hint: 'Subtracting a negative turns into addition: $9 + 3$.',
          },
        },
        {
          algebraLines: [
            'd = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}',
            'd = \\sqrt{(9 - (-3))^2 + (17 - 5)^2}',
            'd = \\sqrt{12^2 + 12^2}',
            'd = \\sqrt{144 + 144}',
            'd = \\sqrt{288} \\approx 16.97\\text{ units}',
          ],
          note: 'Keep negative coordinates inside brackets when substituting into the distance formula.',
          speech: 'Step 3. Substitute delta x equals 12 and delta y equals 12. The square root of 288 is approximately 16.97 units.',
        },
      ],
    },
    {
      id: 'dist-ex2',
      title: 'Example 2: Read Coordinates Directly from the Grid',
      prompt: 'Read points $P$ and $Q$ from the coordinate grid without given numbers, then find the midpoint and length of $PQ$.',
      visual: true,
      gridConfig: {
        range: 5,
        segments: [{ x1: -3, y1: -1, x2: 1, y2: 2, color: '#3730a3' }],
        points: [
          { x: -3, y: -1, label: 'P', color: '#3730a3', dx: -12, dy: 14 },
          { x: 1, y: 2, label: 'Q', color: '#e11d48', dx: 8, dy: -6 },
        ],
      },
      steps: [
        {
          algebraLines: [
            'P = (-3, -1)',
            'Q = (1, 2)',
          ],
          note: 'Always read horizontally along $x$ first, then vertically along $y$.',
          checkin: {
            question: 'What is the midpoint $M$ of $P(-3, -1)$ and $Q(1, 2)$? Enter as $(x, y)$',
            placeholder: 'e.g. (-1, 0.5)',
            answer: { type: 'coord', x: -1, y: 0.5 },
            hint: 'Average $-3$ and $1$ for $x$; average $-1$ and $2$ for $y$.',
          },
        },
        {
          algebraLines: [
            'M = \\left(\\frac{-3 + 1}{2},\\; \\frac{-1 + 2}{2}\\right)',
            'M = \\left(\\frac{-2}{2},\\; \\frac{1}{2}\\right)',
            'M = (-1,\\; 0.5)',
          ],
          note: '$\\frac{-3 + 1}{2} = -1$ and $\\frac{-1 + 2}{2} = \\frac{1}{2} = 0.5$.',
        },
        {
          algebraLines: [
            '\\text{Run} = 1 - (-3) = 4',
            '\\text{Rise} = 2 - (-1) = 3',
            'd = \\sqrt{4^2 + 3^2}',
            'd = \\sqrt{16 + 9}',
            'd = \\sqrt{25} = 5\\text{ units}',
          ],
          note: 'A $3$-$4$-$5$ right-angled triangle always gives an exact whole-number distance of $5$.',
        },
      ],
    },
  ],
  gradients: [
    {
      id: 'grad-ex1',
      title: 'Example 1: Gradient with Negative Coordinates',
      prompt: 'Find the gradient of the straight line passing through $A(-2, 7)$ and $B(4, -5)$.',
      visual: false,
      steps: [
        {
          algebraLines: [
            '(x_1, y_1) = (-2, 7)',
            '(x_2, y_2) = (4, -5)',
          ],
          note: 'Keep both numerator and denominator in the exact same order ($B$ minus $A$).',
        },
        {
          algebraLines: [
            'm = \\frac{y_2 - y_1}{x_2 - x_1}',
            'm = \\frac{-5 - 7}{4 - (-2)}',
            'm = \\frac{-12}{4 + 2}',
          ],
          note: 'Watch the denominator: $4 - (-2)$ becomes $4 + 2 = 6$.',
          checkin: {
            question: 'Simplify $\\frac{-5 - 7}{4 - (-2)}$ to find the gradient $m$:',
            placeholder: 'e.g. -2',
            answer: { type: 'number', value: -2 },
            hint: 'Numerator is $-12$ and denominator is $6$.',
          },
        },
        {
          algebraLines: [
            'm = \\frac{-12}{6}',
            'm = -2',
          ],
          note: 'A negative gradient means the line slopes downhill from left to right.',
        },
      ],
    },
    {
      id: 'grad-ex2',
      title: 'Example 2: Read Gradient from Grid Intersections',
      prompt: 'Use the grid squares to determine the gradient of the plotted segment $AB$.',
      visual: true,
      gridConfig: {
        range: 5,
        segments: [{ x1: -2, y1: -3, x2: 4, y2: 1, color: '#3730a3' }],
        points: [
          { x: -2, y: -3, label: 'A', color: '#3730a3', dx: -12, dy: 14 },
          { x: 4, y: 1, label: 'B', color: '#e11d48', dx: 6, dy: -6 },
        ],
      },
      steps: [
        {
          algebraLines: [
            'A = (-2, -3)',
            'B = (4, 1)',
          ],
          note: 'Choose exact grid intersections so your count is exact.',
        },
        {
          algebraLines: [
            '\\text{Run} = 4 - (-2) = 6',
            '\\text{Rise} = 1 - (-3) = 4',
          ],
          note: 'From $x = -2$ to $x = 4$ is $6$ units right; from $y = -3$ to $y = 1$ is $4$ units up.',
          checkin: {
            question: 'What is the simplified gradient $m = \\frac{\\text{Rise}}{\\text{Run}}$?',
            placeholder: 'e.g. 2/3',
            answer: { type: 'number', value: 2 / 3 },
            hint: 'Simplify $\\frac{4}{6}$ by dividing top and bottom by $2$.',
          },
        },
        {
          algebraLines: [
            'm = \\frac{4}{6}',
            'm = \\frac{2}{3}',
          ],
          note: 'Leave gradients as exact simplified fractions rather than rounded decimals.',
        },
      ],
    },
  ],
  equations: [
    {
      id: 'eq-ex1',
      title: 'Example 1: Rearranging $ax + by = c$ into $y = mx + c$',
      prompt: 'Rearrange $3x + 2y = 8$ into the form $y = mx + c$, and state its gradient and $y$-intercept.',
      visual: false,
      steps: [
        {
          algebraLines: [
            '3x + 2y = 8',
            '2y = -3x + 8',
          ],
          note: 'Subtract $3x$ from both sides so the $y$-term is isolated on the left.',
        },
        {
          algebraLines: [
            'y = \\frac{-3x + 8}{2}',
            'y = -\\frac{3}{2}x + \\frac{8}{2}',
          ],
          note: 'Divide EVERY term on the right by $2$ — do not forget the constant $8$.',
          checkin: {
            question: 'What is the gradient $m$ of this line?',
            placeholder: 'e.g. -3/2',
            answer: { type: 'number', value: -1.5 },
            hint: 'Read the coefficient multiplying $x$.',
          },
        },
        {
          algebraLines: [
            'y = -\\frac{3}{2}x + 4',
            'm = -\\frac{3}{2}',
            'c = 4',
          ],
          note: 'The line slopes downhill with gradient $-\\frac{3}{2}$ and crosses the $y$-axis at $(0, 4)$.',
        },
      ],
    },
    {
      id: 'eq-ex2',
      title: 'Example 2: Derive the Equation from a Visual Graph',
      prompt: 'Read the $y$-intercept and gradient from the graph, then write its equation in the form $y = mx + c$.',
      visual: true,
      gridConfig: {
        range: 5,
        lines: [{ m: 2, c: -3, color: '#3730a3' }],
        points: [
          { x: 0, y: -3, color: '#059669' },
          { x: 2, y: 1, color: '#e11d48' },
        ],
      },
      steps: [
        {
          algebraLines: [
            '\\text{Crosses } y\\text{-axis at } (0, -3)',
            'c = -3',
          ],
          note: 'Read the value of $y$ where $x = 0$.',
        },
        {
          algebraLines: [
            '\\text{From } (0, -3) \\text{ to } (2, 1):',
            '\\text{Run} = 2 - 0 = 2',
            '\\text{Rise} = 1 - (-3) = 4',
            'm = \\frac{4}{2} = 2',
          ],
          note: 'Pick two crisp grid intersections along the line.',
          checkin: {
            question: 'Write the full equation in the form $y = mx + c$:',
            placeholder: 'y = ...',
            answer: { type: 'equation', kind: 'y', m: 2, c: -3 },
            hint: 'Substitute $m = 2$ and $c = -3$ into $y = mx + c$.',
          },
        },
        {
          algebraLines: [
            'y = mx + c',
            'y = 2x - 3',
          ],
          note: 'Quick check at $x = 2$: $y = 2(2) - 3 = 1$, matching the red point $(2, 1)$.',
        },
      ],
    },
  ],
  parallel: [
    {
      id: 'par-ex1',
      title: 'Example 1: Perpendicular Line Through a Point',
      prompt: 'Find the equation of the line perpendicular to $2x - 3y = 6$ passing through $(4, -1)$.',
      visual: false,
      steps: [
        {
          algebraLines: [
            '2x - 3y = 6',
            '-3y = -2x + 6',
            'y = \\frac{2}{3}x - 2',
            'm_1 = \\frac{2}{3}',
          ],
          note: 'Always rearrange into $y = mx + c$ before reading the gradient.',
        },
        {
          algebraLines: [
            'm_2 = -\\frac{1}{m_1}',
            'm_2 = -\\frac{3}{2}',
          ],
          note: 'Flip the fraction $\\frac{2}{3}$ to $\\frac{3}{2}$ and switch the sign from $+$ to $-$.',
          checkin: {
            question: 'Substitute $(4, -1)$ and $m_2 = -\\frac{3}{2}$ into $y = mx + c$. What is $c$?',
            placeholder: 'c = ?',
            answer: { type: 'number', value: 5 },
            hint: '$-1 = \\left(-\\frac{3}{2}\\right)(4) + c$ gives $-1 = -6 + c$.',
          },
        },
        {
          algebraLines: [
            'y = m_2 x + c',
            '-1 = \\left(-\\frac{3}{2}\\right)(4) + c',
            '-1 = -6 + c',
            'c = 5',
            'y = -\\frac{3}{2}x + 5',
          ],
          note: 'Verify: $\\left(-\\frac{3}{2}\\right)(4) + 5 = -6 + 5 = -1$.',
        },
      ],
    },
    {
      id: 'par-ex2',
      title: 'Example 2: Visual Perpendicular Bisector from Grid',
      prompt: 'Read endpoints $A$ and $B$ from the grid and find the equation of the perpendicular bisector of $AB$.',
      visual: true,
      gridConfig: {
        range: 5,
        segments: [{ x1: -2, y1: 0, x2: 4, y2: 2, color: '#3730a3' }],
        points: [
          { x: -2, y: 0, label: 'A', color: '#3730a3', dx: -10, dy: 14 },
          { x: 4, y: 2, label: 'B', color: '#3730a3', dx: 6, dy: -6 },
        ],
      },
      steps: [
        {
          algebraLines: [
            'A = (-2, 0),\\quad B = (4, 2)',
            'M = \\left(\\frac{-2 + 4}{2},\\; \\frac{0 + 2}{2}\\right)',
            'M = (1, 1)',
          ],
          note: 'The perpendicular bisector always passes through the midpoint $M$.',
        },
        {
          algebraLines: [
            'm_{AB} = \\frac{2 - 0}{4 - (-2)} = \\frac{2}{6} = \\frac{1}{3}',
            'm_{\\perp} = -3',
          ],
          note: 'Flip $\\frac{1}{3}$ to $3$ and switch $+$ to $-$.',
          checkin: {
            question: 'Using $m_{\\perp} = -3$ and $M(1, 1)$, what is the $y$-intercept $c$ of the bisector?',
            placeholder: 'c = ?',
            answer: { type: 'number', value: 4 },
            hint: 'Substitute $(1, 1)$ into $1 = -3(1) + c$.',
          },
        },
        {
          algebraLines: [
            '1 = -3(1) + c',
            '1 = -3 + c',
            'c = 4',
            'y = -3x + 4',
          ],
          note: 'Four-step CSEC recipe: Midpoint, then Gradient, then Flip & Switch, then Substitute $M$.',
        },
      ],
    },
  ],
  intersecting: [
    {
      id: 'int-ex1',
      title: 'Example 1: Intersection by Substitution',
      prompt: 'Find the point of intersection of $y = 2x - 1$ and $3x + y = 14$.',
      visual: false,
      steps: [
        {
          algebraLines: [
            '3x + y = 14',
            '3x + (2x - 1) = 14',
          ],
          note: 'Substituting $y = 2x - 1$ eliminates $y$ and leaves one equation in $x$.',
        },
        {
          algebraLines: [
            '5x - 1 = 14',
            '5x = 15',
            'x = 3',
          ],
          note: 'Collect like terms and divide both sides by $5$.',
          checkin: {
            question: 'Now substitute $x = 3$ into $y = 2x - 1$. What is $y$?',
            placeholder: 'y = ?',
            answer: { type: 'number', value: 5 },
            hint: 'Compute $2(3) - 1$.',
          },
        },
        {
          algebraLines: [
            'y = 2(3) - 1',
            'y = 6 - 1',
            'y = 5',
            '\\text{Intersection} = (3, 5)',
          ],
          note: 'Check in the second equation: $3(3) + 5 = 9 + 5 = 14$.',
        },
      ],
    },
    {
      id: 'int-ex2',
      title: 'Example 2: Read & Verify Intersection on the Grid',
      prompt: 'Read the point where $L_1$ ($y = x + 1$) and $L_2$ ($y = -2x + 4$) cross, then verify algebraically.',
      visual: true,
      gridConfig: {
        range: 5,
        lines: [
          { m: 1, c: 1, color: '#3730a3', label: 'L₁', lx: 2.5, ly: 4 },
          { m: -2, c: 4, color: '#e11d48', label: 'L₂', lx: -0.6, ly: 4 },
        ],
      },
      steps: [
        {
          algebraLines: [
            '\\text{Crossing point on grid: } (1, 2)',
          ],
          note: '$1$ unit right along $x$ and $2$ units up along $y$.',
          checkin: {
            question: 'Verify algebraically by equating $x + 1 = -2x + 4$. What is $x$?',
            placeholder: 'x = ?',
            answer: { type: 'number', value: 1 },
            hint: 'Add $2x$ to both sides: $3x + 1 = 4$.',
          },
        },
        {
          algebraLines: [
            'x + 1 = -2x + 4',
            '3x = 3',
            'x = 1',
            'y = 1 + 1 = 2',
            '\\text{Verified Point: } (1, 2)',
          ],
          note: 'Setting the two expressions for $y$ equal confirms your visual reading.',
        },
      ],
    },
  ],
};

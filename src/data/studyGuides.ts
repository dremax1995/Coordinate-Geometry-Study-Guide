export type TopicGuideKey =
  | 'overview'
  | 'distance'
  | 'gradients'
  | 'equations'
  | 'parallel'
  | 'intersecting';

export interface VideoLinkItem {
  title: string;
  channel: string;
  url: string;
  summary: string;
}

export interface StudyNoteCard {
  heading: string;
  body: string;
  bullets?: string[];
}

export interface TopicStudyGuide {
  notesTitle: string;
  notes: StudyNoteCard[];
  videos: VideoLinkItem[];
}

export const TOPIC_STUDY_GUIDES: Record<TopicGuideKey, TopicStudyGuide> = {
  overview: {
    notesTitle: 'Study Notes: Foundations of Coordinate Geometry',
    notes: [
      {
        heading: 'What Coordinate Geometry Does',
        body: 'Coordinate geometry bridges algebra and geometry by placing points on the Cartesian plane $(x, y)$, where $x$ measures horizontal position and $y$ measures vertical position from the origin $(0, 0)$.',
        bullets: [
          'Every point $(x, y)$ gives two instructions: move $x$ units across, then $y$ units up or down.',
          'A straight line is completely fixed by either two distinct points $A(x_1, y_1)$ and $B(x_2, y_2)$, or one point and a known gradient $m$.',
        ],
      },
      {
        heading: 'Exam Precision Habits',
        body: 'CSEC Paper 2 marks are most often lost through sign slips rather than difficult algebra. Always apply the Label First habit and wrap negative numbers in brackets.',
        bullets: [
          'Write $(x_1, y_1)$ and $(x_2, y_2)$ directly above given coordinates before substituting.',
          'Keep fractions exact (such as $\\frac{2}{3}$ or $-\\frac{5}{4}$) unless a question specifically asks for decimal places.',
        ],
      },
    ],
    videos: [
      {
        title: 'Coordinate Geometry Past Paper 2 CSEC Math Questions',
        channel: 'CSEC Mathematics Revision',
        url: 'https://www.youtube.com/watch?v=XEW9i5xsXuA',
        summary: 'Full CSEC Paper 2 walkthrough covering gradient, midpoint, length, and straight-line equations.',
      },
      {
        title: 'CSEC Maths — Gradient, Midpoint, Equation and Length of a Line',
        channel: 'CSEC Maths Tutorial',
        url: 'https://www.youtube.com/watch?v=hEW9HmUinu8',
        summary: 'Complete foundation lesson connecting all key straight-line formulas on the Cartesian plane.',
      },
    ],
  },
  distance: {
    notesTitle: 'Study Notes: Length & Midpoint of a Line Segment',
    notes: [
      {
        heading: 'How Length (Distance) Works',
        body: 'The length $d$ between $A(x_1, y_1)$ and $B(x_2, y_2)$ is the hypotenuse of a right-angled triangle whose legs are $\\Delta x = x_2 - x_1$ and $\\Delta y = y_2 - y_1$.',
        bullets: [
          'Formula: $d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$.',
          'Because squaring any negative number produces a positive result (for instance, $(-6)^2 = 36$), distance is always positive.',
        ],
      },
      {
        heading: 'How Midpoint Works',
        body: 'The midpoint $M$ sits exactly halfway along both the horizontal and vertical directions, so each coordinate is simply the arithmetic mean (average) of the endpoints.',
        bullets: [
          'Formula: $M = \\left(\\frac{x_1 + x_2}{2},\\; \\frac{y_1 + y_2}{2}\\right)$.',
          'Watch carefully: Distance subtracts coordinates ($x_2 - x_1$), whereas Midpoint adds coordinates ($x_1 + x_2$).',
        ],
      },
    ],
    videos: [
      {
        title: 'Midpoint and Distance Formulas Explained (CSEC Maths)',
        channel: 'EduJA',
        url: 'https://www.youtube.com/watch?v=aC5qkYouXWg',
        summary: 'Clear explanation of both midpoint and distance formulas with worked CSEC examples.',
      },
      {
        title: 'Gradient, Midpoint and Length of a Line (CXC CSEC)',
        channel: 'CXC CSEC Maths',
        url: 'https://www.youtube.com/watch?v=cSUakDddIGY',
        summary: 'Step-by-step practice solving segment lengths, midpoints, and missing endpoint coordinates.',
      },
    ],
  },
  gradients: {
    notesTitle: 'Study Notes: Gradient (Slope) & Steepness',
    notes: [
      {
        heading: 'What Gradient Means',
        body: 'The gradient $m$ measures how steeply a straight line rises or falls as you move from left to right. It is the ratio of vertical change (rise) to horizontal change (run).',
        bullets: [
          'Formula: $m = \\frac{y_2 - y_1}{x_2 - x_1}$.',
          'Positive ($m > 0$) slopes uphill ($\\nearrow$); negative ($m < 0$) slopes downhill ($\\searrow$).',
        ],
      },
      {
        heading: 'Special Cases & Collinear Points',
        body: 'Horizontal lines have zero vertical change, while vertical lines have zero horizontal change.',
        bullets: [
          'Horizontal line ($y = k$): $m = \\frac{0}{\\Delta x} = 0$.',
          'Vertical line ($x = k$): $m = \\frac{\\Delta y}{0}$ is Undefined (you cannot divide by zero).',
          'Collinear points $A, B, C$ lie on the same straight line if and only if $m_{AB} = m_{BC}$.',
        ],
      },
    ],
    videos: [
      {
        title: 'Coordinate Geometry: Gradient, Midpoint and Length',
        channel: 'Csecmath Tutor',
        url: 'https://www.youtube.com/watch?v=qwaxkoMjjns',
        summary: 'Detailed gradient calculations including negative coordinates and fractional slopes.',
      },
      {
        title: 'Gradient, Midpoint and Length of a Line (CXC CSEC)',
        channel: 'CXC CSEC Maths',
        url: 'https://www.youtube.com/watch?v=cSUakDddIGY',
        summary: 'Finding gradient from coordinates and reading rise/run directly from plotted graphs.',
      },
    ],
  },
  equations: {
    notesTitle: 'Study Notes: Understanding the Equation of a Straight Line',
    notes: [
      {
        heading: 'What an Equation of a Line Actually Means',
        body: 'The equation of a straight line is the algebraic rule that every single point $(x, y)$ sitting on that line must obey. If substituting a point’s coordinates makes both sides equal, the point lies on the line; otherwise it does not.',
        bullets: [
          'Primary CSEC form: $y = mx + c$.',
          '$m$ is the **gradient**: it tells you how much $y$ changes whenever $x$ increases by $1$ unit (controlling steepness and uphill/downhill direction).',
          '$c$ is the **$y$-intercept**: it is the $y$-value where the line crosses the vertical $y$-axis, giving the point $(0, c)$.',
        ],
      },
      {
        heading: 'Common Forms You Will Meet in CSEC',
        body: 'CSEC questions often present lines in rearranged forms. Converting them into $y = mx + c$ immediately reveals $m$ and $c$.',
        bullets: [
          'Gradient-intercept form: $y = mx + c$ — read $m$ and $c$ directly.',
          'Standard form: $ax + by = d$ — subtract $ax$, then divide every term by $b$ to isolate $y$.',
          'Point-gradient form: $y - y_1 = m(x - x_1)$ — fast when given gradient $m$ and one point $(x_1, y_1)$.',
          'Axis intercepts: set $x = 0$ to find the $y$-intercept; set $y = 0$ to find the $x$-intercept.',
        ],
      },
    ],
    videos: [
      {
        title: 'CSEC Math: How to Find the Equation of a Straight Line (Step-by-Step)',
        channel: 'CSEC Math Guide',
        url: 'https://www.youtube.com/watch?v=Eo11j3sjj-k',
        summary: 'How to write $y = mx + c$ from two points or from a gradient and one point.',
      },
      {
        title: 'Coordinate Geometry (Equation of a Line): CXC/CSEC Math',
        channel: 'CXC CSEC Math',
        url: 'https://www.youtube.com/watch?v=xWACIrvKMQc',
        summary: 'Rearranging $ax + by = c$ into $y = mx + c$ and reading intercepts for CSEC exams.',
      },
    ],
  },
  parallel: {
    notesTitle: 'Study Notes: Parallel Lines, Perpendicular Lines & Bisectors',
    notes: [
      {
        heading: 'Comparing Two Gradients',
        body: 'Once both equations are written in the form $y = mx + c$, comparing their gradients $m_1$ and $m_2$ tells you their exact geometric relationship.',
        bullets: [
          '**Parallel lines** never meet because they have the exact same steepness: $m_1 = m_2$ (with $c_1 \\neq c_2$).',
          '**Perpendicular lines** meet at $90^\\circ$. Their gradients multiply to $-1$: $m_1 \\times m_2 = -1$, or $m_2 = -\\frac{1}{m_1}$ ("Flip and Switch").',
        ],
      },
      {
        heading: 'Four-Step Perpendicular Bisector Recipe',
        body: 'A perpendicular bisector cuts a line segment $AB$ cleanly in half at a right angle ($90^\\circ$).',
        bullets: [
          '1. Find the midpoint $M$ of $AB$ using $M = \\left(\\frac{x_1+x_2}{2}, \\frac{y_1+y_2}{2}\\right)$.',
          '2. Find the gradient $m_{AB}$ of segment $AB$.',
          '3. Flip and Switch $m_{AB}$ to obtain the perpendicular gradient $m_{\\perp} = -\\frac{1}{m_{AB}}$.',
          '4. Substitute $m_{\\perp}$ and midpoint $M$ into $y = mx + c$ to solve for $c$.',
        ],
      },
    ],
    videos: [
      {
        title: 'Equation of a Line, Parallel Line and Perpendicular Bisector',
        channel: 'CSEC Coordinate Geometry',
        url: 'https://www.youtube.com/watch?v=aDBfYSV3vIg',
        summary: 'Worked CSEC examples finding parallel lines, perpendicular lines, and perpendicular bisectors.',
      },
      {
        title: 'Coordinate Geometry Past Paper 2 CSEC Math Questions',
        channel: 'CSEC Mathematics Revision',
        url: 'https://www.youtube.com/watch?v=XEW9i5xsXuA',
        summary: 'Past paper Paper 2 solutions featuring perpendicular bisector exam questions.',
      },
    ],
  },
  intersecting: {
    notesTitle: 'Study Notes: Intersecting Lines & Simultaneous Equations',
    notes: [
      {
        heading: 'Geometric Meaning of Intersection',
        body: 'Where two straight lines $L_1$ and $L_2$ cross on a graph, their shared crossing point $(x, y)$ satisfies both equations at the exact same time.',
        bullets: [
          'If $m_1 \\neq m_2$, the two lines cross at **exactly one unique point** $(x, y)$.',
          'If $m_1 = m_2$ and $c_1 \\neq c_2$, the lines are parallel and have **no intersection**.',
        ],
      },
      {
        heading: 'Solving Algebraically',
        body: 'You can find the exact intersection without guessing from a sketch by solving the two linear equations simultaneously.',
        bullets: [
          '**Equating $y$:** If both are in $y = mx + c$ form, set $m_1 x + c_1 = m_2 x + c_2$ and solve for $x$, then find $y$.',
          '**Substitution / Elimination:** Substitute an expression for $y$ (or $x$) into standard form $ax + by = d$, or add/subtract equations to eliminate one variable.',
        ],
      },
    ],
    videos: [
      {
        title: 'Straight Lines (Co-ordinate Geometry): Point of Intersection of Two Lines',
        channel: 'CSEC Straight Lines',
        url: 'https://www.youtube.com/watch?v=scWcYnfr8kI',
        summary: 'Finding the exact coordinates where two straight lines intersect using simultaneous equations.',
      },
      {
        title: 'CSEC Math: How to Find the Equation of a Straight Line (Step-by-Step)',
        channel: 'CSEC Math Guide',
        url: 'https://www.youtube.com/watch?v=Eo11j3sjj-k',
        summary: 'Connecting straight-line equations with axis and line intersections.',
      },
    ],
  },
};

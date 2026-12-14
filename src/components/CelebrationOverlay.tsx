import React, { useEffect, useRef } from 'react';
import { CheckCircle2, Rocket } from 'lucide-react';

export type CelebrationVariant =
  | 'confetti'
  | 'starburst'
  | 'rockets'
  | 'thumbsup'
  | 'stars'
  | 'symbols';

export interface CelebrationState {
  confettiTrigger: number;
  confettiCount: number;
  variant?: CelebrationVariant;
  toastMessage: string | null;
  rocketInfo: { title: string; sub: string } | null;
}

interface Props {
  state: CelebrationState;
}

interface Particle {
  kind: CelebrationVariant;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rot: number;
  vrot: number;
  life: number;
  maxLife: number;
  glyph?: string;
}

const MATH_GLYPHS = ['+', '=', 'm', 'c', '√', '⊥', '∥', '✓'];
const VARIANT_CYCLE: CelebrationVariant[] = [
  'rockets',
  'stars',
  'thumbsup',
  'confetti',
  'starburst',
  'symbols',
];

export const CelebrationOverlay: React.FC<Props> = ({ state }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animRef = useRef<number | null>(null);
  const cycleRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  useEffect(() => {
    if (state.confettiTrigger === 0) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const kind = state.variant || VARIANT_CYCLE[cycleRef.current % VARIANT_CYCLE.length];
    cycleRef.current += 1;

    const colours = ['#3730a3', '#0284c7', '#059669', '#d97706', '#e11d48', '#8b5cf6'];

    if (kind === 'confetti') {
      for (let i = 0; i < state.confettiCount; i++) {
        const life = 85 + Math.random() * 40;
        particlesRef.current.push({
          kind: 'confetti',
          x: window.innerWidth * (0.25 + Math.random() * 0.5),
          y: window.innerHeight * 0.42,
          vx: (Math.random() - 0.5) * 14,
          vy: -Math.random() * 12 - 3,
          size: 6 + Math.random() * 6,
          color: colours[Math.floor(Math.random() * colours.length)],
          rot: Math.random() * 360,
          vrot: (Math.random() - 0.5) * 12,
          life,
          maxLife: life,
        });
      }
    } else if (kind === 'starburst') {
      const origins = [
        { x: window.innerWidth * 0.35, y: window.innerHeight * 0.38 },
        { x: window.innerWidth * 0.65, y: window.innerHeight * 0.35 },
      ];
      origins.forEach((orig) => {
        for (let i = 0; i < 28; i++) {
          const angle = (Math.PI * 2 * i) / 28 + Math.random() * 0.15;
          const speed = 3.5 + Math.random() * 6.5;
          const life = 65 + Math.random() * 25;
          particlesRef.current.push({
            kind: 'starburst',
            x: orig.x,
            y: orig.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 6 + Math.random() * 5,
            color: colours[Math.floor(Math.random() * colours.length)],
            rot: 0,
            vrot: 6,
            life,
            maxLife: life,
          });
        }
      });
    } else if (kind === 'rockets') {
      // Launch 7 soaring rocket ships across the screen with golden sparks
      for (let i = 0; i < 7; i++) {
        const life = 95 + Math.random() * 25;
        particlesRef.current.push({
          kind: 'rockets',
          x: window.innerWidth * (0.12 + (i / 6) * 0.76) + (Math.random() - 0.5) * 30,
          y: window.innerHeight * 0.92 + Math.random() * 40,
          vx: (Math.random() - 0.5) * 2.2,
          vy: -7.5 - Math.random() * 4.5,
          size: 18 + Math.random() * 6,
          color: colours[i % colours.length],
          rot: (Math.random() - 0.5) * 12,
          vrot: 0,
          life,
          maxLife: life,
        });
      }
      // Accompany rockets with trailing stars
      for (let i = 0; i < 22; i++) {
        const life = 70 + Math.random() * 30;
        particlesRef.current.push({
          kind: 'stars',
          x: window.innerWidth * (0.12 + Math.random() * 0.76),
          y: window.innerHeight * (0.45 + Math.random() * 0.45),
          vx: (Math.random() - 0.5) * 3,
          vy: -2.5 - Math.random() * 3,
          size: 6 + Math.random() * 5,
          color: '#f59e0b',
          rot: Math.random() * 360,
          vrot: (Math.random() - 0.5) * 6,
          life,
          maxLife: life,
        });
      }
    } else if (kind === 'thumbsup') {
      // Pop up cheerful Thumbs Up celebration badges
      for (let i = 0; i < 12; i++) {
        const life = 85 + Math.random() * 30;
        particlesRef.current.push({
          kind: 'thumbsup',
          x: window.innerWidth * (0.15 + Math.random() * 0.7),
          y: window.innerHeight * (0.65 + Math.random() * 0.22),
          vx: (Math.random() - 0.5) * 3.5,
          vy: -4.2 - Math.random() * 3.8,
          size: 18 + Math.random() * 6,
          color: colours[i % colours.length],
          rot: (Math.random() - 0.5) * 18,
          vrot: (Math.random() - 0.5) * 1.5,
          life,
          maxLife: life,
        });
      }
    } else if (kind === 'stars') {
      // Cascading twinkling & shooting golden stars
      for (let i = 0; i < 34; i++) {
        const life = 75 + Math.random() * 35;
        particlesRef.current.push({
          kind: 'stars',
          x: window.innerWidth * (0.08 + Math.random() * 0.84),
          y: window.innerHeight * (0.18 + Math.random() * 0.45),
          vx: (Math.random() - 0.5) * 5,
          vy: -3 - Math.random() * 4,
          size: 8 + Math.random() * 8,
          color: i % 3 === 0 ? '#f59e0b' : colours[i % colours.length],
          rot: Math.random() * 360,
          vrot: (Math.random() - 0.5) * 8,
          life,
          maxLife: life,
        });
      }
    } else {
      for (let i = 0; i < 24; i++) {
        const life = 80 + Math.random() * 35;
        particlesRef.current.push({
          kind: 'symbols',
          x: window.innerWidth * (0.15 + Math.random() * 0.7),
          y: window.innerHeight * (0.65 + Math.random() * 0.25),
          vx: (Math.random() - 0.5) * 2.5,
          vy: -2.8 - Math.random() * 3.5,
          size: 18 + Math.random() * 8,
          color: colours[Math.floor(Math.random() * colours.length)],
          rot: (Math.random() - 0.5) * 20,
          vrot: (Math.random() - 0.5) * 2,
          life,
          maxLife: life,
          glyph: MATH_GLYPHS[i % MATH_GLYPHS.length],
        });
      }
    }

    const drawStar = (ctx: CanvasRenderingContext2D, r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const outerAngle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const innerAngle = outerAngle + Math.PI / 5;
        ctx.lineTo(Math.cos(outerAngle) * r, Math.sin(outerAngle) * r);
        ctx.lineTo(Math.cos(innerAngle) * (r * 0.45), Math.sin(innerAngle) * (r * 0.45));
      }
      ctx.closePath();
      ctx.fill();
    };

    const drawRocket = (ctx: CanvasRenderingContext2D, s: number, color: string) => {
      // Exhaust flame
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(-s * 0.26, s * 0.45);
      ctx.lineTo(0, s * 0.98 + Math.random() * 5);
      ctx.lineTo(s * 0.26, s * 0.45);
      ctx.closePath();
      ctx.fill();

      // Side fins
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.moveTo(-s * 0.35, s * 0.15);
      ctx.lineTo(-s * 0.62, s * 0.52);
      ctx.lineTo(-s * 0.3, s * 0.45);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(s * 0.35, s * 0.15);
      ctx.lineTo(s * 0.62, s * 0.52);
      ctx.lineTo(s * 0.3, s * 0.45);
      ctx.closePath();
      ctx.fill();

      // Body
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.75);
      ctx.quadraticCurveTo(s * 0.44, -s * 0.15, s * 0.32, s * 0.45);
      ctx.lineTo(-s * 0.32, s * 0.45);
      ctx.quadraticCurveTo(-s * 0.44, -s * 0.15, 0, -s * 0.75);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Nose cone tip
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.75);
      ctx.quadraticCurveTo(s * 0.24, -s * 0.4, s * 0.22, -s * 0.28);
      ctx.lineTo(-s * 0.22, -s * 0.28);
      ctx.quadraticCurveTo(-s * 0.24, -s * 0.4, 0, -s * 0.75);
      ctx.closePath();
      ctx.fill();

      // Window
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(0, -s * 0.02, s * 0.16, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawThumbsUpBadge = (ctx: CanvasRenderingContext2D, s: number, color: string) => {
      // Halo disc
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, s, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Crisp vector thumbs-up icon inside disc
      ctx.fillStyle = '#ffffff';
      // Cuff
      ctx.fillRect(-s * 0.48, -s * 0.08, s * 0.24, s * 0.5);
      // Hand & thumb
      ctx.beginPath();
      ctx.moveTo(-s * 0.18, s * 0.4);
      ctx.lineTo(s * 0.32, s * 0.4);
      ctx.quadraticCurveTo(s * 0.48, s * 0.38, s * 0.48, s * 0.18);
      ctx.lineTo(s * 0.44, -s * 0.08);
      ctx.quadraticCurveTo(s * 0.42, -s * 0.18, s * 0.16, -s * 0.18);
      ctx.lineTo(s * 0.22, -s * 0.46);
      ctx.quadraticCurveTo(s * 0.22, -s * 0.62, s * 0.06, -s * 0.6);
      ctx.lineTo(-s * 0.18, -s * 0.1);
      ctx.closePath();
      ctx.fill();
    };

    const tick = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particlesRef.current = particlesRef.current.filter((p) => p.life > 0);
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.kind === 'confetti') p.vy += 0.32;
        else if (p.kind === 'starburst') {
          p.vx *= 0.96;
          p.vy = p.vy * 0.96 + 0.08;
        } else if (p.kind === 'stars') {
          p.vy += 0.08;
        }
        p.rot += p.vrot;
        p.life -= 1;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.55)));
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        if (p.kind === 'confetti') {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        } else if (p.kind === 'starburst' || p.kind === 'stars') {
          drawStar(ctx, p.size);
        } else if (p.kind === 'rockets') {
          drawRocket(ctx, p.size, p.color);
        } else if (p.kind === 'thumbsup') {
          drawThumbsUpBadge(ctx, p.size, p.color);
        } else {
          ctx.font = `700 ${Math.round(p.size)}px 'Plus Jakarta Sans', sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(p.glyph || '✓', 0, 0);
        }
        ctx.restore();
      }
      if (particlesRef.current.length > 0) {
        animRef.current = requestAnimationFrame(tick);
      } else {
        animRef.current = null;
      }
    };

    if (!animRef.current) {
      animRef.current = requestAnimationFrame(tick);
    }
  }, [state.confettiTrigger, state.confettiCount, state.variant]);

  useEffect(() => {
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-50"
        aria-hidden="true"
      />

      {state.rocketInfo && (
        <div
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4"
          role="status"
          aria-live="polite"
        >
          <div className="rounded-2xl border border-indigo-400/40 bg-gradient-to-br from-indigo-950 via-indigo-800 to-sky-700 px-8 py-6 text-center text-white shadow-2xl">
            <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-white/15 animate-rocket">
              <Rocket className="h-8 w-8 text-amber-300" />
            </div>
            <h3 className="text-xl font-bold tracking-tight">{state.rocketInfo.title}</h3>
            <p className="mt-1 text-sm text-indigo-100">{state.rocketInfo.sub}</p>
          </div>
        </div>
      )}

      {state.toastMessage && (
        <div
          className="pointer-events-none fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-lg border border-emerald-700 bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-lg"
          role="status"
          aria-live="polite"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{state.toastMessage}</span>
        </div>
      )}
    </>
  );
};

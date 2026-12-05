import { useEffect, useRef } from 'react';

interface CelebrationOverlayProps {
  triggerKey: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotSpeed: number;
  alpha: number;
  kind: 'brush' | 'palette' | 'star' | 'splash';
  color: string;
}

const SPLASH_COLORS = ['#E86E2A', '#3D8C40', '#1E2C5E', '#D4A338', '#B83A32', '#64859A'];

function drawBrush(ctx: CanvasRenderingContext2D, size: number, color: string) {
  ctx.save();
  ctx.fillStyle = '#8C5B32';
  ctx.fillRect(-size * 0.1, -size * 0.45, size * 0.2, size * 0.65);
  ctx.fillStyle = '#C9B37E';
  ctx.fillRect(-size * 0.14, size * 0.16, size * 0.28, size * 0.14);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-size * 0.16, size * 0.3);
  ctx.quadraticCurveTo(0, size * 0.72, size * 0.16, size * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPalette(ctx: CanvasRenderingContext2D, size: number) {
  ctx.save();
  ctx.fillStyle = '#DFC496';
  ctx.strokeStyle = '#6E5A3E';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.5, size * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const dots = [
    { x: -0.22, y: -0.1, c: '#E86E2A' },
    { x: 0.02, y: -0.2, c: '#1E2C5E' },
    { x: 0.24, y: -0.08, c: '#3D8C40' },
    { x: 0.14, y: 0.16, c: '#D4A338' }
  ];
  dots.forEach((d) => {
    ctx.fillStyle = d.c;
    ctx.beginPath();
    ctx.arc(d.x * size, d.y * size, size * 0.09, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawStar(ctx: CanvasRenderingContext2D, size: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const outerAngle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
    const innerAngle = outerAngle + Math.PI / 5;
    const rOuter = size * 0.48;
    const rInner = size * 0.2;
    if (i === 0) ctx.moveTo(Math.cos(outerAngle) * rOuter, Math.sin(outerAngle) * rOuter);
    else ctx.lineTo(Math.cos(outerAngle) * rOuter, Math.sin(outerAngle) * rOuter);
    ctx.lineTo(Math.cos(innerAngle) * rInner, Math.sin(innerAngle) * rInner);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSplash(ctx: CanvasRenderingContext2D, size: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.28, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * size * 0.36, Math.sin(a) * size * 0.36, size * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function CelebrationOverlay({ triggerKey }: CelebrationOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (triggerKey <= 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const kinds: Particle['kind'][] = ['brush', 'palette', 'star', 'splash'];
    const particles: Particle[] = Array.from({ length: 70 }, (_, idx) => ({
      x: Math.random() * canvas.width,
      y: -30 - Math.random() * 260,
      vx: (Math.random() - 0.5) * 2.6,
      vy: 2.3 + Math.random() * 3.8,
      size: 20 + Math.random() * 18,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.08,
      alpha: 1,
      kind: kinds[idx % kinds.length],
      color: SPLASH_COLORS[idx % SPLASH_COLORS.length]
    }));

    let rafId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotSpeed;
        if (p.y > canvas.height * 0.78) {
          p.alpha = Math.max(0, p.alpha - 0.025);
        }
        if (p.alpha > 0 && p.y < canvas.height + 60) {
          alive++;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          if (p.kind === 'brush') drawBrush(ctx, p.size, p.color);
          else if (p.kind === 'palette') drawPalette(ctx, p.size);
          else if (p.kind === 'star') drawStar(ctx, p.size, p.color);
          else drawSplash(ctx, p.size, p.color);
          ctx.restore();
        }
      }
      if (alive > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [triggerKey]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="celebration-canvas"
      className="fixed inset-0 pointer-events-none z-50"
      aria-hidden="true"
    />
  );
}

import React, { useEffect, useRef } from 'react';

interface SnowflakeParticle {
  layer: 0 | 1 | 2;
  // 0: far slow micro snow
  // 1: mid gentle swaying crisp/soft snowflakes
  // 2: near soft-focus bokeh snow orbs
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftX: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  breatheFreq: number;
  breathePhase: number;
  rotation: number;
  rotSpeed: number;
  crisp: boolean;
  alpha: number;
}

interface CornerCrystal {
  id: string;
  className: string;
  size: number;
  opacity: number;
  durationSec: number;
  reverse?: boolean;
}

const CORNER_CRYSTALS: readonly CornerCrystal[] = [
  {
    id: 'tl',
    className: 'snow-crystal snow-crystal--tl',
    size: 56,
    opacity: 0.12,
    durationSec: 54,
  },
  {
    id: 'tr',
    className: 'snow-crystal snow-crystal--tr',
    size: 44,
    opacity: 0.1,
    durationSec: 46,
    reverse: true,
  },
  {
    id: 'ml',
    className: 'snow-crystal snow-crystal--ml',
    size: 38,
    opacity: 0.09,
    durationSec: 62,
    reverse: true,
  },
  {
    id: 'mr',
    className: 'snow-crystal snow-crystal--mr',
    size: 48,
    opacity: 0.11,
    durationSec: 58,
  },
  {
    id: 'bl',
    className: 'snow-crystal snow-crystal--bl',
    size: 50,
    opacity: 0.1,
    durationSec: 68,
  },
  {
    id: 'br',
    className: 'snow-crystal snow-crystal--br',
    size: 54,
    opacity: 0.11,
    durationSec: 60,
    reverse: true,
  },
];

function createParticles(width: number, height: number): SnowflakeParticle[] {
  const isCompact = width < 480;
  const farCount = isCompact ? 46 : 70;
  const midCount = isCompact ? 40 : 62;
  const bokehCount = isCompact ? 9 : 14;

  const list: SnowflakeParticle[] = [];

  // Layer 0: Far tiny slow micro snow
  for (let i = 0; i < farCount; i += 1) {
    list.push({
      layer: 0,
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.65 + Math.random() * 0.8,
      speedY: 10 + Math.random() * 12,
      driftX: -3.5 + Math.random() * 7,
      swayAmp: 3 + Math.random() * 5,
      swayFreq: 0.35 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
      breatheFreq: 0.8 + Math.random() * 0.7,
      breathePhase: Math.random() * Math.PI * 2,
      rotation: 0,
      rotSpeed: 0,
      crisp: false,
      alpha: 0.17 + Math.random() * 0.22,
    });
  }

  // Layer 1: Mid gentle swaying snowflakes (mix of crisp small micro-crystals & soft flakes)
  for (let i = 0; i < midCount; i += 1) {
    const crisp = i % 2 === 0;
    list.push({
      layer: 1,
      x: Math.random() * width,
      y: Math.random() * height,
      radius: crisp ? 1.5 + Math.random() * 1.9 : 1.7 + Math.random() * 1.4,
      speedY: 22 + Math.random() * 18,
      driftX: -6 + Math.random() * 12,
      swayAmp: 11 + Math.random() * 14,
      swayFreq: 0.6 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      breatheFreq: 1.1 + Math.random() * 1.2,
      breathePhase: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI,
      rotSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.25 + Math.random() * 0.4),
      crisp,
      alpha: crisp ? 0.44 + Math.random() * 0.36 : 0.34 + Math.random() * 0.28,
    });
  }

  // Layer 2: Near soft-focus cinematic bokeh snow orbs
  for (let i = 0; i < bokehCount; i += 1) {
    list.push({
      layer: 2,
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 6.5 + Math.random() * 7.5,
      speedY: 34 + Math.random() * 22,
      driftX: -9 + Math.random() * 18,
      swayAmp: 17 + Math.random() * 16,
      swayFreq: 0.48 + Math.random() * 0.4,
      phase: Math.random() * Math.PI * 2,
      breatheFreq: 0.6 + Math.random() * 0.6,
      breathePhase: Math.random() * Math.PI * 2,
      rotation: 0,
      rotSpeed: 0,
      crisp: false,
      alpha: 0.12 + Math.random() * 0.13,
    });
  }

  return list;
}

function drawCrispSnowflake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
  alpha: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  ctx.fillStyle = `rgba(255, 253, 248, ${Math.min(1, alpha * 1.08)})`;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(0.65, r * 0.38), 0, Math.PI * 2);
  ctx.fill();

  if (r >= 2.0) {
    ctx.strokeStyle = `rgba(244, 248, 255, ${alpha * 0.85})`;
    ctx.lineWidth = r > 2.8 ? 0.85 : 0.7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let k = 0; k < 3; k += 1) {
      const angle = (k * Math.PI) / 3;
      const dx = Math.cos(angle) * r;
      const dy = Math.sin(angle) * r;
      ctx.moveTo(-dx, -dy);
      ctx.lineTo(dx, dy);
    }
    ctx.stroke();
  } else {
    ctx.fillStyle = `rgba(232, 240, 255, ${alpha * 0.42})`;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

const GeometricSnowflakeSvg: React.FC<{ size: number }> = ({ size }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {[0, 60, 120, 180, 240, 300].map((deg) => (
      <g key={deg} transform={`rotate(${deg} 32 32)`}>
        <line x1="32" y1="32" x2="32" y2="5" />
        <polyline points="27.5,14 32,10 36.5,14" />
        <polyline points="28.5,21.5 32,18.5 35.5,21.5" />
      </g>
    ))}
    <polygon points="32,25.5 37.6,28.75 37.6,35.25 32,38.5 26.4,35.25 26.4,28.75" />
    <circle cx="32" cy="32" r="2.2" fill="currentColor" stroke="none" />
  </svg>
);

export const SnowfallCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles: SnowflakeParticle[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = createParticles(width, height);
    };

    resize();

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    const speedScale = reducedMotion ? 0.3 : 1;

    const renderFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt * speedScale;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.y += p.speedY * dt * speedScale;
        p.x += p.driftX * dt * speedScale;
        p.rotation += p.rotSpeed * dt * speedScale;

        const swayX =
          p.x + Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp;

        const pad = p.radius * 2 + 12;
        if (p.y > height + pad) {
          p.y = -pad;
          p.x = Math.random() * width;
        }
        if (p.x < -pad - 24) {
          p.x = width + pad;
        } else if (p.x > width + pad + 24) {
          p.x = -pad;
        }

        if (p.layer === 2) {
          // Near soft-focus bokeh orb
          const grad = ctx.createRadialGradient(
            swayX,
            p.y,
            0,
            swayX,
            p.y,
            p.radius
          );
          grad.addColorStop(0, `rgba(255, 251, 244, ${p.alpha})`);
          grad.addColorStop(0.45, `rgba(235, 241, 255, ${p.alpha * 0.62})`);
          grad.addColorStop(1, 'rgba(235, 241, 255, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(swayX, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.layer === 1) {
          const breathe =
            0.74 + 0.26 * Math.sin(elapsed * p.breatheFreq + p.breathePhase);
          if (p.crisp) {
            drawCrispSnowflake(
              ctx,
              swayX,
              p.y,
              p.radius,
              p.rotation,
              p.alpha * breathe
            );
          } else {
            const grad = ctx.createRadialGradient(
              swayX,
              p.y,
              0,
              swayX,
              p.y,
              p.radius * 1.4
            );
            grad.addColorStop(0, `rgba(250, 248, 243, ${p.alpha * breathe})`);
            grad.addColorStop(
              0.62,
              `rgba(232, 238, 248, ${p.alpha * breathe * 0.48})`
            );
            grad.addColorStop(1, 'rgba(232, 238, 248, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(swayX, p.y, p.radius * 1.4, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          // Far micro particle
          ctx.fillStyle = `rgba(238, 242, 250, ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(swayX, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(rafId);
      } else {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <div className="snow-backdrop" aria-hidden="true">
      <canvas ref={canvasRef} className="snow-canvas" />

      <div className="snow-crystals">
        {CORNER_CRYSTALS.map((crystal) => (
          <div
            key={crystal.id}
            className={`${crystal.className} ${
              crystal.reverse ? 'is-reverse' : ''
            }`}
            style={{
              opacity: crystal.opacity,
              animationDuration: `${crystal.durationSec}s`,
            }}
          >
            <GeometricSnowflakeSvg size={crystal.size} />
          </div>
        ))}
      </div>
    </div>
  );
};

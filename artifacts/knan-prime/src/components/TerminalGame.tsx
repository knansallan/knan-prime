import { useRef, useEffect, useCallback } from 'react';

interface TerminalGameProps {
  isVisible: boolean;
}

const GROUND_HEIGHT = 20;
const RUNNER_WIDTH = 18;
const RUNNER_HEIGHT = 26;
const RUNNER_X = 60;
const GRAVITY = 0.65;
const JUMP_VEL = -11;
const BASE_SPEED = 4.5;
const CANVAS_H = 130;

interface Obstacle {
  x: number;
  width: number;
  height: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

interface GS {
  runnerY: number;
  runnerVY: number;
  obstacles: Obstacle[];
  particles: Particle[];
  score: number;
  speed: number;
  state: 'playing' | 'dead';
  frame: number;
  nextObs: number;
}

function createGame(canvasW: number): GS {
  return {
    runnerY: canvasW > 0 ? CANVAS_H - GROUND_HEIGHT - RUNNER_HEIGHT : 80,
    runnerVY: 0,
    obstacles: [],
    particles: [],
    score: 0,
    speed: BASE_SPEED,
    state: 'playing',
    frame: 0,
    nextObs: canvasW + 180 + Math.random() * 120,
  };
}

export function TerminalGame({ isVisible }: TerminalGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gsRef = useRef<GS | null>(null);
  const rafRef = useRef<number>(0);
  const wrapRef = useRef<HTMLDivElement>(null);

  const groundY = useCallback(() => CANVAS_H - GROUND_HEIGHT - RUNNER_HEIGHT, []);

  const jump = useCallback(() => {
    const gs = gsRef.current;
    const canvas = canvasRef.current;
    if (!gs || !canvas) return;
    if (gs.state === 'dead') {
      gsRef.current = createGame(canvas.width);
      return;
    }
    if (gs.runnerY >= groundY() - 2) {
      gs.runnerVY = JUMP_VEL;
    }
  }, [groundY]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const gs = gsRef.current;
    if (!gs) return;

    const W = canvas.width;
    const H = CANVAS_H;
    const gY = groundY();

    // Background
    ctx.fillStyle = '#060606';
    ctx.fillRect(0, 0, W, H);

    // Scanlines
    ctx.globalAlpha = 0.025;
    ctx.fillStyle = '#000';
    for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 2);
    ctx.globalAlpha = 1;

    if (gs.state === 'playing') {
      gs.frame++;
      gs.score++;
      gs.speed = BASE_SPEED + gs.frame * 0.005;

      // Physics
      gs.runnerVY += GRAVITY;
      gs.runnerY += gs.runnerVY;
      if (gs.runnerY >= gY) {
        gs.runnerY = gY;
        gs.runnerVY = 0;
      }

      // Spawn obstacles
      const lastX = gs.obstacles.length > 0
        ? gs.obstacles[gs.obstacles.length - 1].x
        : -999;

      if (lastX < gs.nextObs - (W - gs.nextObs)) {
        const h = 28 + Math.floor(Math.random() * 38);
        gs.obstacles.push({ x: W + 10, width: 18 + Math.floor(Math.random() * 10), height: h });
        gs.nextObs = W + 160 + Math.random() * 200;
      }

      // Move obstacles
      gs.obstacles = gs.obstacles.filter(o => o.x + o.width > -10);
      for (const obs of gs.obstacles) obs.x -= gs.speed;

      // Collision
      for (const obs of gs.obstacles) {
        const obsTop = H - GROUND_HEIGHT - obs.height;
        const rL = RUNNER_X + 3;
        const rR = RUNNER_X + RUNNER_WIDTH - 3;
        const rT = gs.runnerY + 3;
        const rB = gs.runnerY + RUNNER_HEIGHT - 2;
        if (rR > obs.x && rL < obs.x + obs.width && rB > obsTop) {
          gs.state = 'dead';
          const cx = RUNNER_X + RUNNER_WIDTH / 2;
          const cy = gs.runnerY + RUNNER_HEIGHT / 2;
          for (let i = 0; i < 20; i++) {
            const a = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.8;
            const sp = 2.5 + Math.random() * 4.5;
            gs.particles.push({
              x: cx, y: cy,
              vx: Math.cos(a) * sp,
              vy: Math.sin(a) * sp - 1.5,
              life: 40, maxLife: 40,
              color: i % 2 === 0 ? '#00ff41' : '#ff4400',
            });
          }
          break;
        }
      }
    }

    // Ground line
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = '#00ff41';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, H - GROUND_HEIGHT);
    ctx.lineTo(W, H - GROUND_HEIGHT);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Obstacles
    for (const obs of gs.obstacles) {
      const obsTop = H - GROUND_HEIGHT - obs.height;
      ctx.fillStyle = '#cc2200';
      ctx.shadowColor = '#ff4400';
      ctx.shadowBlur = 10;
      ctx.fillRect(obs.x, obsTop, obs.width, obs.height);

      // Danger stripe
      ctx.fillStyle = 'rgba(255,100,0,0.2)';
      for (let y = obsTop; y < H - GROUND_HEIGHT; y += 8) {
        ctx.fillRect(obs.x, y, obs.width, 4);
      }
      ctx.shadowBlur = 0;
    }

    // Runner
    if (gs.state === 'playing') {
      ctx.shadowColor = '#00ff41';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#00ff41';
      ctx.fillRect(RUNNER_X, gs.runnerY, RUNNER_WIDTH, RUNNER_HEIGHT);
      ctx.fillStyle = '#000';
      ctx.fillRect(RUNNER_X + RUNNER_WIDTH - 7, gs.runnerY + 6, 3, 3);
      ctx.shadowBlur = 0;
    }

    // Particles
    gs.particles = gs.particles.filter(p => p.life > 0);
    for (const p of gs.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.25;
      p.life--;
      ctx.globalAlpha = p.life / p.maxLife;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 5;
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    // HUD
    ctx.fillStyle = '#00ff41';
    ctx.font = `bold 12px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'left';
    ctx.fillText(`${gs.score}`, 8, 16);

    ctx.fillStyle = '#333';
    ctx.font = `10px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'right';
    ctx.fillText(`×${gs.speed.toFixed(1)}`, W - 8, 16);
    ctx.textAlign = 'left';

    // Game over
    if (gs.state === 'dead' && gs.particles.length === 0) {
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = '#ff3333';
      ctx.shadowColor = '#ff3333';
      ctx.shadowBlur = 20;
      ctx.font = `bold 20px 'JetBrains Mono', monospace`;
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', W / 2, H / 2 - 10);

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#00ff41';
      ctx.font = `11px 'JetBrains Mono', monospace`;
      ctx.fillText(`SCORE: ${gs.score}`, W / 2, H / 2 + 8);

      ctx.fillStyle = '#444';
      ctx.font = `9px 'JetBrains Mono', monospace`;
      ctx.fillText('TAP TO RESTART', W / 2, H / 2 + 24);
      ctx.textAlign = 'left';
    }

    rafRef.current = requestAnimationFrame(draw);
  }, [groundY]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    if (isVisible) {
      canvas.width = wrap.clientWidth || 360;
      canvas.height = CANVAS_H;
      gsRef.current = createGame(canvas.width);
      rafRef.current = requestAnimationFrame(draw);
    } else {
      cancelAnimationFrame(rafRef.current);
      gsRef.current = null;
    }

    return () => cancelAnimationFrame(rafRef.current);
  }, [isVisible, draw]);

  // Handle canvas resize
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ro = new ResizeObserver(() => {
      if (isVisible) {
        canvas.width = wrap.clientWidth;
        canvas.height = CANVAS_H;
      }
    });
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [isVisible]);

  return (
    <div
      ref={wrapRef}
      className="terminal-game"
      style={{
        height: isVisible ? `${CANVAS_H}px` : '0px',
        opacity: isVisible ? 1 : 0,
      }}
      onClick={jump}
      onTouchStart={(e) => { e.preventDefault(); jump(); }}
    >
      <canvas
        ref={canvasRef}
        style={{ display: 'block', width: '100%', height: `${CANVAS_H}px` }}
      />
    </div>
  );
}

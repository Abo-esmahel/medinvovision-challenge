import { useEffect, useRef } from 'react';

/**
 * خلفية Canvas 2D متعددة الطبقات:
 *  - طبقات عمق (بعيد/متوسط/قريب) بحركة مختلفة وParallax محسوب.
 *  - عقد مترابطة، مدارات بطيئة، ونبضات ضوئية في نقاط محددة.
 *  - تفاعل ناعم مع المؤشر، وانتقال هادئ بين حالتي الرئيسية والتحدي.
 *  - إيقاف كامل عند تقليل الحركة أو إخفاء التبويب، وتنظيف كل المستمعات.
 */

const TAU = Math.PI * 2;

const COLORS = [
  { dot: [36, 216, 210], line: '13, 178, 183' },
  { dot: [72, 182, 230], line: '38, 146, 196' },
  { dot: [168, 107, 255], line: '224, 45, 255' },
];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function mulberry32(seed) {
  let state = seed >>> 0;
  return function random() {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeNode(random, width, height, depth, colorIndex) {
  return {
    x: random() * width,
    y: random() * height,
    vx: (random() - 0.5) * 9 * depth,
    vy: (random() - 0.5) * 9 * depth,
    r: 0.8 + random() * 1.5 * depth,
    alpha: 0.3 + random() * 0.45,
    colorIndex,
    depth,
    ox: 0,
    oy: 0,
  };
}

function buildScene(width, height) {
  // بذرة ثابتة: التكوين نفسه عند كل تحميل وعند تغيير الحجم.
  const random = mulberry32(20261219);
  const area = width * height;

  const far = [];
  const mid = [];
  const near = [];

  const farCount = clamp(Math.round(area / 42000), 10, 26);
  const midCount = clamp(Math.round(area / 20000), 22, 58);
  const nearCount = clamp(Math.round(area / 90000), 6, 16);

  for (let i = 0; i < farCount; i += 1) far.push(makeNode(random, width, height, 0.45, 1));
  for (let i = 0; i < midCount; i += 1) mid.push(makeNode(random, width, height, 1, i % COLORS.length));
  for (let i = 0; i < nearCount; i += 1) near.push(makeNode(random, width, height, 1.7, i % 2));

  const beacons = [
    { x: width * 0.24, y: height * 0.32, phase: 0, color: 0 },
    { x: width * 0.76, y: height * 0.26, phase: 0.36, color: 1 },
    { x: width * 0.6, y: height * 0.8, phase: 0.68, color: 2 },
  ];

  return {
    far,
    mid,
    near,
    beacons,
    linkDist: clamp(Math.min(width, height) * 0.17, 100, 165),
    orbitR: Math.min(width, height) * 0.42,
  };
}

export default function ParticleField({ className = '', mode = 'home' }) {
  const canvasRef = useRef(null);
  const modeRef = useRef(mode);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    const pointer = { x: 0, y: 0, sx: 0, sy: 0, active: false, alpha: 0 };
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let width = 0;
    let height = 0;
    let scene = buildScene(1, 1);
    let reducedMotion = motionQuery.matches;
    let running = false;
    let rafId = null;
    let lastTime = null;
    let elapsed = 0;
    let blend = modeRef.current === 'challenge' ? 1 : 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene = buildScene(width, height);
      pointer.sx = pointer.x = width / 2;
      pointer.sy = pointer.y = height / 2;
    };

    const rgba = (rgb, alpha) => `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;

    const moveLayer = (nodes, dt, ease, repel, attract) => {
      const px = (pointer.sx - width / 2) * -0.018;
      const py = (pointer.sy - height / 2) * -0.018;

      for (const n of nodes) {
        if (dt) {
          n.x += n.vx * dt;
          n.y += n.vy * dt;
          if (n.x < -30) n.x = width + 30;
          if (n.x > width + 30) n.x = -30;
          if (n.y < -30) n.y = height + 30;
          if (n.y > height + 30) n.y = -30;
        }

        let tx = px * n.depth;
        let ty = py * n.depth;

        if (pointer.alpha > 0.01) {
          const dx = n.x - pointer.sx;
          const dy = n.y - pointer.sy;
          const distance = Math.sqrt(dx * dx + dy * dy) || 1;

          if (repel && distance < 150) {
            const force = (1 - distance / 150) ** 2 * 26 * n.depth;
            tx += (dx / distance) * force;
            ty += (dy / distance) * force;
          }
          if (attract && distance < 230) {
            const force = (1 - distance / 230) ** 2 * 9 * n.depth;
            tx -= (dx / distance) * force;
            ty -= (dy / distance) * force;
          }
        }

        n.ox += (tx - n.ox) * ease;
        n.oy += (ty - n.oy) * ease;
      }
    };

    const drawOrbits = () => {
      const alpha = 0.045 + blend * 0.035;
      const cx = width * 0.5;
      const cy = height * 0.48;
      const base = scene.orbitR;
      const rotation = elapsed * 0.025;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.lineWidth = 1;

      const rings = [
        { r: base, color: COLORS[0].dot, squash: 0.62, tilt: rotation },
        { r: base * 0.74, color: COLORS[1].dot, squash: 0.78, tilt: -rotation * 0.7 + 0.9 },
        { r: base * 1.18, color: COLORS[2].dot, squash: 0.55, tilt: rotation * 0.45 - 0.5 },
      ];

      for (const ring of rings) {
        ctx.save();
        ctx.rotate(ring.tilt);
        ctx.scale(1, ring.squash);
        ctx.setLineDash([2, 12]);
        ctx.strokeStyle = rgba(ring.color, alpha);
        ctx.beginPath();
        ctx.arc(0, 0, ring.r, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      ctx.restore();
    };

    const drawBeacons = () => {
      const pulseAlpha = 0.17 - blend * 0.07;
      const maxR = Math.min(width, height) * 0.15;

      for (const beacon of scene.beacons) {
        const progress = (elapsed * 0.13 + beacon.phase) % 1;
        const radius = 5 + progress * maxR;
        const opacity = (1 - progress) ** 2 * pulseAlpha;
        const color = COLORS[beacon.color].dot;

        ctx.strokeStyle = rgba(color, opacity);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(beacon.x, beacon.y, radius, 0, TAU);
        ctx.stroke();

        ctx.fillStyle = rgba(color, opacity * 2.6);
        ctx.beginPath();
        ctx.arc(beacon.x, beacon.y, 2, 0, TAU);
        ctx.fill();
      }
    };

    const drawLinks = (alphaScale) => {
      const nodes = scene.mid;
      const maxDistance = scene.linkDist;
      const maxSq = maxDistance * maxDistance;
      const alphaBase = (0.11 - blend * 0.03) * alphaScale;

      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        const ax = a.x + a.ox;
        const ay = a.y + a.oy;
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = ax - (b.x + b.ox);
          const dy = ay - (b.y + b.oy);
          const distanceSq = dx * dx + dy * dy;
          if (distanceSq < maxSq) {
            const alpha = (1 - Math.sqrt(distanceSq) / maxDistance) * alphaBase;
            ctx.strokeStyle = `rgba(${a.colorIndex === b.colorIndex ? COLORS[a.colorIndex].line : '13, 178, 183'}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(b.x + b.ox, b.y + b.oy);
            ctx.stroke();
          }
        }
      }
    };

    const drawNodes = () => {
      for (const layer of [scene.far, scene.mid, scene.near]) {
        for (const n of layer) {
          const color = COLORS[n.colorIndex].dot;
          ctx.fillStyle = rgba(color, n.alpha * (layer === scene.far ? 0.55 : 1));
          ctx.beginPath();
          ctx.arc(n.x + n.ox, n.y + n.oy, n.r, 0, TAU);
          ctx.fill();
        }
      }
    };

    const drawPointerLinks = () => {
      if (pointer.alpha < 0.02) return;
      ctx.lineWidth = 1;
      for (const n of scene.mid) {
        const dx = n.x + n.ox - pointer.sx;
        const dy = n.y + n.oy - pointer.sy;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 190) {
          const alpha = (1 - distance / 190) * 0.15 * pointer.alpha;
          ctx.strokeStyle = `rgba(13, 178, 183, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(pointer.sx, pointer.sy);
          ctx.lineTo(n.x + n.ox, n.y + n.oy);
          ctx.stroke();
        }
      }
    };

    const drawFrame = (dt) => {
      const target = modeRef.current === 'challenge' ? 1 : 0;
      blend += (target - blend) * (dt ? 1 - Math.exp(-dt * 2.6) : 1);

      const ease = dt ? 1 - Math.exp(-dt * 5) : 1;
      const pointerEase = dt ? 1 - Math.exp(-dt * 6) : 1;
      pointer.sx += (pointer.x - pointer.sx) * pointerEase;
      pointer.sy += (pointer.y - pointer.sy) * pointerEase;
      pointer.alpha += ((pointer.active ? 1 : 0) - pointer.alpha) * (dt ? 1 - Math.exp(-dt * 4) : 1);

      ctx.clearRect(0, 0, width, height);

      moveLayer(scene.far, dt, ease * 0.6, false, false);
      moveLayer(scene.mid, dt, ease, true, false);
      moveLayer(scene.near, dt, ease, false, true);

      drawOrbits();
      drawLinks(1);
      drawPointerLinks();
      drawBeacons();
      drawNodes();
    };

    const frame = (time) => {
      if (!running) return;
      const dt = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;
      elapsed += dt;
      drawFrame(dt);
      rafId = window.requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || reducedMotion || document.hidden) return;
      running = true;
      lastTime = null;
      rafId = window.requestAnimationFrame(frame);
    };

    const stop = () => {
      running = false;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      rafId = null;
      lastTime = null;
    };

    const renderStatic = () => {
      stop();
      resize();
      drawFrame(0);
    };

    const handleVisibility = () => {
      if (document.hidden) stop();
      else if (!reducedMotion) start();
    };

    const handleMotion = (event) => {
      reducedMotion = event.matches;
      if (reducedMotion) renderStatic();
      else {
        resize();
        start();
      }
    };

    const handlePointer = (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    };
    const handlePointerLeave = () => { pointer.active = false; };

    resize();
    if (reducedMotion) drawFrame(0);
    else start();

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointer, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    document.addEventListener('visibilitychange', handleVisibility);
    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', handleMotion);
    } else if (typeof motionQuery.addListener === 'function') {
      motionQuery.addListener(handleMotion);
    }

    return () => {
      stop();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointer);
      window.removeEventListener('pointerleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (typeof motionQuery.removeEventListener === 'function') {
        motionQuery.removeEventListener('change', handleMotion);
      } else if (typeof motionQuery.removeListener === 'function') {
        motionQuery.removeListener(handleMotion);
      }
    };
  }, []);

  return (
    <div className={`particle-field ${className}`.trim()} aria-hidden="true">
      <canvas ref={canvasRef} className="particle-field__canvas" />
      <div className="particle-field__vignette" />
    </div>
  );
}

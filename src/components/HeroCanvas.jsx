import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

export default function HeroCanvas() {
  const canvasRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = { x: -9999, y: -9999, active: false };
    const spacing = 42;
    let points = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      points = [];
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      const offsetX = (width - (cols - 1) * spacing) / 2;
      const offsetY = (height - (rows - 1) * spacing) / 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const baseX = offsetX + c * spacing;
          const baseY = offsetY + r * spacing;
          points.push({ baseX, baseY, x: baseX, y: baseY });
        }
      }
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        ctx.fillStyle = 'rgba(244, 241, 234, 0.14)';
        ctx.beginPath();
        ctx.arc(p.baseX, p.baseY, 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const render = (time) => {
      ctx.clearRect(0, 0, width, height);
      const t = time * 0.0007;
      const radius = 145;

      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const wave = Math.sin(p.baseX * 0.012 + t) * Math.cos(p.baseY * 0.012 - t) * 4.5;

        let targetX = p.baseX;
        let targetY = p.baseY + wave;
        let influence = 0;

        if (pointer.active) {
          const dx = p.baseX - pointer.x;
          const dy = p.baseY - pointer.y;
          const dist = Math.hypot(dx, dy);

          if (dist < radius && dist > 0.001) {
            influence = 1 - dist / radius;
            const push = influence * influence * 22;
            targetX += (dx / dist) * push;
            targetY += (dy / dist) * push;
          }
        }

        p.x += (targetX - p.x) * 0.12;
        p.y += (targetY - p.y) * 0.12;

        if (influence > 0.08) {
          ctx.fillStyle = `rgba(210, 255, 0, ${0.18 + influence * 0.72})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.2 + influence * 2.1, 0, Math.PI * 2);
          ctx.fill();

          if (influence > 0.42) {
            ctx.strokeStyle = `rgba(210, 255, 0, ${influence * 0.18})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        } else {
          ctx.fillStyle = 'rgba(244, 241, 234, 0.13)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animationId = requestAnimationFrame(render);
    };

    const handlePointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.x >= 0 && pointer.x <= rect.width && pointer.y >= 0 && pointer.y <= rect.height;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    resize();
    window.addEventListener('resize', resize);

    if (prefersReducedMotion) {
      drawStatic();
    } else {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('pointerleave', handlePointerLeave);
      animationId = requestAnimationFrame(render);
    }

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, [prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="hero-canvas"
      aria-hidden="true"
    />
  );
}

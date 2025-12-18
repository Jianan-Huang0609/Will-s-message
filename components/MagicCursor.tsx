import React, { useRef, useEffect } from 'react';
import { Point, Particle } from '../types';

interface MagicCursorProps {
  cursorPosition: Point | null;
  dwellProgress: number; // 0 to 1
  isHovering: boolean;
}

const MagicCursor: React.FC<MagicCursorProps> = ({ cursorPosition, dwellProgress, isHovering }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const requestRef = useRef<number>(0);

  // Particle System Logic
  const updateParticles = (ctx: CanvasRenderingContext2D, width: number, height: number, targetPos: Point | null) => {
    // 1. Spawn particles if cursor exists
    if (targetPos) {
      // Spawn more particles for a denser, magical trail
      const spawnCount = 4;
      for (let i = 0; i < spawnCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 1.5;
        
        particlesRef.current.push({
          x: targetPos.x + (Math.random() - 0.5) * 5, // Tight cluster origin
          y: targetPos.y + (Math.random() - 0.5) * 5,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.5, // Slight upward drift like smoke/magic
          life: 1.0,
          maxLife: 1.0,
          size: Math.random() * 3 + 1, // Varied sizes
          color: Math.random() > 0.5 ? '#fffacd' : '#ffd700' // LemonChiffon (light) mixed with Gold
        });
      }
    }

    // 2. Clear canvas with fade effect? No, full clear for now to keep it crisp.
    ctx.clearRect(0, 0, width, height);

    // 3. Update and Draw Particles
    // Enable glowing effect
    ctx.shadowBlur = 8;
    ctx.globalCompositeOperation = 'lighter'; // Additive blending for "light" effect

    for (let i = particlesRef.current.length - 1; i >= 0; i--) {
      const p = particlesRef.current[i];
      
      // Physics
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.95; // Friction
      p.vy *= 0.95; 
      p.life -= 0.015; // Slower fade out
      p.size *= 0.96; // Shrink

      if (p.life > 0) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.shadowColor = p.color;
          ctx.fillStyle = `rgba(255, 220, 150, ${p.life})`;
          ctx.fill();
      } else {
        particlesRef.current.splice(i, 1);
      }
    }

    // Reset Context
    ctx.globalCompositeOperation = 'source-over';
    ctx.shadowBlur = 0;
  };

  const drawDwellRing = (ctx: CanvasRenderingContext2D, pos: Point, progress: number) => {
    if (progress <= 0) return;
    
    const radius = 35;
    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + (Math.PI * 2 * progress);

    // Glow for ring
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ffd700';

    // Background ring
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Progress ring
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, radius, startAngle, endAngle);
    ctx.strokeStyle = progress >= 1 ? '#ffffff' : 'rgba(255, 215, 0, 0.8)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.shadowBlur = 0; // Reset
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const animate = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      updateParticles(ctx, canvas.width, canvas.height, cursorPosition);

      if (cursorPosition) {
        // Draw main cursor point (The "Finger Tip")
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ffffff';
        
        ctx.beginPath();
        ctx.arc(cursorPosition.x, cursorPosition.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        
        // Lens flare / Star burst effect
        ctx.beginPath();
        ctx.moveTo(cursorPosition.x - 10, cursorPosition.y);
        ctx.lineTo(cursorPosition.x + 10, cursorPosition.y);
        ctx.moveTo(cursorPosition.x, cursorPosition.y - 10);
        ctx.lineTo(cursorPosition.x, cursorPosition.y + 10);
        ctx.strokeStyle = "rgba(255,255,255,0.6)";
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.shadowBlur = 0;

        // Draw dwell ring
        if (isHovering) {
            drawDwellRing(ctx, cursorPosition, dwellProgress);
        }
      }

      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [cursorPosition, dwellProgress, isHovering]);

  return (
    <canvas 
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full pointer-events-none z-50 mix-blend-screen"
    />
  );
};

export default MagicCursor;
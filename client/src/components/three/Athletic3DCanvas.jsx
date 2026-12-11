import { useEffect, useRef } from 'react';

/**
 * Interactive 60fps 3D Athletic Kinetic Canvas (Zero-dependency 3D projection engine)
 * Renders rotating 3D polyhedral athletic core, gyroscope orbital rings, and depth-sorted particles.
 * Supports modes: 'hero' | 'dumbbell' | 'ambient'
 */
export default function Athletic3DCanvas({
  mode = 'hero',
  className = '',
  interactive = true,
}) {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, down: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    // Build 3D Geometry: Icosahedron vertices & edges for hero core
    const phi = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
    ].map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return { x: x / len, y: y / len, z: z / len };
    });

    const edges = [];
    for (let i = 0; i < rawVerts.length; i++) {
      for (let j = i + 1; j < rawVerts.length; j++) {
        const d = Math.hypot(
          rawVerts[i].x - rawVerts[j].x,
          rawVerts[i].y - rawVerts[j].y,
          rawVerts[i].z - rawVerts[j].z
        );
        if (d < 1.15) edges.push([i, j]);
      }
    }

    // Build 3D Dumbbell geometry for 'dumbbell' mode
    const dumbbellVerts = [];
    const dumbbellEdges = [];
    if (mode === 'dumbbell') {
      const addHexRing = (xPos, radius) => {
        const start = dumbbellVerts.length;
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          dumbbellVerts.push({
            x: xPos,
            y: Math.cos(a) * radius,
            z: Math.sin(a) * radius,
          });
        }
        for (let i = 0; i < 6; i++) {
          dumbbellEdges.push([start + i, start + ((i + 1) % 6)]);
        }
        return start;
      };
      // Left plates + bar + right plates
      const l1 = addHexRing(-1.15, 0.62);
      const l2 = addHexRing(-0.75, 0.62);
      const l3 = addHexRing(-0.62, 0.14);
      const r3 = addHexRing(0.62, 0.14);
      const r2 = addHexRing(0.75, 0.62);
      const r1 = addHexRing(1.15, 0.62);
      for (let i = 0; i < 6; i++) {
        dumbbellEdges.push([l1 + i, l2 + i]);
        dumbbellEdges.push([l2 + i, l3 + i]);
        dumbbellEdges.push([l3 + i, r3 + i]);
        dumbbellEdges.push([r3 + i, r2 + i]);
        dumbbellEdges.push([r2 + i, r1 + i]);
      }
    }

    // 3D Particle field
    const particleCount = mode === 'ambient' ? 55 : 95;
    const particles = Array.from({ length: particleCount }, (_, i) => {
      const theta = Math.random() * Math.PI * 2;
      const u = Math.random() * 2 - 1;
      const r = mode === 'ambient' ? 1.5 + Math.random() * 2.2 : 1.3 + Math.random() * 1.9;
      const s = Math.sqrt(1 - u * u);
      return {
        x: r * s * Math.cos(theta),
        y: r * s * Math.sin(theta),
        z: r * u,
        size: 1 + Math.random() * 2.4,
        color: i % 3 === 0 ? '#D6FF80' : i % 3 === 1 ? '#36E6B5' : '#FFFFFF',
        speed: 0.4 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
      };
    });

    const project = (pt, rx, ry, rz, scale, cx, cy) => {
      // Rotate Y
      let x = pt.x * Math.cos(ry) - pt.z * Math.sin(ry);
      let z = pt.x * Math.sin(ry) + pt.z * Math.cos(ry);
      let y = pt.y;

      // Rotate X
      const y2 = y * Math.cos(rx) - z * Math.sin(rx);
      const z2 = y * Math.sin(rx) + z * Math.cos(rx);
      y = y2;
      z = z2;

      // Rotate Z
      const x3 = x * Math.cos(rz) - y * Math.sin(rz);
      const y3 = x * Math.sin(rz) + y * Math.cos(rz);
      x = x3;
      y = y3;

      const fov = 4.2;
      const depth = fov + z;
      const factor = fov / Math.max(depth, 0.5);
      return {
        x: cx + x * scale * factor,
        y: cy + y * scale * factor,
        z,
        factor,
      };
    };

    let t = 0;
    const render = () => {
      t += 0.012;
      const p = pointerRef.current;
      p.x += (p.targetX - p.x) * 0.06;
      p.y += (p.targetY - p.y) * 0.06;

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const minDim = Math.min(width, height);
      const scale = mode === 'ambient' ? minDim * 0.28 : minDim * 0.25;

      // Radial athletic aura
      if (mode !== 'ambient') {
        const grad = ctx.createRadialGradient(cx, cy, scale * 0.1, cx, cy, scale * 2.2);
        grad.addColorStop(0, 'rgba(214, 255, 128, 0.14)');
        grad.addColorStop(0.45, 'rgba(54, 230, 181, 0.07)');
        grad.addColorStop(1, 'rgba(5, 5, 5, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      const rx = t * 0.42 + p.y * 0.7;
      const ry = t * 0.65 + p.x * 0.9;
      const rz = t * 0.18;

      // 1. Perspective Grid Floor (Hero mode only)
      if (mode === 'hero') {
        ctx.save();
        ctx.strokeStyle = 'rgba(54, 230, 181, 0.08)';
        ctx.lineWidth = 1;
        const gridY = 1.45;
        for (let gx = -4; gx <= 4; gx += 0.8) {
          const p1 = project({ x: gx, y: gridY, z: -3.5 }, 0.22 + p.y * 0.15, p.x * 0.2, 0, scale, cx, cy);
          const p2 = project({ x: gx, y: gridY, z: 3.5 }, 0.22 + p.y * 0.15, p.x * 0.2, 0, scale, cx, cy);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
        for (let gz = -3.5; gz <= 3.5; gz += 0.7) {
          const p1 = project({ x: -4, y: gridY, z: gz }, 0.22 + p.y * 0.15, p.x * 0.2, 0, scale, cx, cy);
          const p2 = project({ x: 4, y: gridY, z: gz }, 0.22 + p.y * 0.15, p.x * 0.2, 0, scale, cx, cy);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 2. Orbiting Gyroscope Rings
      if (mode !== 'ambient') {
        const rings = [
          { r: 1.42, tiltX: 0.6 + t * 0.3, tiltY: t * 0.5, color: 'rgba(214, 255, 128, 0.42)' },
          { r: 1.65, tiltX: -0.7 + t * 0.22, tiltY: -t * 0.35, color: 'rgba(54, 230, 181, 0.35)' },
          { r: 1.88, tiltX: 1.15, tiltY: t * 0.25, color: 'rgba(255, 255, 255, 0.12)' },
        ];

        rings.forEach((ring) => {
          ctx.beginPath();
          const steps = 64;
          for (let i = 0; i <= steps; i++) {
            const a = (i / steps) * Math.PI * 2;
            const pt = project(
              { x: Math.cos(a) * ring.r, y: Math.sin(a) * ring.r, z: 0 },
              ring.tiltX + p.y * 0.5,
              ring.tiltY + p.x * 0.6,
              0,
              scale,
              cx,
              cy
            );
            if (i === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.strokeStyle = ring.color;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        });
      }

      // 3. Draw 3D Polyhedral Core or Dumbbell
      if (mode === 'dumbbell') {
        const projected = dumbbellVerts.map((v) => project(v, rx * 0.7, ry, rz * 0.5, scale * 0.9, cx, cy));
        dumbbellEdges.forEach(([i, j], idx) => {
          const a = projected[i];
          const b = projected[j];
          const avgZ = (a.z + b.z) * 0.5;
          const alpha = Math.max(0.22, Math.min(0.95, 0.72 - avgZ * 0.22));
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle =
            idx % 2 === 0
              ? `rgba(214, 255, 128, ${alpha})`
              : `rgba(54, 230, 181, ${alpha})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        });
      } else if (mode === 'hero') {
        // Outer wireframe + inner pulsing core
        const pulse = 1 + Math.sin(t * 2.2) * 0.05;
        const projectedOuter = rawVerts.map((v) =>
          project({ x: v.x * pulse, y: v.y * pulse, z: v.z * pulse }, rx, ry, rz, scale, cx, cy)
        );
        const projectedInner = rawVerts.map((v) =>
          project({ x: v.x * 0.56, y: v.y * 0.56, z: v.z * 0.56 }, -rx * 1.2, -ry * 0.9, rz, scale, cx, cy)
        );

        edges.forEach(([i, j]) => {
          const a = projectedOuter[i];
          const b = projectedOuter[j];
          const alpha = Math.max(0.25, Math.min(0.95, 0.75 - ((a.z + b.z) / 2) * 0.35));
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(214, 255, 128, ${alpha})`;
          ctx.lineWidth = 1.8;
          ctx.stroke();
        });

        edges.forEach(([i, j]) => {
          const a = projectedInner[i];
          const b = projectedInner[j];
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = 'rgba(54, 230, 181, 0.65)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        });

        // Glowing vertex nodes
        projectedOuter.forEach((pt, idx) => {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 3.2 * pt.factor, 0, Math.PI * 2);
          ctx.fillStyle = idx % 2 === 0 ? '#D6FF80' : '#36E6B5';
          ctx.fill();
        });
      }

      // 4. Depth-sorted 3D Particles
      const projectedParticles = particles
        .map((pt) => {
          const wobble = Math.sin(t * pt.speed + pt.phase) * 0.08;
          const pos = project(
            { x: pt.x + wobble, y: pt.y + wobble * 0.6, z: pt.z },
            t * 0.14 + p.y * 0.35,
            t * 0.22 + p.x * 0.45,
            0,
            scale,
            cx,
            cy
          );
          return { ...pos, size: pt.size, color: pt.color };
        })
        .sort((a, b) => b.z - a.z);

      projectedParticles.forEach((pt) => {
        const alpha = mode === 'ambient'
          ? Math.max(0.08, Math.min(0.45, 0.35 - pt.z * 0.08))
          : Math.max(0.15, Math.min(0.85, 0.6 - pt.z * 0.15));
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, Math.max(0.8, pt.size * pt.factor), 0, Math.PI * 2);
        ctx.fillStyle = pt.color;
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    const onMove = (e) => {
      if (!interactive) return;
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      pointerRef.current.targetX = nx;
      pointerRef.current.targetY = ny;
    };

    window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, [mode, interactive]);

  return (
    <canvas
      ref={canvasRef}
      className={`w-full h-full block pointer-events-none ${className}`}
      aria-hidden="true"
    />
  );
}

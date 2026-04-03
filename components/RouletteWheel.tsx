"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { MenuItem } from "@/types";

// 20 vivid colours – works well on white text
const COLORS = [
  "#F87171", "#FB923C", "#FBBF24", "#4ADE80", "#34D399",
  "#22D3EE", "#60A5FA", "#818CF8", "#C084FC", "#F472B6",
  "#EF4444", "#F97316", "#EAB308", "#22C55E", "#10B981",
  "#06B6D4", "#3B82F6", "#6366F1", "#A855F7", "#EC4899",
];

const SIZE = 320; // logical px
const SPIN_DURATION = 4600; // ms

function easeOut(t: number) {
  return 1 - Math.pow(1 - t, 4);
}

export interface RouletteWheelHandle {
  spin: (winnerIdx: number) => Promise<void>;
}

const RouletteWheel = forwardRef<RouletteWheelHandle, { menus: MenuItem[] }>(
  ({ menus }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const rotationRef = useRef(0);
    const rafRef = useRef<number | null>(null);
    // DPR scaling – done once on mount
    const dprRef = useRef(1);
    const dprInit = useRef(false);

    /* ── Drawing ─────────────────────────────────────────────────────── */
    const draw = useCallback(
      (rotation: number) => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        // Initialise canvas size for device pixel ratio (once)
        if (!dprInit.current) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          dprRef.current = dpr;
          canvas.width = SIZE * dpr;
          canvas.height = SIZE * dpr;
          canvas.style.width = `${SIZE}px`;
          canvas.style.height = `${SIZE}px`;
          dprInit.current = true;
        }

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const dpr = dprRef.current;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const cx = SIZE / 2;
        const cy = SIZE / 2;
        const radius = SIZE / 2 - 18;
        const n = menus.length;

        ctx.clearRect(0, 0, SIZE, SIZE);

        // ── Drop shadow ring ──
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.18)";
        ctx.shadowBlur = 22;
        ctx.beginPath();
        ctx.arc(cx, cy, radius + 6, 0, 2 * Math.PI);
        ctx.fillStyle = "#fff";
        ctx.fill();
        ctx.restore();

        if (n === 0) {
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
          ctx.fillStyle = "#f8fafc";
          ctx.fill();
          ctx.font = "15px sans-serif";
          ctx.fillStyle = "#94a3b8";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("메뉴를 추가해주세요", cx, cy);
          return;
        }

        const segAngle = (2 * Math.PI) / n;

        // ── Segments ──
        menus.forEach((menu, i) => {
          const start = rotation + i * segAngle;
          const end = rotation + (i + 1) * segAngle;

          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, radius, start, end);
          ctx.closePath();
          ctx.fillStyle = COLORS[i % COLORS.length];
          ctx.fill();
          ctx.strokeStyle = "#fff";
          ctx.lineWidth = 2;
          ctx.stroke();

          // Label
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(start + segAngle / 2);
          const fs = n > 14 ? 10 : n > 10 ? 11 : 13;
          ctx.font = `bold ${fs}px -apple-system, 'Apple SD Gothic Neo', sans-serif`;
          ctx.fillStyle = "#fff";
          ctx.textAlign = "right";
          ctx.shadowColor = "rgba(0,0,0,0.35)";
          ctx.shadowBlur = 3;
          const label = n <= 14 ? `${menu.emoji} ${menu.name}` : menu.name;
          ctx.fillText(label, radius - 12, fs / 2);
          ctx.restore();
        });

        // ── Outer rim ──
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
        ctx.strokeStyle = "rgba(255,255,255,0.9)";
        ctx.lineWidth = 7;
        ctx.stroke();

        // ── Centre hub ──
        const hubGrad = ctx.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, 21);
        hubGrad.addColorStop(0, "#ffffff");
        hubGrad.addColorStop(1, "#e2e8f0");
        ctx.beginPath();
        ctx.arc(cx, cy, 21, 0, 2 * Math.PI);
        ctx.fillStyle = hubGrad;
        ctx.fill();
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.font = "16px serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🍽", cx, cy);

        // ── Pointer (fixed – drawn last so it's always on top) ──
        // pY = top of the pointer body (just above wheel edge)
        const pTipY = cy - radius + 16; // tip points INTO the wheel
        const pBaseY = cy - radius - 14; // base of the triangle
        ctx.save();
        ctx.shadowColor = "rgba(239, 68, 68, 0.55)";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(cx, pTipY);       // tip
        ctx.lineTo(cx - 13, pBaseY); // base-left
        ctx.lineTo(cx + 13, pBaseY); // base-right
        ctx.closePath();
        ctx.fillStyle = "#ef4444";
        ctx.fill();
        ctx.restore();
      },
      [menus]
    );

    /* ── Redraw when menus change ─────────────────────────────────────── */
    useEffect(() => {
      draw(rotationRef.current);
    }, [draw]);

    /* ── Expose spin() ───────────────────────────────────────────────── */
    useImperativeHandle(
      ref,
      () => ({
        spin: (winnerIdx: number) =>
          new Promise<void>((resolve) => {
            if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);

            const n = menus.length;
            const segAngle = (2 * Math.PI) / n;

            // Bring centre of winnerIdx segment to -PI/2 (top)
            const baseTarget =
              -Math.PI / 2 - (winnerIdx + 0.5) * segAngle;
            const minTarget = rotationRef.current + 5 * 2 * Math.PI;
            const k = Math.ceil((minTarget - baseTarget) / (2 * Math.PI));
            const targetRot = baseTarget + k * 2 * Math.PI;

            const startRot = rotationRef.current;
            const delta = targetRot - startRot;
            const t0 = performance.now();

            function frame(now: number) {
              const t = Math.min((now - t0) / SPIN_DURATION, 1);
              rotationRef.current = startRot + easeOut(t) * delta;
              draw(rotationRef.current);

              if (t < 1) {
                rafRef.current = requestAnimationFrame(frame);
              } else {
                rotationRef.current = targetRot;
                draw(targetRot);
                rafRef.current = null;
                resolve();
              }
            }

            rafRef.current = requestAnimationFrame(frame);
          }),
      }),
      [menus, draw]
    );

    return (
      <div className="relative inline-block">
        <canvas
          ref={canvasRef}
          width={SIZE}
          height={SIZE}
          style={{ width: SIZE, height: SIZE }}
          className="drop-shadow-2xl rounded-full"
        />
      </div>
    );
  }
);

RouletteWheel.displayName = "RouletteWheel";
export default RouletteWheel;

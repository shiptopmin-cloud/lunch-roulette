"use client";

import { useEffect, useState } from "react";
import { MenuItem } from "@/types";

const CONFETTI = ["🎉", "🎊", "✨", "🌟", "💫", "🎈", "🥳", "🍴", "🥢", "🍀"];

interface ConfettiPiece {
  emoji: string;
  left: number;
  top: number;
  dur: number;
  delay: number;
  size: number;
}

interface Props {
  winner: MenuItem;
  onClose: () => void;
  onRespin: () => void;
}

const CATEGORY_BG: Record<string, string> = {
  한식: "bg-red-100 text-red-600",
  중식: "bg-yellow-100 text-yellow-700",
  일식: "bg-blue-100 text-blue-600",
  양식: "bg-green-100 text-green-700",
};

export default function ResultModal({ winner, onClose, onRespin }: Props) {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    setPieces(
      Array.from({ length: 22 }, (_, i) => ({
        emoji: CONFETTI[i % CONFETTI.length],
        left: Math.random() * 100,
        top: 10 + Math.random() * 80,
        dur: 1.6 + Math.random() * 2,
        delay: Math.random() * 1.4,
        size: 18 + Math.random() * 18,
      }))
    );
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.55)", backdropFilter: "blur(5px)" }}
      onClick={onClose}
    >
      {/* Confetti layer */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {pieces.map((p, i) => (
          <span
            key={i}
            className="absolute animate-float-up select-none"
            style={{
              left: `${p.left}%`,
              top: `${p.top}%`,
              fontSize: p.size,
              "--dur": `${p.dur}s`,
              "--delay": `${p.delay}s`,
            } as React.CSSProperties}
          >
            {p.emoji}
          </span>
        ))}
      </div>

      {/* Card */}
      <div
        className="relative bg-white rounded-3xl shadow-2xl p-8 w-full max-w-sm text-center animate-bounce-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-300 hover:text-gray-500 text-xl leading-none transition-colors"
        >
          ✕
        </button>

        <div className="text-7xl mb-3 leading-none">{winner.emoji}</div>

        <p className="text-sm font-semibold text-orange-400 tracking-wide mb-1">
          오늘의 점심 메뉴
        </p>

        <h2 className="text-4xl font-extrabold text-gray-800 mb-3">
          {winner.name}
        </h2>

        <span
          className={`inline-block text-sm font-semibold rounded-full px-3 py-1 mb-6 ${
            CATEGORY_BG[winner.category] ?? "bg-gray-100 text-gray-600"
          }`}
        >
          {winner.category}
        </span>

        <div className="flex gap-3">
          <button
            onClick={onRespin}
            className="flex-1 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 active:scale-95 text-gray-700 font-semibold text-sm transition-all"
          >
            🔄 다시 돌리기
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl btn-spin text-white font-bold text-sm"
          >
            🍽 먹으러 가기!
          </button>
        </div>
      </div>
    </div>
  );
}

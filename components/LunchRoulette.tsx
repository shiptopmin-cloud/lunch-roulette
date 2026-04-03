"use client";

import { useRef, useState } from "react";
import { Category, FoodCategory, MenuItem } from "@/types";
import RouletteWheel, { RouletteWheelHandle } from "./RouletteWheel";
import ResultModal from "./ResultModal";

/* ── Default menus ───────────────────────────────────────────────────── */
const DEFAULT_MENUS: MenuItem[] = [
  // 한식
  { id: 1,  name: "김치찌개",  category: "한식", emoji: "🍲" },
  { id: 2,  name: "된장찌개",  category: "한식", emoji: "🫕" },
  { id: 3,  name: "비빔밥",    category: "한식", emoji: "🥗" },
  { id: 4,  name: "불고기",    category: "한식", emoji: "🥩" },
  { id: 5,  name: "삼겹살",    category: "한식", emoji: "🥓" },
  { id: 6,  name: "냉면",      category: "한식", emoji: "🍜" },
  // 중식
  { id: 7,  name: "짜장면",    category: "중식", emoji: "🍜" },
  { id: 8,  name: "짬뽕",      category: "중식", emoji: "🥣" },
  { id: 9,  name: "탕수육",    category: "중식", emoji: "🍖" },
  { id: 10, name: "마파두부",  category: "중식", emoji: "🥘" },
  { id: 11, name: "볶음밥",    category: "중식", emoji: "🍚" },
  // 일식
  { id: 12, name: "초밥",      category: "일식", emoji: "🍣" },
  { id: 13, name: "라멘",      category: "일식", emoji: "🍜" },
  { id: 14, name: "우동",      category: "일식", emoji: "🍜" },
  { id: 15, name: "돈카츠",    category: "일식", emoji: "🍱" },
  { id: 16, name: "규동",      category: "일식", emoji: "🥣" },
  // 양식
  { id: 17, name: "파스타",    category: "양식", emoji: "🍝" },
  { id: 18, name: "피자",      category: "양식", emoji: "🍕" },
  { id: 19, name: "스테이크",  category: "양식", emoji: "🥩" },
  { id: 20, name: "버거",      category: "양식", emoji: "🍔" },
];

const CATEGORIES: Category[] = ["전체", "한식", "중식", "일식", "양식"];

const FOOD_CATEGORIES: FoodCategory[] = ["한식", "중식", "일식", "양식"];

const CATEGORY_STYLE: Record<Category, { active: string; dot: string }> = {
  전체: { active: "bg-gray-700 text-white shadow-md",   dot: "bg-gray-600" },
  한식: { active: "bg-red-500  text-white shadow-md",   dot: "bg-red-400" },
  중식: { active: "bg-amber-500 text-white shadow-md",  dot: "bg-amber-400" },
  일식: { active: "bg-blue-500 text-white shadow-md",   dot: "bg-blue-400" },
  양식: { active: "bg-green-500 text-white shadow-md",  dot: "bg-green-400" },
};

const CATEGORY_EMOJI: Record<FoodCategory, string> = {
  한식: "🍲", 중식: "🥢", 일식: "🍣", 양식: "🍝",
};

/* ── Component ───────────────────────────────────────────────────────── */
export default function LunchRoulette() {
  const [menus, setMenus] = useState<MenuItem[]>(DEFAULT_MENUS);
  const [category, setCategory] = useState<Category>("전체");
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState<MenuItem | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState<FoodCategory>("한식");
  const wheelRef = useRef<RouletteWheelHandle>(null);
  const nextId = useRef(DEFAULT_MENUS.length + 1);

  const filtered =
    category === "전체" ? menus : menus.filter((m) => m.category === category);

  /* ── Spin ──────────────────────────────────────────────────────────── */
  async function handleSpin() {
    if (isSpinning || filtered.length === 0) return;
    setIsSpinning(true);
    setShowModal(false);

    const idx = Math.floor(Math.random() * filtered.length);
    await wheelRef.current?.spin(idx);

    setWinner(filtered[idx]);
    setShowModal(true);
    setIsSpinning(false);
  }

  /* ── Menu management ───────────────────────────────────────────────── */
  function handleAdd() {
    const name = newName.trim();
    if (!name) return;
    setMenus((prev) => [
      ...prev,
      { id: nextId.current++, name, category: newCategory, emoji: CATEGORY_EMOJI[newCategory] },
    ]);
    setNewName("");
  }

  function handleDelete(id: number) {
    setMenus((prev) => prev.filter((m) => m.id !== id));
  }

  /* ── Render ─────────────────────────────────────────────────────────── */
  return (
    <main className="min-h-screen px-4 py-8 md:py-12">
      <div className="max-w-4xl mx-auto">

        {/* ── Header ── */}
        <header className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-800 mb-1 tracking-tight">
            🎰 점심 메뉴 룰렛
          </h1>
          <p className="text-gray-400 text-sm">오늘 점심 뭐 먹지? 룰렛이 골라줄게요!</p>
        </header>

        {/* ── Category Filter ── */}
        <nav className="flex flex-wrap gap-2 justify-center mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              disabled={isSpinning}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all
                ${
                  category === cat
                    ? CATEGORY_STYLE[cat].active + " scale-105"
                    : "bg-white text-gray-500 border border-gray-200 hover:border-gray-400 hover:text-gray-700"
                }
                disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {cat}
            </button>
          ))}
        </nav>

        {/* ── Main Grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">

          {/* Left: wheel + button */}
          <div className="flex flex-col items-center gap-5">
            <RouletteWheel ref={wheelRef} menus={filtered} />

            <button
              onClick={handleSpin}
              disabled={isSpinning || filtered.length === 0}
              className="btn-spin w-full max-w-xs py-4 px-8 rounded-2xl text-white font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isSpinning ? "🌀 돌리는 중…" : "🎰 룰렛 돌리기!"}
            </button>

            {filtered.length === 0 ? (
              <p className="text-red-400 text-sm">선택한 카테고리에 메뉴가 없어요</p>
            ) : (
              <p className="text-gray-400 text-xs">
                {category === "전체" ? "전체" : category} 메뉴{" "}
                <span className="font-semibold text-gray-600">{filtered.length}개</span> 중 선택
              </p>
            )}
          </div>

          {/* Right: menu manager */}
          <div className="bg-white rounded-2xl shadow-md p-5">
            <h2 className="text-base font-bold text-gray-700 mb-4 flex items-center gap-1.5">
              📋 메뉴 목록
              <span className="ml-auto text-xs font-normal text-gray-400">
                총 {menus.length}개
              </span>
            </h2>

            {/* Add form */}
            <div className="flex gap-2 mb-5">
              <input
                type="text"
                value={newName}
                maxLength={12}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                placeholder="메뉴 이름"
                className="flex-1 min-w-0 border border-gray-200 rounded-xl px-3 py-2 text-sm
                  focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-transparent"
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as FoodCategory)}
                className="border border-gray-200 rounded-xl px-2 py-2 text-sm
                  focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-transparent"
              >
                {FOOD_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <button
                onClick={handleAdd}
                className="shrink-0 bg-orange-400 hover:bg-orange-500 active:scale-95
                  text-white rounded-xl px-3 py-2 text-sm font-semibold transition-all"
              >
                추가
              </button>
            </div>

            {/* Menu chips grouped by category */}
            <div className="space-y-4 max-h-[380px] overflow-y-auto pr-0.5">
              {FOOD_CATEGORIES.map((cat) => {
                const catMenus = menus.filter((m) => m.category === cat);
                if (catMenus.length === 0) return null;
                return (
                  <div key={cat}>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <span
                        className={`w-2 h-2 rounded-full ${CATEGORY_STYLE[cat].dot}`}
                      />
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">
                        {cat}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {catMenus.map((menu) => (
                        <span
                          key={menu.id}
                          className="inline-flex items-center gap-1 bg-gray-50 border border-gray-100
                            rounded-full pl-2.5 pr-1 py-1 text-sm text-gray-700"
                        >
                          <span>{menu.emoji}</span>
                          <span>{menu.name}</span>
                          <button
                            onClick={() => handleDelete(menu.id)}
                            className="ml-0.5 w-4 h-4 flex items-center justify-center
                              rounded-full text-gray-300 hover:text-white hover:bg-red-400
                              transition-all text-xs leading-none"
                            aria-label={`${menu.name} 삭제`}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Result Modal */}
      {showModal && winner && (
        <ResultModal
          winner={winner}
          onClose={() => setShowModal(false)}
          onRespin={() => {
            setShowModal(false);
            handleSpin();
          }}
        />
      )}
    </main>
  );
}

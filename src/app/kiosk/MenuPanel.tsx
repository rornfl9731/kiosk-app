"use client";
import React, { useMemo, useState } from "react";


type MenuItem = {
  id: string;
  name: string;
  price: number;
  emoji?: string;
  category: "커피" | "논커피" | "디저트";
};


type MenuPanelProps = {
  open: boolean;
  onClose: () => void;
  onSelect?: (item: MenuItem) => void;
};


const RAW_ITEMS: MenuItem[] = [
  { id: "ame-hot-s", name: "아메리카노", price: 3000, emoji: "☕", category: "커피" },
  { id: "latte", name: "라떼", price: 3800, emoji: "🥛", category: "커피" },
  { id: "cappu", name: "카푸치노", price: 4000, emoji: "🍶", category: "커피" },
  { id: "mocha", name: "카페모카", price: 4300, emoji: "🍫", category: "커피" },
  { id: "lemonade", name: "레모네이드", price: 4500, emoji: "🍋", category: "논커피" },
  { id: "ade", name: "자몽에이드", price: 4800, emoji: "🍊", category: "논커피" },
  { id: "tea", name: "얼그레이 티", price: 4000, emoji: "🫖", category: "논커피" },
  { id: "cheese-cake", name: "치즈케이크", price: 5200, emoji: "🍰", category: "디저트" },
  { id: "brownie", name: "브라우니", price: 4500, emoji: "🍫", category: "디저트" },
  { id: "cookie", name: "쿠키", price: 2500, emoji: "🍪", category: "디저트" },
];


export default function MenuPanel({ open, onClose, onSelect }: MenuPanelProps) {
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState<"전체" | MenuItem["category"]>("전체");


  const filtered = useMemo(() => {
    const k = keyword.trim();
    return RAW_ITEMS.filter((it) => (category === "전체" ? true : it.category === category) && (k ? it.name.includes(k) : true));
  }, [keyword, category]);


  if (!open) return null;


  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />
      <aside className="absolute right-0 top-0 h-full w-[420px] max-w-[90vw] bg-white shadow-2xl flex flex-col">
        <div className="px-4 py-3 border-b flex items-center justify-between">
          <div className="font-semibold text-lg">메뉴</div>
          <button
            className="px-3 py-1 rounded bg-gray-100 hover:bg-gray-200"
            onClick={onClose}
          >닫기</button>
        </div>


        <div className="p-3 flex gap-2 items-center border-b">
          <div className="flex gap-1">
            {(["전체", "커피", "논커피", "디저트"] as const).map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c as any)}
                className={
                  c === category
                    ? "px-3 py-1 rounded-full bg-blue-600 text-white"
                    : "px-3 py-1 rounded-full bg-gray-100 hover:bg-gray-200"
                }
              >{c}</button>
            ))}
          </div>
          <input
            className="ml-auto px-3 py-2 rounded border w-[180px]"
            placeholder="메뉴 검색"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>


        <div className="p-4 grid grid-cols-2 gap-3 overflow-y-auto">
          {filtered.map((item) => (
            <button
              key={item.id}
              onClick={() => onSelect?.(item)}
              className="text-left rounded-xl border hover:shadow-md transition bg-white overflow-hidden"
            >
              <div className="p-3 flex items-center gap-3">
                <div className="text-3xl" aria-hidden>{item.emoji || "🍽️"}</div>
                <div className="flex-1">
                  <div className="font-medium">{item.name}</div>
                  <div className="text-sm text-gray-500">{item.category}</div>
                </div>
              </div>
              <div className="px-3 py-2 bg-gray-50 text-right text-blue-700 font-semibold">
                {item.price.toLocaleString()}원 담기
              </div>
            </button>
          ))}
          {filtered.length === 0 ? (
            <div className="col-span-2 text-center text-gray-500 py-8">검색 결과가 없습니다.</div>
          ) : null}
        </div>
      </aside>
    </div>
  );
} 
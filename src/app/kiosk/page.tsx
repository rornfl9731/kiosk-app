"use client";
import VoiceOrderPanel from "./VoiceOrderPanel";
import React, { useState } from "react";
import dynamic from "next/dynamic";


const MenuPanel = dynamic(() => import("./MenuPanel"), { ssr: false });


export default function KioskPage() {
  const [menuOpen, setMenuOpen] = useState(false);


  return (
    <main className="flex min-h-screen flex-col">
      <header className="h-14 border-b flex items-center justify-between px-4">
        <div className="font-semibold">AI 카페 키오스크</div>
        <button
          className="px-3 py-1.5 rounded bg-gray-900 text-white hover:bg-black"
          onClick={() => setMenuOpen(true)}
        >메뉴보기</button>
      </header>


      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_420px]">
        <section className="p-6 flex items-center justify-center bg-gray-50">
          <div className="w-full max-w-3xl">
            <VoiceOrderPanel />
          </div>
        </section>
        <aside className="hidden lg:block border-l p-6 bg-white">
          <div className="text-sm text-gray-500">여기는 광고/추천/장바구니 등 사이드 공간으로 활용 가능합니다.</div>
        </aside>
      </div>


      <MenuPanel
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onSelect={(item) => {
          alert(`${item.name} ${item.price.toLocaleString()}원 선택됨`);
          setMenuOpen(false);
        }}
      />
    </main>
  );
}
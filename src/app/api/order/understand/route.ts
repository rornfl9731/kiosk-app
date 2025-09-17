import { NextResponse } from "next/server";


// 간단한 규칙 기반 파서(데모): 실제 운영 시 Spring Boot API로 프록시 권장
function parseOrder(text: string) {
const lower = text.replace(/\s+/g, "").toLowerCase();


// 수량
const qtyMatch = lower.match(/(\d+)(잔|개)?/);
const qty = qtyMatch ? parseInt(qtyMatch[1], 10) : 1;


// 사이즈
let size = "보통";
if (lower.includes("라지") || lower.includes("대")) size = "라지";
if (lower.includes("스몰") || lower.includes("작")) size = "스몰";


// 아이스/핫
let iceHot = "보통";
if (lower.includes("아이스")) iceHot = "아이스";
if (lower.includes("핫") || lower.includes("뜨거운")) iceHot = "핫";


// 메뉴 키워드 (실제로는 카탈로그와 매칭)
const menus = ["아메리카노", "라떼", "카푸치노", "모카", "레모네이드"];
const menu = menus.find((m) => text.includes(m)) || "메뉴";


return { qty, size, iceHot, menu };
}


export async function POST(req: Request) {
const { text, sessionId } = await req.json();
if (!text) return NextResponse.json({ reply: "무엇을 도와드릴까요?" });


const { qty, size, iceHot, menu } = parseOrder(text);
//T /api/order/understand`로 프록시 호출 가능
const reply = `${iceHot === "보통" ? "" : iceHot + " "}${size !== "보통" ? size + " " : ""}${menu} ${qty}잔 담을게요. 더 추가하시겠어요?`;


return NextResponse.json({
intent: "ADD_ITEM",
slots: { menu, size, qty, iceHot },
missing: [],
reply,
nextState: "CONFIRMING",
cartPreview: [ { name: `${iceHot === "보통" ? "" : iceHot + " "}${size !== "보통" ? size + " " : ""}${menu}`, qty, price: 4000 } ]
});
}
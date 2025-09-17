"use client";
import React, { useEffect, useRef, useState } from "react";


// 브라우저 Web Speech API 타입 안전 가드
const SpeechRecognition: any =
(typeof window !== "undefined" && ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)) ||
null;


const SILENCE_MS = 3000;


function generateSessionId(): string {
try {
if (typeof crypto !== "undefined") {
const anyCrypto: any = crypto as any;
if (typeof anyCrypto.randomUUID === "function") {
return anyCrypto.randomUUID();
}
if (typeof anyCrypto.getRandomValues === "function") {
const buf = new Uint8Array(16);
anyCrypto.getRandomValues(buf);
buf[6] = (buf[6] & 0x0f) | 0x40; // version 4
buf[8] = (buf[8] & 0x3f) | 0x80; // variant 10
const hex = Array.from(buf).map((b) => b.toString(16).padStart(2, "0")).join("");
return `${hex.substring(0,8)}-${hex.substring(8,12)}-${hex.substring(12,16)}-${hex.substring(16,20)}-${hex.substring(20)}`;
}
}
} catch {}
const template = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx";
return template.replace(/[xy]/g, (c) => {
const r = (Math.random() * 16) | 0;
const v = c === "x" ? r : (r & 0x3) | 0x8;
return v.toString(16);
});
}


export default function VoiceOrderPanel() {
const [transcript, setTranscript] = useState("");
const [listening, setListening] = useState(false);
const [, setReply] = useState("");
const [progress, setProgress] = useState(0); // 무음 타이머 시각화
const recRef = useRef<any>(null);
const timerRef = useRef<number | null>(null);
const progressRef = useRef<number | null>(null);
const sessionIdRef = useRef<string>(generateSessionId());
const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; text: string }>>([]);
const chatEndRef = useRef<HTMLDivElement | null>(null);


useEffect(() => {
return () => {
// 언마운트 시 정리
try { recRef.current?.stop?.(); } catch {}
if (timerRef.current) window.clearTimeout(timerRef.current);
if (progressRef.current) window.clearInterval(progressRef.current);
};
}, []);


useEffect(() => {
chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
}, [messages]);


const speak = (text: string) => {
if (!text) return;
const u = new SpeechSynthesisUtterance(text);
u.lang = "ko-KR";
window.speechSynthesis.cancel();
window.speechSynthesis.speak(u);
};


const resetSilenceTimer = () => {
if (timerRef.current) window.clearTimeout(timerRef.current);
if (progressRef.current) window.clearInterval(progressRef.current);


let elapsed = 0;
setProgress(0);
progressRef.current = window.setInterval(() => {
elapsed += 100;
setProgress(Math.min(100, Math.floor((elapsed / SILENCE_MS) * 100)));
if (elapsed >= SILENCE_MS && progressRef.current) {
window.clearInterval(progressRef.current);
}
}, 100);


timerRef.current = window.setTimeout(() => {
stopListeningAndSend();
}, SILENCE_MS);
};


const stopListeningAndSend = async () => {
try { recRef.current?.stop?.(); } catch {}
setListening(false);
if (timerRef.current) window.clearTimeout(timerRef.current);
if (progressRef.current) window.clearInterval(progressRef.current);


const text = transcript.trim();
setTranscript("");
if (!text) {
const msg = "무엇을 주문하시겠어요?";
setReply(msg);
setMessages((prev) => [...prev, { role: "assistant", text: msg }]);
speak(msg);
return;
}


setMessages((prev) => [...prev, { role: "user", text }]);


try {
const res = await fetch("/api/order/understand", {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({ text, sessionId: sessionIdRef.current })
});
if (!res.ok) throw new Error("Bad response");
const data = await res.json();
setReply(data?.reply || "");
setMessages((prev) => [...prev, { role: "assistant", text: data?.reply || "" }]);
speak(data?.reply || "");
} catch (e) {
const msg = "죄송해요. 잠시 후 다시 시도해주세요.";
setReply(msg);
setMessages((prev) => [...prev, { role: "assistant", text: msg }]);
speak(msg);
}
};


const startListening = () => {
if (!SpeechRecognition) {
alert("이 브라우저는 음성 인식을 지원하지 않습니다.");
return;
}


if (listening) return;
setTranscript("");
setReply("");
setProgress(0);


const rec = new SpeechRecognition();
rec.lang = "ko-KR";
rec.interimResults = false; // 부분 결과 X → 단순화
rec.continuous = true; // 계속 듣기 (구간마다 result 발생)


rec.onstart = () => {
setListening(true);
resetSilenceTimer();
};


rec.onresult = (e: any) => {
const result = e.results[e.results.length - 1];
if (!result || !result[0]) return;
const text = result[0].transcript.trim();
setTranscript((prev) => (prev ? prev + " " + text : text));
resetSilenceTimer();
};


rec.onerror = () => {
try { rec.stop(); } catch {}
setListening(false);
};


rec.onend = () => {
// rec.stop() 호출 후 자연 종료 시점
};


recRef.current = rec;
try { rec.start(); } catch {}
};


return (
<div className="w-full max-w-xl flex flex-col gap-4">
<div className="h-[420px] overflow-y-auto rounded border bg-white p-3 flex flex-col gap-2">
{messages.map((m, idx) => (
<div
key={idx}
className={m.role === "user"
? "self-end max-w-[80%] rounded-2xl px-4 py-2 bg-blue-600 text-white"
: "self-start max-w-[80%] rounded-2xl px-4 py-2 bg-gray-100 text-gray-900"}
>
{m.text}
</div>
))}
{listening && transcript ? (
<div className="self-end max-w-[80%] rounded-2xl px-4 py-2 border border-blue-300 text-blue-700 bg-blue-50">
{transcript}
</div>
) : null}
<div ref={chatEndRef} />
</div>
{listening ? (
<div className="w-full">
<div className="h-2 bg-gray-200 rounded">
<div
className="h-2 bg-blue-500 rounded"
style={{ width: `${progress}%` }}
/>
</div>
<div className="text-sm text-gray-600 mt-1">무음 타이머: {progress}%</div>
</div>
) : null}
<div className="flex items-center gap-2">
<button
className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-50"
onClick={startListening}
disabled={listening}
>
듣기 시작
</button>
<button
className="px-4 py-2 rounded bg-green-600 text-white disabled:opacity-50"
onClick={stopListeningAndSend}
>
전송(무음 또는 수동)
</button>
</div>
</div>
);
}
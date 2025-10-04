"use client";
import { useState, useRef } from "react";
import { useStore } from "@/lib/store";

export function Editor() {
    const [text, setText] = useState("");
    const load = useStore((s) => s.loadInput);
    const fileRef = useRef<HTMLInputElement>(null);
    const hasSegments = useStore((s) => s.segments.length > 0);
    const onFile = async (file: File) => {
        const ext = file.name.toLowerCase();
        if (!(/\.(txt|md)$/i.test(ext))) {
            const buf = await file.text();
            setText(buf);
            return;
        }
        const content = await file.text();
        setText(content);
    };
    const onDrop: React.DragEventHandler<HTMLDivElement> = async (e) => {
        e.preventDefault();
        const f = e.dataTransfer.files?.[0];
        if (f) onFile(f);
    };
    if (hasSegments) return null;
    return (
        <div className="space-y-2" onDragOver={(e)=>e.preventDefault()} onDrop={onDrop}>
            <textarea
                className="w-full h-48 p-2 border rounded resize-y"
                placeholder="ここにテキストを貼り付けるか、.txt/.mdをドラッグ＆ドロップしてください"
                value={text}
                onChange={(e) => setText(e.target.value)}
            />
            <div className="flex gap-2 items-center">
                <button
                    className="px-3 py-1.5 bg-black text-white rounded disabled:opacity-50"
                    disabled={!text.trim()}
                    onClick={() => { load(text); setText(""); }}
                >
                    文を作成
                </button>
                <button className="px-3 py-1.5 border rounded" onClick={() => setText("")}>クリア</button>
                <input ref={fileRef} type="file" accept=".txt,.md,text/plain,text/markdown" className="hidden" onChange={(e)=>{ const f=e.target.files?.[0]; if (f) onFile(f); }} />
                <button className="px-3 py-1.5 border rounded" onClick={()=>fileRef.current?.click()}>ファイル選択</button>
            </div>
        </div>
    );
}

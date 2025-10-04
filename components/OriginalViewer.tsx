"use client";
import { useMemo } from "react";
import { useStore } from "@/lib/store";

export function OriginalViewer() {
	const segments = useStore((s) => s.segments);
    const reset = useStore((s) => s.resetDocument);
	const text = useMemo(() => segments.map((s) => s.current).join("\n\n"), [segments]);
	return (
		<div>
			<textarea className="w-full h-[60dvh] p-2 border rounded" value={text} readOnly />
            <div className="mt-3 flex justify-between items-center">
                <div className="text-xs text-gray-500">{segments.length} セグメント</div>
                <button className="px-3 py-1.5 border rounded" onClick={() => reset()}>新規ドキュメント</button>
            </div>
		</div>
	);
}

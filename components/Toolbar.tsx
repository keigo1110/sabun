"use client";
import { useEffect } from "react";
import type { Segment } from "@/types";

export function Toolbar({ current, onSuggest, onAccept, onReject }: {
	current?: Segment;
	onSuggest: () => void;
	onAccept: () => void;
	onReject: () => void;
}) {
	useEffect(() => {
		function onKey(e: KeyboardEvent) {
			if (!current) return;
			if (e.key.toLowerCase() === "a") onAccept();
			if (e.key.toLowerCase() === "r") onReject();
			if (e.key.toLowerCase() === "e") onSuggest();
		}
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [current, onSuggest, onAccept, onReject]);

    const disabledAccept = !current || (!current.suggestion && !(current as any).draftEdited);
    return (
		<div className="flex items-center gap-2">
            <button className="px-3 py-1.5 bg-blue-600 text-white rounded disabled:opacity-50" disabled={!current} onClick={onSuggest}>Suggest</button>
            <button className="px-3 py-1.5 bg-green-600 text-white rounded disabled:opacity-50" disabled={!current || !current.suggestion} onClick={onAccept}>Accept (A)</button>
			<button className="px-3 py-1.5 bg-red-600 text-white rounded disabled:opacity-50" disabled={!current || !current.suggestion} onClick={onReject}>Reject (R)</button>
		</div>
	);
}

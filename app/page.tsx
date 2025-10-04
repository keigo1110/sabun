"use client";

import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { DiffView } from "@/components/DiffView";
import { SegmentList } from "@/components/SegmentList";
import { Toolbar } from "@/components/Toolbar";
import { Editor } from "@/components/Editor";
import { Header } from "@/components/Header";

export default function Page() {
	const segments = useStore((s) => s.segments);
	const selectedId = useStore((s) => s.selectedSegmentId);
	const selectSegment = useStore((s) => s.selectSegment);
	const requestSuggestion = useStore((s) => s.requestSuggestion);
	const acceptSuggestion = useStore((s) => s.acceptSuggestion);
	const rejectSuggestion = useStore((s) => s.rejectSuggestion);
	const settings = useStore((s) => s.settings);
	const setSettings = useStore((s) => s.setSettings);

	const current = useMemo(() => segments.find((x) => x.id === selectedId), [segments, selectedId]);

	// autosave
	useEffect(() => {
		const interval = setInterval(() => {
			try {
				const data = { segments, settings };
				localStorage.setItem("line-proofreading-doc", JSON.stringify(data));
			} catch {}
		}, 30000);
		return () => clearInterval(interval);
	}, [segments, settings]);

	useEffect(() => {
		try {
			const saved = localStorage.getItem("line-proofreading-doc");
			if (saved) {
				useStore.getState().loadFromJSON(JSON.parse(saved));
			}
		} catch {}
	}, []);

	return (
		<div className="min-h-dvh grid grid-rows-[auto_1fr]">
			<Header />
			<div className="grid grid-cols-[260px_1fr] gap-0">
				<aside className="border-r border-gray-200 p-3">
					<SegmentList segments={segments} selectedId={selectedId} onSelect={selectSegment} />
				</aside>
				<main className="p-4 space-y-4">
					<div>
						<Editor />
					</div>
					<div className="flex items-center gap-2">
						<Toolbar
							current={current}
							onSuggest={() => current && requestSuggestion(current.id)}
							onAccept={() => current && acceptSuggestion(current.id)}
							onReject={() => current && rejectSuggestion(current.id)}
						/>
					</div>
					<div>
						{current ? (
							<DiffView segment={current} />
						) : (
							<div className="text-gray-500">左のリストから文を選択してください。</div>
						)}
					</div>
				</main>
			</div>
		</div>
	);
}

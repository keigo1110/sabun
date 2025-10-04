"use client";
import type { Segment } from "@/types";
import clsx from "clsx";
import { useStore } from "@/lib/store";

export function SegmentList({ segments, selectedId, onSelect }: {
	segments: Segment[];
	selectedId?: string;
	onSelect: (id: string) => void;
}) {
    const setDraft = useStore((s) => s.setDraftEdited);
	return (
		<div className="overflow-auto h-[calc(100dvh-16rem)] divide-y">
			{segments.map((s, i) => (
				<button
					key={s.id}
                    onClick={() => onSelect(s.id)}
					className={clsx(
						"w-full text-left p-2 hover:bg-gray-50",
						selectedId === s.id && "bg-gray-100"
					)}
				>
					<div className="flex items-center justify-between text-xs text-gray-500">
						<span>#{i + 1}</span>
						<StatusBadge status={s.status} />
					</div>
					<div className="truncate text-sm" title={s.current}>{s.current}</div>
				</button>
			))}
		</div>
	);
}

function StatusBadge({ status }: { status: Segment["status"] }) {
	const color = status === "confirmed" ? "bg-green-100 text-green-700" : status === "proposed" ? "bg-blue-100 text-blue-700" : status === "needs_review" ? "bg-yellow-100 text-yellow-700" : "bg-gray-100 text-gray-700";
	return <span className={clsx("px-1.5 py-0.5 rounded", color)}>{status}</span>;
}

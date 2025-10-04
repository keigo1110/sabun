"use client";
import { renderDiffHTML } from "@/lib/diff";
import type { Segment } from "@/types";
import { InlineDiff } from "@/components/InlineDiff";
import { useStore } from "@/lib/store";
import { useMemo } from "react";

export function DiffView({ segment }: { segment: Segment }) {
    const setDraft = useStore((s) => s.setDraftEdited);
    const drafts = useStore((s) => s.draftEditedById);
    const segments = useStore((s) => s.segments);
    const isProposed = !!segment.suggestion && segment.status === 'proposed';

    const originals = useMemo(() => segments.map((s) => s.current), [segments]);
    const modifieds = useMemo(() => segments.map((s) => {
        if (s.id === segment.id) {
            // 編集反映は提案がある時のみ（緑背景の時だけdiff更新）
            if (isProposed) return drafts[s.id] ?? (s.suggestion?.edited ?? s.current);
            return s.current;
        }
        return drafts[s.id] ?? (s.suggestion?.edited ?? s.current);
    }), [segments, drafts, segment.id, isProposed]);
    const originalFull = useMemo(() => originals.join("\n"), [originals]);
    const modifiedFull = useMemo(() => modifieds.join("\n"), [modifieds]);

    const revealLine = useMemo(() => {
        let line = 1;
        for (const s of segments) {
            if (s.id === segment.id) break;
            line += (s.current?.split("\n").length || 1);
        }
        return line;
    }, [segments, segment.id]);

    const highlightRange = useMemo(() => {
        const start = revealLine;
        const len = (segment.current?.split("\n").length || 1);
        const end = start + Math.max(0, len - 1);
        return { start, end };
    }, [revealLine, segment.current]);
	return (
		<div className="flex flex-col gap-4">
			<section className="space-y-2">
				<h3 className="font-medium">原文 × 提案（インラインdiff）</h3>
				<div className="text-xs text-gray-600 flex items-center gap-3">
					<span className="inline-flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-sm" style={{ background: "#dc262633" }} /> 削除</span>
					<span className="inline-flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-sm" style={{ background: "#16a34a33" }} /> 挿入</span>
				</div>
                <InlineDiff
                    original={originalFull}
                    modified={modifiedFull}
                    onChange={(full) => {
                        // split full text back to segments and update only current segment draft
                        const lines = full.split("\n");
                        // compute start index for current segment
                        let start = 0;
                        for (const s of segments) {
                            if (s.id === segment.id) break;
                            const idx = segments.indexOf(s);
                            const count = (modifieds[idx]?.split("\n").length || 1);
                            start += count;
                        }
                        const selfIdx = segments.indexOf(segment);
                        const segLineCount = (modifieds[selfIdx]?.split("\n").length || 1);
                        const newSeg = lines.slice(start, start + segLineCount).join("\n");
                        setDraft(segment.id, newSeg);
                    }}
                    revealLine={revealLine}
                    highlightRange={highlightRange}
                    suppressDiff={!isProposed}
                />
			</section>
            {segment.suggestion?.notes?.length ? (
				<section className="text-xs text-gray-600 space-y-1">
					{segment.suggestion.notes.map((n, i) => (
						<div key={i}>・{n}</div>
					))}
				</section>
			) : null}
		</div>
	);
}

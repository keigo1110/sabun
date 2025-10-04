"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";

export function GlossaryPanel() {
	const glossary = useStore((s) => s.glossary);
	const update = useStore((s) => s.updateGlossary);
	const [from, setFrom] = useState("");
	const [to, setTo] = useState("");

	return (
		<div>
			<div className="font-medium mb-1">グロッサリ</div>
			<div className="space-y-2">
				<div className="flex gap-2">
					<input className="border rounded px-2 py-1 text-sm w-1/2" placeholder="誤" value={from} onChange={(e) => setFrom(e.target.value)} />
					<input className="border rounded px-2 py-1 text-sm w-1/2" placeholder="正" value={to} onChange={(e) => setTo(e.target.value)} />
					<button
						className="px-2 py-1 text-sm border rounded"
						onClick={() => {
							if (!from.trim()) return;
							update([...glossary, { from: from.trim(), to: to.trim(), mode: "exact" }]);
							setFrom("");
							setTo("");
						}}
					>
						追加
					</button>
				</div>
				<ul className="space-y-1">
					{glossary.map((g, idx) => (
						<li key={idx} className="flex items-center justify-between text-sm">
							<span className="truncate" title={`${g.from}→${g.to}`}>{g.from} → {g.to}</span>
							<button className="text-xs text-red-600" onClick={() => update(glossary.filter((_, i) => i !== idx))}>削除</button>
						</li>
					))}
				</ul>
			</div>
		</div>
	);
}

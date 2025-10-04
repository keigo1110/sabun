"use client";
import { useState, useMemo, useEffect } from "react";
import { useStore } from "@/lib/store";

const MODEL_OPTIONS = [
	{ value: "gpt-5-nano-2025-08-07", label: "gpt-5-nano-2025-08-07" },
];

export function SettingsPanel({ value, onChange }: { value?: { model?: string; policy?: string }; onChange?: (v: { model?: string; policy?: string }) => void }) {
    const settings = useStore((s) => s.settings);
    const [model, setModel] = useState(value?.model ?? settings.model ?? MODEL_OPTIONS[0].value);
    const [policy, setPolicy] = useState(value?.policy ?? settings.policy ?? "標準的な文語。会話の自然さは保持。");

    useEffect(() => {
        setModel(value?.model ?? settings.model ?? MODEL_OPTIONS[0].value);
        setPolicy(value?.policy ?? settings.policy ?? "標準的な文語。会話の自然さは保持。");
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value?.model, value?.policy]);

    useEffect(() => { onChange?.({ model, policy }); }, [model, policy, onChange]);

    return (
		<div className="space-y-2">
			<div className="font-medium">設定</div>
			<label className="block text-sm">モデル</label>
			<select
				className="w-full border rounded px-2 py-1 text-sm"
				value={model}
				onChange={(e) => setModel(e.target.value)}
			>
				{MODEL_OPTIONS.map((m) => (
					<option key={m.value} value={m.value}>{m.label}</option>
				))}
			</select>
			<label className="block text-sm">スタイル方針（policy）</label>
			<textarea
				className="w-full h-24 border rounded px-2 py-1 text-sm"
				value={policy}
				onChange={(e) => setPolicy(e.target.value)}
			/>
		</div>
	);
}

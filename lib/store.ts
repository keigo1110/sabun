"use client";
import { create } from "zustand";
import { segmentText } from "@/lib/segment";
import type { Segment, Settings, Suggestion, GlossaryEntry } from "@/types";
import { computeDiff } from "@/lib/diff";

export type State = {
	segments: Segment[];
	selectedSegmentId?: string;
	settings: Settings;
	glossary: GlossaryEntry[];
    draftEditedById: Record<string, string | undefined>;
	// actions
	loadInput: (text: string) => void;
	loadFromJSON: (data: { segments: Segment[]; settings: Settings; glossary?: GlossaryEntry[] }) => void;
	selectSegment: (id?: string) => void;
	requestSuggestion: (id: string) => Promise<void>;
	acceptSuggestion: (id: string) => void;
	rejectSuggestion: (id: string) => void;
	setSettings: (s: Partial<Settings>) => void;
	updateGlossary: (entries: GlossaryEntry[]) => void;
    setDraftEdited: (id: string, text: string) => void;
    clearDraftEdited: (id: string) => void;
    resetDocument: () => void;
};

const DEFAULT_SETTINGS: Settings = {
	contextPrev: 5,
	contextNext: 2,
	parallelism: 3,
	policy: "標準的な文語。会話の自然さは保持。",
};

export const useStore = create<State>()((set, get) => ({
	segments: [],
	settings: DEFAULT_SETTINGS,
	glossary: [],
    draftEditedById: {},
	selectSegment: (id) => set({ selectedSegmentId: id }),
    loadFromJSON: (data) => set({ segments: data.segments ?? [], settings: { ...DEFAULT_SETTINGS, ...(data.settings ?? {}) }, glossary: data.glossary ?? [], draftEditedById: {} }),
	loadInput: (text) => {
		const parts = segmentText(text, { maxLength: 120 });
		const now = new Date().toISOString();
		const segments: Segment[] = parts.map((p) => ({
			id: generateId(),
			original: p,
			current: p,
			status: "raw",
			history: [{ text: p, at: now }],
		}));
		set({ segments, selectedSegmentId: segments[0]?.id });
	},
	async requestSuggestion(id) {
		const { segments, settings, glossary } = get();
		const idx = segments.findIndex((s) => s.id === id);
		if (idx === -1) return;
		const prev = segments.slice(Math.max(0, idx - settings.contextPrev), idx).map((s) => s.current);
		const next = segments.slice(idx + 1, idx + 1 + settings.contextNext).map((s) => s.current);
		const body = {
			current: segments[idx].current,
			prev,
			next,
			glossary,
			policy: settings.policy,
			model: settings.model,
		};
		try {
			const res = await fetch("/api/suggest", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(body),
			});
			const json = await res.json();
			if (!res.ok) throw new Error(json?.error || "Suggest failed");
			const suggestion: Suggestion = json;
			const a = segments.map((s) => s.current).join("\n");
			// incorporate this segment's suggestion into a full modified document for diff stability
			const modifieds = segments.map((s, i) => (i === idx ? suggestion.edited : s.current));
			const b = modifieds.join("\n");
			const diffOps = computeDiff(a, b);
			const updated: Segment = {
				...segments[idx],
				suggestion: { ...suggestion, diff: { ops: diffOps as any[] } },
				status: "proposed",
			};
			const nextSegs = segments.slice();
			nextSegs[idx] = updated;
            set((state) => ({ segments: nextSegs, draftEditedById: { ...state.draftEditedById, [id]: suggestion.edited } }));
		} catch (e) {
			console.error(e);
		}
	},
	acceptSuggestion: (id) => {
		set((state) => {
			const idx = state.segments.findIndex((s) => s.id === id);
			if (idx === -1) return {} as any;
			const seg = state.segments[idx];
			if (!seg.suggestion) return {} as any;
			const now = new Date().toISOString();
            const draft = state.draftEditedById[id];
            const current = (typeof draft === 'string' ? draft : seg.suggestion.edited) ?? seg.current;
			const history = seg.history.concat({ text: current, at: now });
			const updated: Segment = { ...seg, current, status: "confirmed", suggestion: undefined, history };
			const next = state.segments.slice();
			next[idx] = updated;
            const { [id]: _, ...rest } = state.draftEditedById;
            return { segments: next, draftEditedById: rest } as any;
		});
	},
	rejectSuggestion: (id) => {
		set((state) => {
			const idx = state.segments.findIndex((s) => s.id === id);
			if (idx === -1) return {} as any;
			const seg = state.segments[idx];
            const updated: Segment = { ...seg, suggestion: undefined, status: "raw" };
			const next = state.segments.slice();
			next[idx] = updated;
            const { [id]: _, ...rest } = state.draftEditedById;
            return { segments: next, draftEditedById: rest } as any;
		});
	},
	setSettings: (s) => set((state) => ({ settings: { ...state.settings, ...s } })),
	updateGlossary: (entries) => set({ glossary: entries }),
    setDraftEdited: (id, text) => set((state) => ({ draftEditedById: { ...state.draftEditedById, [id]: text } })),
    clearDraftEdited: (id) => set((state) => { const { [id]: _, ...rest } = state.draftEditedById; return { draftEditedById: rest } as any; }),
    resetDocument: () => set({ segments: [], selectedSegmentId: undefined, draftEditedById: {} }),
}));

function generateId(): string {
    // Simple, readable unique id for client-side state
    const rand = Math.random().toString(36).slice(2, 10);
    const time = Date.now().toString(36);
    return `${time}-${rand}`;
}

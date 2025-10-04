export type Segment = {
	id: string;
	original: string;
	current: string;
	status: "raw" | "proposed" | "confirmed" | "needs_review";
	suggestion?: Suggestion;
	history: { text: string; at: string }[];
};

export type Suggestion = {
	edited: string;
	tags: string[];
	risk: number; // 0-1
	notes?: string[];
	uncertainSpans?: { start: number; end: number; reason?: string }[];
	diff?: { ops: any[] };
};

export type GlossaryEntry = { from: string; to: string; mode?: "exact" | "regex" };

export type Settings = {
	model?: string;
	contextPrev: number;
	contextNext: number;
	parallelism: number; // e.g., 3
	policy?: string;
};

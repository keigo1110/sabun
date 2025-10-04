export type SegmentOptions = {
	maxLength?: number; // strong split if exceeded
};

const DEFAULT_MAX = 120;

const SENTENCE_DELIMS = /[。！？!?…]+/;

export function segmentText(input: string, options: SegmentOptions = {}): string[] {
	const maxLength = options.maxLength ?? DEFAULT_MAX;
	const text = normalizeText(input);
	if (!text.trim()) return [];

	const lines = text
		.replace(/\r\n?/g, "\n")
		.split(/\n+/)
		.flatMap((line) => splitBySentence(line))
		.flatMap((s) => forceSplitLong(s, maxLength))
		.map((s) => s.trim())
		.filter(Boolean);
	return lines;
}

function normalizeText(s: string): string {
	// simple normalization: compress spaces
	return s.replace(/[\u3000\s]+/g, (m) => (m.includes("\n") ? m : " "));
}

function splitBySentence(line: string): string[] {
	const result: string[] = [];
	let buf = "";
	for (const ch of line) {
		buf += ch;
		if (SENTENCE_DELIMS.test(ch)) {
			result.push(buf);
			buf = "";
		}
	}
	if (buf) result.push(buf);
	return result;
}

function forceSplitLong(s: string, maxLen: number): string[] {
	if (s.length <= maxLen) return [s];
	const res: string[] = [];
	let start = 0;
	while (start < s.length) {
		let end = Math.min(start + maxLen, s.length);
		if (end < s.length) {
			const cut = findBackwards(s, end, ["、", "，", ",", " ", "・", ";"]);
			if (cut > start + Math.floor(maxLen * 0.5)) end = cut;
		}
		res.push(s.slice(start, end));
		start = end;
	}
	return res;
}

function findBackwards(s: string, from: number, chars: string[]): number {
	for (let i = from; i >= 0; i--) {
		if (chars.includes(s[i])) return i + 1;
	}
	return from;
}

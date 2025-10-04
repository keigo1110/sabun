import { diff_match_patch, DIFF_DELETE, DIFF_INSERT, DIFF_EQUAL } from "diff-match-patch";

export type DiffOp = [number, string];

export function computeDiff(a: string, b: string): DiffOp[] {
	const dmp = new diff_match_patch();
	const diffs = dmp.diff_main(a, b);
	dmp.diff_cleanupSemantic(diffs);
	return diffs as DiffOp[];
}

export function renderDiffHTML(a: string, b: string): string {
	const diffs = computeDiff(a, b);
	let html = "";
	for (const [op, text] of diffs) {
		if (op === DIFF_EQUAL) {
			html += escape(text);
		} else if (op === DIFF_DELETE) {
			html += `<span class="del">${escape(text)}</span>`;
		} else if (op === DIFF_INSERT) {
			html += `<span class="ins">${escape(text)}</span>`;
		}
	}
	return html;
}

function escape(s: string) {
	return s
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;");
}

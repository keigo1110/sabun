import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
import { JSON_SCHEMA_FOR_SUGGESTION } from "@/lib/schema";

export const runtime = "nodejs";

function applyGlossary(text: string, glossary?: { from: string; to: string; mode?: string }[]) {
	if (!glossary || glossary.length === 0) return text;
	let result = text;
	for (const g of glossary) {
		if (!g.from) continue;
		try {
			if (g.mode === "regex") {
				const re = new RegExp(g.from, "g");
				result = result.replace(re, g.to ?? "");
			} else {
				const re = new RegExp(g.from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
				result = result.replace(re, g.to ?? "");
			}
		} catch {
			// ignore bad regex
		}
	}
	return result;
}

function mockSuggest(current: string, glossary?: { from: string; to: string; mode?: string }[]) {
	let edited = current;
	// simple filler cleanup
	edited = edited
		.replace(/\s*(あのー|えーと|そのー|なんか|ていうか|うん|まあ|そうだね|えっと|その)\s*/g, "")
		.replace(/\s+/g, " ")
		.trim();
	edited = applyGlossary(edited, glossary);
	const tags: string[] = [];
	if (edited !== current) tags.push("filler");
	return {
		edited,
		tags: tags.length ? tags : ["style"],
		risk: 0.1,
		notes: edited !== current ? ["フィラー/余分な空白を整理しました"] : ["変更は不要と判断"],
		uncertainSpans: [] as { start: number; end: number; reason?: string }[],
	};
}

export async function POST(req: NextRequest) {
    const { current, prev = [], next = [], glossary = [], policy, model } = await req.json();
	if (!current || typeof current !== "string") {
		return NextResponse.json({ error: "Invalid input" }, { status: 400 });
	}

	if (!process.env.OPENAI_API_KEY) {
		const json = mockSuggest(current, glossary);
		return NextResponse.json(json);
	}

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

    // Server-side model whitelist (safety)
    const ALLOWED_MODELS = new Set<string>([
        "gpt-5-nano-2025-08-07",
    ]);
    const envModel = process.env.OPENAI_MODEL;
    const selectedModel = envModel && envModel.length > 0
        ? envModel
        : (ALLOWED_MODELS.has(model) ? model : "gpt-4.1-mini");

	const system = `\nあなたは日本語の音声文字起こしの校正エディタ。\n- 誤変換・誤字脱字の修正\n- 不要フィラーの整理/削除（意味保持）\n- 句読点の自然な補助\n- 固有名詞は確信が持てないなら触れない。迷う箇所はuncertainSpansで示す\n- 断定的な外部知識の注入は禁止\n- 出力はJSONのみ\n`;

	const user = `\n【文】${current}\n\n【前後文脈（参考）】\n前:${Array.isArray(prev) ? prev.join("\n") : ""}\n後:${Array.isArray(next) ? next.join("\n") : ""}\n\n【グロッサリ】${glossary?.map((g: any) => `${g.from}=>${g.to}`).join(", ") || "なし"}\n\n【スタイル方針】${policy ?? "標準的な文語。会話の自然さは保持。"}\n`;

    try {
        const resp = await (client as any).responses.create({
            model: selectedModel,
            input: [
                { role: "system", content: system },
                { role: "user", content: user },
            ],
            // new API: response_format moved under text.format
            text: {
                format: {
                    name: "Suggestion",
                    type: "json_schema",
                    schema: JSON_SCHEMA_FOR_SUGGESTION as any,
                    strict: true,
                },
            },
        } as any);

        // Extract text from Responses API
        let text: string | undefined = (resp as any).output_text;
        if (!text) {
            const content = (resp as any).output?.[0]?.content;
            if (Array.isArray(content)) {
                const parts = content.map((c: any) => c?.text).filter(Boolean);
                text = parts.join("");
            }
        }
        if (!text) throw new Error("No text in response");
        const json = safeSuggestionParse(text);
        return NextResponse.json(json);
    } catch (err: any) {
        // Fallback to Chat Completions with JSON mode for broader model support
        console.error("/api/suggest Responses API failed, falling back to Chat Completions:", err?.message || err);
        try {
            const chat = await (client as any).chat.completions.create({
                model: selectedModel,
                messages: [
                    { role: "system", content: system + "\n出力は必ず有効なJSONのみ。" },
                    { role: "user", content: user + "\n上記のスキーマに合うJSONのみを返してください。" },
                ],
                response_format: { type: "json_object" },
            } as any);
            const text = chat?.choices?.[0]?.message?.content as string | undefined;
            if (!text) throw new Error("No text in chat completion");
            const json = safeSuggestionParse(text);
            return NextResponse.json(json);
        } catch (err2: any) {
            console.error("/api/suggest fallback failed:", err2?.message || err2);
            const status = typeof err2?.status === 'number' ? err2.status : (err2?.statusCode ?? 502);
            return NextResponse.json({ error: err2?.message ?? "OpenAI error" }, { status });
        }
    }
}

function safeSuggestionParse(text: string) {
    try {
        const obj = JSON.parse(text);
        const edited = typeof obj?.edited === 'string' ? obj.edited : '';
        const tags = Array.isArray(obj?.tags) ? obj.tags.filter((x: any) => typeof x === 'string') : [];
        const riskNum = Number(obj?.risk);
        const risk = Number.isFinite(riskNum) ? Math.min(1, Math.max(0, riskNum)) : 0.5;
        const notes = Array.isArray(obj?.notes) ? obj.notes.filter((x: any) => typeof x === 'string') : [];
        const uncertainSpans = Array.isArray(obj?.uncertainSpans)
            ? obj.uncertainSpans
                .filter((s: any) => s && Number.isInteger(s.start) && Number.isInteger(s.end))
                .map((s: any) => ({ start: s.start, end: s.end, reason: typeof s.reason === 'string' ? s.reason : undefined }))
            : [];
        return { edited, tags, risk, notes, uncertainSpans };
    } catch {
        return { edited: '', tags: ["style"], risk: 0.5, notes: ["invalid JSON from model"], uncertainSpans: [] };
    }
}

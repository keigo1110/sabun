export const JSON_SCHEMA_FOR_SUGGESTION = {
	type: "object",
	properties: {
		edited: { type: "string" },
		tags: { type: "array", items: { type: "string" } },
		risk: { type: "number", minimum: 0, maximum: 1 },
		notes: { type: "array", items: { type: "string" } },
		uncertainSpans: {
			type: "array",
			items: {
				type: "object",
				properties: {
					start: { type: "integer", minimum: 0 },
					end: { type: "integer", minimum: 0 },
					reason: { type: "string" },
				},
                required: ["start", "end", "reason"],
                additionalProperties: false,
			},
		},
	},
    required: ["edited", "tags", "risk", "notes", "uncertainSpans"],
	additionalProperties: false,
} as const;

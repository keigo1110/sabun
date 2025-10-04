"use client";
import dynamic from "next/dynamic";
import { useMemo, useCallback, useRef, useEffect } from "react";

const DiffEditor = dynamic(() => import("@monaco-editor/react").then(m => m.DiffEditor), { ssr: false });

export function InlineDiff({ original, modified, onChange, revealLine, highlightRange, suppressDiff }: { original: string; modified: string; onChange?: (fullModified: string) => void; revealLine?: number; highlightRange?: { start: number; end: number }; suppressDiff?: boolean }) {
	const options = useMemo(() => ({
		readOnly: false,
		renderSideBySide: false,
		wordWrap: "on" as const,
		scrollBeyondLastLine: false,
		minimap: { enabled: false },
		automaticLayout: true,
		lineNumbers: "off" as const,
		originalEditable: false,
		renderIndicators: true,
	}), [onChange]);

	const beforeMount = useCallback((monaco: any) => {
		monaco.editor.defineTheme("lp-diff", {
			base: "vs",
			inherit: true,
			rules: [],
			colors: {
				"diffEditor.insertedTextBackground": "#16a34a33",
				"diffEditor.removedTextBackground": "#dc262633",
				"diffEditor.insertedLineBackground": "#16a34a1a",
				"diffEditor.removedLineBackground": "#dc26261a",
				"editorOverviewRuler.addedForeground": "#16a34a99",
				"editorOverviewRuler.deletedForeground": "#dc262699",
			},
		});
	}, []);

	const editorRef = useRef<any>(null);
    const originalModelRef = useRef<any>(null);
    const modifiedModelRef = useRef<any>(null);
	const monacoRef = useRef<any>(null);
	const decoIdsRef = useRef<string[] | null>(null);
    const mirrorDisposableRef = useRef<any>(null);

useEffect(() => {
		const model = modifiedModelRef.current;
		if (model && typeof modified === "string" && model.getValue() !== modified) {
			model.setValue(modified);
		}
	}, [modified]);

    useEffect(() => {
        if (suppressDiff) return; // when suppressing diff, mirroring handles original model
        const model = originalModelRef.current;
        if (model && typeof original === "string" && model.getValue() !== original) {
            model.setValue(original);
        }
    }, [original, suppressDiff]);

    // mirror modified -> original to suppress visual diffs when requested
    useEffect(() => {
        const orig = originalModelRef.current;
        const mod = modifiedModelRef.current;
        const monaco = monacoRef.current;
        if (!monaco || !orig || !mod) return;
        if (mirrorDisposableRef.current) {
            try { mirrorDisposableRef.current.dispose?.(); } catch {}
            mirrorDisposableRef.current = null;
        }
        if (suppressDiff) {
            // set once and keep mirroring subsequent edits
            if (orig.getValue() !== mod.getValue()) orig.setValue(mod.getValue());
            mirrorDisposableRef.current = mod.onDidChangeContent(() => {
                try { orig.setValue(mod.getValue()); } catch {}
            });
        }
        return () => {
            if (mirrorDisposableRef.current) {
                try { mirrorDisposableRef.current.dispose?.(); } catch {}
                mirrorDisposableRef.current = null;
            }
        };
    }, [suppressDiff]);

	// apply highlight decoration for current focus range
	useEffect(() => {
		const editor = editorRef.current;
		const monaco = monacoRef.current;
		const modifiedEditor = editor?.getModifiedEditor?.();
		const model = modifiedEditor?.getModel?.();
		if (!monaco || !modifiedEditor || !model) return;
		const start = Math.max(1, highlightRange?.start ?? 0);
		const end = Math.max(start, highlightRange?.end ?? 0);
		const newDecos = modifiedEditor.deltaDecorations(decoIdsRef.current || [], [
			{
				range: new monaco.Range(start, 1, end, 1),
				options: { isWholeLine: true, className: "lp-highlight-line" }
			}
		]);
		decoIdsRef.current = newDecos;
		return () => {
			try { modifiedEditor.deltaDecorations(decoIdsRef.current || [], []); } catch {}
		};
	}, [highlightRange?.start, highlightRange?.end]);

	return (
		<div className="h-[60dvh] border rounded overflow-hidden">
			<DiffEditor
				original={original}
				modified={modified}
				language="markdown"
				theme="lp-diff"
				beforeMount={beforeMount as any}
				options={options as any}
				onMount={(editor: any, monaco: any) => {
					editorRef.current = editor;
					monacoRef.current = monaco;
					if (!onChange) return;
					// capture models for later prop-sync
					const mod = editor.getModifiedEditor?.()?.getModel?.() ?? editor.getModel?.()?.modified;
					const orig = editor.getOriginalEditor?.()?.getModel?.() ?? editor.getModel?.()?.original;
					modifiedModelRef.current = mod || null;
					originalModelRef.current = orig || null;
					if (mod) {
						mod.onDidChangeContent(() => {
							onChange(mod.getValue());
						});
					}
					// Reveal target line for focus navigation
					if (typeof revealLine === 'number' && revealLine > 0) {
						const modifiedEditor = editor.getModifiedEditor?.();
                if (modifiedEditor?.revealLineInCenter) {
							modifiedEditor.revealLineInCenter(revealLine);
						}
					}
				}}
			/>
		</div>
	);
}

"use client";
import { useState, useCallback } from "react";
import { Modal } from "@/components/Modal";
import { GlossaryPanel } from "@/components/GlossaryPanel";
import { SettingsPanel } from "@/components/SettingsPanel";
import { OriginalViewer } from "@/components/OriginalViewer";

export function Header() {
	const [openGlossary, setOpenGlossary] = useState(false);
	const [openSettings, setOpenSettings] = useState(false);
    const [openOriginal, setOpenOriginal] = useState(false);
    const [settingsDraft, setSettingsDraft] = useState<{ model?: string; policy?: string } | undefined>();
    const handleSettingsChange = useCallback((v: { model?: string; policy?: string }) => setSettingsDraft(v), []);

    return (
        <header className="h-12 border-b flex items-center justify-between px-4 bg-white/80 backdrop-blur">
            <div className="font-semibold">SABUN</div>
			<div className="flex items-center gap-2">
                <button className="px-3 py-1.5 border rounded" onClick={() => setOpenOriginal(true)}>原文</button>
				<button className="px-3 py-1.5 border rounded" onClick={() => setOpenGlossary(true)}>グロッサリ</button>
				<button className="px-3 py-1.5 border rounded" onClick={() => setOpenSettings(true)}>設定</button>
			</div>

			<Modal open={openGlossary} title="グロッサリ" onClose={() => setOpenGlossary(false)}>
				<GlossaryPanel />
			</Modal>
            <Modal
                open={openSettings}
                title="設定"
                onClose={() => {
                    // SettingsPanelの保存ボタンでZustandに反映されているが、念のためドラフトがあれば適用
                    if (settingsDraft) {
                        // 遅延反映（競合防止）: SettingsPanel側ボタンを押さず閉じた時の保険
                        try {
                            const { useStore } = require("@/lib/store");
                            useStore.getState().setSettings(settingsDraft);
                        } catch {}
                    }
                    setOpenSettings(false);
                }}
                closeLabel="保存"
            >
                <SettingsPanel value={settingsDraft} onChange={handleSettingsChange} />
			</Modal>
            <Modal open={openOriginal} title="原文全体" onClose={() => setOpenOriginal(false)}>
                <OriginalViewer />
            </Modal>
		</header>
	);
}

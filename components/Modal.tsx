"use client";
import { ReactNode, useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { createPortal } from "react-dom";

export function Modal({ open, title, onClose, children, closeLabel }: {
    open: boolean;
    title?: string;
    onClose: () => void;
    children: ReactNode;
    closeLabel?: string;
}) {
    useEffect(() => {
        if (!open) return;
        function onKey(e: KeyboardEvent) {
            if (e.key === "Escape") onClose();
        }
        window.addEventListener("keydown", onKey);
        // lock scroll while modal open
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            window.removeEventListener("keydown", onKey);
            document.body.style.overflow = prevOverflow;
        };
    }, [open, onClose]);

    const [mounted, setMounted] = useState(false);
    useEffect(() => { setMounted(true); }, []);

    const el = useMemo(() => {
        if (typeof window === "undefined") return null as any;
        let root = document.getElementById("modal-root");
        if (!root) {
            root = document.createElement("div");
            root.id = "modal-root";
            document.body.appendChild(root);
        }
        return root;
    }, []);

    if (!mounted || !el) return null;
    return createPortal(
        <div className={clsx("fixed inset-0 z-[1000]", !open && "pointer-events-none")}
            aria-hidden={!open}
            role="dialog" aria-modal="true"
        >
            <div className={clsx("absolute inset-0 bg-black/40 transition-opacity", open ? "opacity-100" : "opacity-0")}
                onClick={onClose}
            />
            <div className={clsx("absolute inset-0 flex items-start justify-center p-4", open ? "" : "invisible")}
                onClick={(e)=>e.stopPropagation()}
            >
                <div className="w-full max-w-3xl bg-white rounded shadow-xl border mt-10">
                    <div className="flex items-center justify-between px-4 h-12 border-b">
                        <div className="font-medium">{title}</div>
                        <button className="text-sm text-gray-600" onClick={onClose}>{closeLabel ?? "閉じる"}</button>
                    </div>
                    <div className="p-4">
                        {children}
                    </div>
                </div>
            </div>
        </div>,
        el
    );
}

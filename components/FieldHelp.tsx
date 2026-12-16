"use client";

import { CircleHelp } from "lucide-react";
import { useId, useLayoutEffect, useRef, useState } from "react";

export default function FieldHelp({ label, help }: { label: string; help: string }) {
    const id = useId();
    const trigger = useRef<HTMLSpanElement>(null);
    const tip = useRef<HTMLSpanElement>(null);
    const [mode, setMode] = useState<"hover" | "focus" | "pinned" | null>(null);
    const open = mode !== null;

    useLayoutEffect(() => {
        const anchor = trigger.current;
        const bubble = tip.current;
        if (!open || !anchor || !bubble) return;

        const position = () => {
            const rect = anchor.getBoundingClientRect();
            const center = rect.left + rect.width / 2;
            const half = bubble.offsetWidth / 2;
            const edge = document.documentElement.clientWidth - half - 12;
            const shift = Math.min(edge, Math.max(half + 12, center)) - center;
            bubble.style.setProperty("--tip-shift", shift + "px");
            bubble.classList.toggle("below", rect.top < bubble.offsetHeight + 8);
        };
        const dismiss = (event: Event) => {
            if (event.target instanceof Node && !anchor.contains(event.target)) setMode(null);
        };
        const switchHelp = (event: PointerEvent) => {
            if (event.target instanceof Element && event.target.closest(".help-anchor")) dismiss(event);
        };
        const escape = (event: KeyboardEvent) => {
            if (event.key === "Escape") setMode(null);
        };

        position();
        window.addEventListener("resize", position);
        window.addEventListener("scroll", position, { passive: true });
        document.addEventListener("pointerover", switchHelp);
        document.addEventListener("pointerdown", dismiss);
        document.addEventListener("focusin", dismiss);
        document.addEventListener("keydown", escape);
        return () => {
            window.removeEventListener("resize", position);
            window.removeEventListener("scroll", position);
            document.removeEventListener("pointerover", switchHelp);
            document.removeEventListener("pointerdown", dismiss);
            document.removeEventListener("focusin", dismiss);
            document.removeEventListener("keydown", escape);
        };
    }, [open]);

    return (
        <span className="help-anchor" ref={trigger}
            onPointerEnter={event => {
                if (event.pointerType === "mouse") setMode(current => current ?? "hover");
            }}
            onPointerLeave={() => setMode(current => current === "hover" ? null : current)}>
            <button type="button" className="field-help" aria-label={label + " 설명"}
                aria-describedby={id} aria-expanded={open}
                onFocus={event => { if (event.currentTarget.matches(":focus-visible")) setMode("focus"); }}
                onBlur={() => setMode(null)}
                onClick={() => setMode(current => current === "pinned" ? null : "pinned")}>
                <CircleHelp size={16} aria-hidden />
            </button>
            <span ref={tip} role="tooltip" id={id} className="help-tooltip" hidden={!open}>
                <span>{help}</span>
            </span>
        </span>
    );
}

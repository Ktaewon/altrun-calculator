"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

const key = "theme-preference";
const options = [
    { value: "light", label: "라이트", Icon: Sun },
    { value: "dark", label: "다크", Icon: Moon },
    { value: "system", label: "시스템 설정", Icon: Monitor },
] as const;

function subscribe(handler: () => void) {
    window.addEventListener("storage", handler);
    window.addEventListener("themechange", handler);
    return () => {
        window.removeEventListener("storage", handler);
        window.removeEventListener("themechange", handler);
    };
}

function preference() {
    try {
        const stored = localStorage.getItem(key);
        if (stored === "system" || stored === "dark") return stored;
        return "light";
    } catch {
        return document.documentElement.dataset.preference || "light";
    }
}

export default function ThemeToggle() {
    const selected = useSyncExternalStore(subscribe, preference, () => "light");

    useEffect(() => {
        const query = window.matchMedia("(prefers-color-scheme: dark)");
        const apply = () => {
            const theme = selected === "system" ? (query.matches ? "dark" : "light") : selected;
            document.documentElement.dataset.theme = theme;
            document.documentElement.style.colorScheme = theme;
        };
        apply();
        query.addEventListener("change", apply);
        return () => query.removeEventListener("change", apply);
    }, [selected]);

    return (
        <div className="theme-toggle" role="group" aria-label="화면 테마">
            {options.map(({ value, label, Icon }) => (
                <button key={value} title={label} aria-label={label} aria-pressed={selected === value}
                    onClick={() => {
                        try {
                            localStorage.setItem(key, value);
                        } catch {
                            document.documentElement.dataset.preference = value;
                        }
                        window.dispatchEvent(new Event("themechange"));
                    }}>
                    <Icon size={17} aria-hidden />
                </button>
            ))}
        </div>
    );
}

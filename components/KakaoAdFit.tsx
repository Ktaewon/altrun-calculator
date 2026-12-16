"use client";

import { useEffect, useSyncExternalStore } from "react";

let sdkLoaded = false;

interface AdUnit {
    unit: string;
    width: number;
    height: number;
}

interface KakaoAdFitProps {
    pc?: AdUnit;
    mobile?: AdUnit;
    className?: string;
}

const mobileQuery = "(max-width: 800px)";

function subscribe(handler: () => void) {
    const media = window.matchMedia(mobileQuery);
    media.addEventListener("change", handler);
    return () => media.removeEventListener("change", handler);
}

export function CalculatorAd() {
    const pc = process.env.NEXT_PUBLIC_KAKAO_ADFIT_PC_UNIT;
    const mobile = process.env.NEXT_PUBLIC_KAKAO_ADFIT_MOBILE_UNIT;
    if (!pc || !mobile) return null;

    return (
        <div className="ad-section" aria-label="광고">
            <KakaoAdFit pc={{ unit: pc, width: 728, height: 90 }} mobile={{ unit: mobile, width: 320, height: 100 }} />
        </div>
    );
}

export default function KakaoAdFit({ pc, mobile, className }: KakaoAdFitProps) {
    const isMobile = useSyncExternalStore(
        subscribe,
        () => window.matchMedia(mobileQuery).matches,
        () => null
    );
    const ad = isMobile === null ? undefined : isMobile ? mobile : pc;

    useEffect(() => {
        if (ad?.unit && !sdkLoaded) {
            sdkLoaded = true;
            const script = document.createElement("script");
            script.src = "//t1.daumcdn.net/kas/static/ba.min.js";
            script.async = true;
            document.body.appendChild(script);
        }
    }, [ad?.unit]);

    if (isMobile === null) return null;

    if (!ad?.unit) {
        if (process.env.NODE_ENV === "development") {
            console.warn("KakaoAdFit skipped: data-ad-unit is not configured.");
        }
        return null;
    }

    return (
        <ins
            key={ad.unit}
            className={`kakao_ad_area${className ? ` ${className}` : ""}`}
            style={{ display: "none" }}
            data-ad-unit={ad.unit}
            data-ad-width={String(ad.width)}
            data-ad-height={String(ad.height)}
        />
    );
}

"use client";

import { useEffect, useRef, useState } from "react";

function getCoupangDisclosure() {
    return process.env.NEXT_PUBLIC_COUPANG_PARTNERS_DISCLOSURE ||
        "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.";
}

function parseEnvNumber(value: string | undefined, fallback: number) {
    const parsed = value ? Number(value) : fallback;
    return Number.isFinite(parsed) ? parsed : fallback;
}

export default function CoupangDynamicBanner() {
    const slot = useRef<HTMLElement>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setVisible(true);
                observer.disconnect();
            }
        }, { rootMargin: "180px" });
        observer.observe(slot.current!);
        return () => observer.disconnect();
    }, []);

    const mobileBannerId = parseEnvNumber(process.env.NEXT_PUBLIC_COUPANG_DYNAMIC_MOBILE_ID, 989770);
    const pcBannerId = parseEnvNumber(process.env.NEXT_PUBLIC_COUPANG_DYNAMIC_PC_ID, 989765);
    const trackingCode = process.env.NEXT_PUBLIC_COUPANG_TRACKING_CODE || "AF2405874";
    const fallbackUrl = process.env.NEXT_PUBLIC_COUPANG_SELF_PHONE_URL || "https://link.coupang.com/a/dO199u8mv6";

    const bannerHtml = `
        <!doctype html>
        <html lang="ko">
            <head>
                <meta charset="utf-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <style>
                    * { box-sizing: border-box; }
                    html, body { margin: 0; padding: 0; background: transparent; overflow: hidden; }
                    body { display: flex; justify-content: center; align-items: center; min-height: 100px; font-family: Arial, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; }
                    #fallback { display: flex; width: 100%; max-width: 720px; min-height: 100px; border: 1px solid #d6dce5; border-radius: 12px; background: #fff; color: #182337; text-decoration: none; align-items: center; justify-content: space-between; gap: 12px; padding: 18px 22px; }
                    #fallback strong { display: block; font-size: 16px; line-height: 1.25; }
                    #fallback span span { display: block; color: #627087; font-size: 13px; line-height: 1.4; margin-top: 5px; }
                    #fallback em { flex: 0 0 auto; border-radius: 9px; background: #265fef; color: #fff; font-size: 13px; font-style: normal; font-weight: 700; padding: 9px 13px; white-space: nowrap; }
                    @media (prefers-color-scheme: dark) {
                        #fallback { border-color: #424f65; background: #1b222f; color: #f1f5ff; }
                        #fallback span span { color: #a2b1c9; }
                    }
                    @media (max-width: 640px) {
                        #fallback { min-height: 100px; padding: 15px 16px; }
                        #fallback strong { font-size: 16px; }
                        #fallback span span { font-size: 12px; }
                    }
                    @media (max-width: 359px) {
                        #fallback span span { display: none; }
                    }
                </style>
            </head>
            <body>
                <a id="fallback" href=${JSON.stringify(fallbackUrl)} target="_blank" rel="nofollow sponsored noopener noreferrer">
                    <span>
                        <strong>쿠팡에서 자급제폰 가격 확인하기</strong>
                        <span>자급제폰과 휴대폰 액세서리 혜택을 새 탭에서 확인하세요</span>
                    </span>
                    <em>바로가기</em>
                </a>
                <script>
                    (function () {
                        var fallback = document.getElementById("fallback");
                        var script = document.createElement("script");
                        var rendered = false;

                        function showFallback() {
                            if (fallback) fallback.style.display = "flex";
                        }

                        function renderBanner() {
                            if (!window.PartnersCoupang || !window.PartnersCoupang.G) {
                                showFallback();
                                return;
                            }

                            try {
                                var isMobile = window.matchMedia("(max-width: 640px)").matches;
                                if (fallback) fallback.style.display = "none";
                                rendered = true;
                                new window.PartnersCoupang.G({
                                    "id": isMobile ? ${mobileBannerId} : ${pcBannerId},
                                    "template": "carousel",
                                    "trackingCode": ${JSON.stringify(trackingCode)},
                                    "width": isMobile ? "360" : "720",
                                    "height": "100",
                                    "tsource": ""
                                });
                            } catch (error) {
                                rendered = false;
                                showFallback();
                            }
                        }

                        script.src = "https://ads-partners.coupang.com/g.js";
                        script.async = true;
                        script.onload = renderBanner;
                        script.onerror = showFallback;
                        document.head.appendChild(script);
                        window.setTimeout(function () {
                            if (!rendered) showFallback();
                        }, 2500);
                    })();
                </script>
            </body>
        </html>
    `;

    return (
        <aside className="coupang-dynamic-banner" ref={slot}>
            {visible ? (
                <iframe
                    className="coupang-dynamic-banner-frame"
                    title="쿠팡 파트너스 다이내믹 배너"
                    srcDoc={bannerHtml}
                    width="100%"
                    height="100"
                    frameBorder="0"
                    scrolling="no"
                    referrerPolicy="unsafe-url"
                />
            ) : <div className="coupang-dynamic-banner-frame" />}
            <p className="affiliate-disclosure">{getCoupangDisclosure()}</p>
        </aside>
    );
}

"use client";

import { useRef, useState } from "react";
import Image from "next/image";

function getCoupangDisclosure() {
    return process.env.NEXT_PUBLIC_COUPANG_PARTNERS_DISCLOSURE ||
        "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.";
}

export default function CoupangEventBanner() {
    const [imageFailed, setImageFailed] = useState(false);
    const imageRef = useRef<HTMLImageElement | null>(null);
    const href = "https://link.coupang.com/a/dO0dhjGqrY";

    const captureImage = (image: HTMLImageElement | null) => {
        imageRef.current = image;
        if (image?.complete && image.naturalWidth === 0) {
            window.setTimeout(() => setImageFailed(true), 0);
        }
    };

    return (
        <aside className="coupang-event-slot">
            <a
                className={imageFailed ? "coupang-event-banner coupang-fallback-banner" : "coupang-event-banner"}
                href={href}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                referrerPolicy="unsafe-url"
            >
                {imageFailed ? (
                    <span>
                        <strong>쿠팡 이벤트 확인하기</strong>
                        <small>자급제폰과 휴대폰 액세서리 혜택을 새 탭에서 확인하세요</small>
                    </span>
                ) : (
                    <Image
                        unoptimized
                        width={728}
                        height={90}
                        ref={captureImage}
                        src="https://ads-partners.coupang.com/banners/989766?subId=&traceId=V0-301-5f9bd61900e673c0-I989766&w=728&h=90"
                        alt="쿠팡 이벤트 배너"
                        loading="lazy"
                        onLoad={(event) => {
                            if (event.currentTarget.naturalWidth === 0) {
                                setImageFailed(true);
                            }
                        }}
                        onError={() => setImageFailed(true)}
                    />
                )}
            </a>
            <p className="affiliate-disclosure">{getCoupangDisclosure()}</p>
        </aside>
    );
}

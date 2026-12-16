import type { Metadata } from "next";
import CoupangDynamicBanner from "@/components/CoupangDynamicBanner";
import Calculator from "@/components/Calculator";
import { CalculatorAd } from "@/components/KakaoAdFit";
import { siteDescription, siteKeywords, siteName, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
    title: "휴대폰 비용 계산기",
    description:
        "휴대폰 요금 계산기와 유지비 계산기로 공시지원금, 선택약정, 자급제, 알뜰런 시나리오별 총 비용과 월 평균을 비교합니다.",
    keywords: [...siteKeywords, "휴대폰 비용 계산기", "휴대폰 총비용 비교"],
    alternates: {
        canonical: "/",
    },
    openGraph: {
        title: "휴대폰 비용 계산기 | 요금제 · 구매비 · 알뜰런 비교",
        description:
            "공시지원금, 선택약정, 자급제, 알뜰런 시나리오를 한 화면에서 비교하는 휴대폰 유지비 계산기입니다.",
        url: "/",
    },
    twitter: {
        title: "휴대폰 비용 계산기",
        description:
            "휴대폰 요금 계산기이자 유지비 계산기로 여러 구매 방식의 총 비용을 비교합니다.",
    },
};

export default function Home() {
    const webApplicationJsonLd = {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: siteName,
        url: siteUrl,
        applicationCategory: "FinanceApplication",
        operatingSystem: "All",
        inLanguage: "ko-KR",
        description: siteDescription,
        offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "KRW",
        },
        featureList: [
            "휴대폰 요금 계산",
            "휴대폰 유지비 계산",
            "공시지원금 비교",
            "선택약정 비교",
            "자급제 비교",
            "알뜰런 시나리오 비교",
        ],
    };

    return (
        <div className="shell">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(webApplicationJsonLd) }}
            />
            <Calculator />
            <CalculatorAd />
            <CoupangDynamicBanner />
            <CalculatorAd />
        </div>
    );
}

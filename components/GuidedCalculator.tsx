"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Pencil } from "lucide-react";
import CoupangDynamicBanner from "@/components/CoupangDynamicBanner";
import { CalculatorAd } from "@/components/KakaoAdFit";
import { calculatePhoneCosts, formatNumber, methodNames } from "@/lib/phone-calculator";
import { Comparison, CopyResults } from "./Comparison";
import FieldHelp from "./FieldHelp";
import { DeviceFields, MvnoFields, PeriodPicker, PlanFields, QuoteField } from "./QuoteFields";
import { useQuote } from "./QuoteProvider";
import TimingChart from "./TimingChart";

const steps = [
    { name: "기기값", title: "휴대폰 가격은 얼마인가요?", guide: "출고가와 자급제로 직접 살 때의 가격을 각각 적어 주세요. 미리 채워 둔 금액은 예시예요." },
    { name: "사용 기간", title: "얼마나 오래 사용할까요?", guide: "모든 구매 방식을 같은 기간으로 비교해요. 알뜰폰을 쓴다면 매월 낼 요금도 입력하세요." },
    { name: "공시지원금", title: "기기값을 얼마나 할인받나요?", guide: "공시지원금 견적에 적힌 지원금과 요금을 입력하세요. 해당하지 않는 할인이나 부가서비스는 0원으로 바꿔 주세요." },
    { name: "선택약정", title: "요금 할인 조건은 어떻게 되나요?", guide: "할인 전 요금과 할인율을 적어 주세요. 알뜰폰으로 옮길 경우를 비교하려면 이동 시점도 정해 주세요." },
    { name: "확인", title: "견적이 맞는지 확인해 주세요", guide: "수정할 항목을 누르면 그 단계로 돌아갈 수 있어요." },
];

const defaultCoupangSelfPhoneUrl = "https://link.coupang.com/a/dO199u8mv6";
const defaultCoupangSearchUrl = "https://coupa.ng/cmWbCk";

function buildSelfPhoneUrl(modelName: string) {
    const query = encodeURIComponent(modelName.trim() || "자급제폰");
    const url = process.env.NEXT_PUBLIC_COUPANG_SELF_PHONE_URL || defaultCoupangSelfPhoneUrl;
    if (url.includes("{query}")) return url.replace("{query}", query);
    return url.endsWith("=") ? url + query : url;
}

function buildCoupangSearchUrl(modelName: string) {
    const baseUrl = process.env.NEXT_PUBLIC_COUPANG_PHONE_SEARCH_URL ||
        process.env.NEXT_PUBLIC_COUPANG_SEARCH_WIDGET_URL ||
        defaultCoupangSearchUrl;
    const keyword = modelName.trim();
    const query = encodeURIComponent(keyword || "자급제폰");

    if (baseUrl.includes("{query}")) return baseUrl.replace("{query}", query);
    if (baseUrl.endsWith("=")) return `${baseUrl}${query}`;
    if (!keyword) return baseUrl;

    try {
        const searchUrl = new URL(baseUrl);
        searchUrl.searchParams.set("q", keyword);
        searchUrl.searchParams.set("keyword", keyword);
        return searchUrl.toString();
    } catch {
        const separator = baseUrl.includes("?") ? "&" : "?";
        return `${baseUrl}${separator}q=${query}&keyword=${query}`;
    }
}

function getDisclosure() {
    return process.env.NEXT_PUBLIC_COUPANG_PARTNERS_DISCLOSURE ||
        "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.";
}

export default function GuidedCalculator() {
    const { inputs, model, setModel } = useQuote();
    const [step, setStep] = useState(0);
    const [editing, setEditing] = useState(false);
    const heading = useRef<HTMLHeadingElement>(null);
    const current = steps[step];
    const review = steps.length - 1;
    const finished = step === steps.length;
    const result = calculatePhoneCosts(inputs);

    function goTo(next: number, edit = false) {
        setStep(next);
        setEditing(edit);
        requestAnimationFrame(() => {
            heading.current?.focus({ preventScroll: true });
            window.scrollTo({ top: 0 });
        });
    }

    return (
        <div className="guided">
            <header className="page-heading">
                <h1 ref={heading} tabIndex={-1}>{finished ? "비교 결과" : "단계별 계산"}</h1>
                {finished && <CopyResults result={result} />}
            </header>
            {finished ? (
                <>
                    <div className="review-heading">
                        <h2>{model.trim() || "휴대폰"} · {inputs.totalPeriod}개월</h2>
                        <button className="secondary-btn" onClick={() => goTo(review)}><Pencil size={15} />입력 수정</button>
                    </div>
                    <Comparison result={result} />
                    <TimingChart result={result} />
                </>
            ) : (
                <section className="panel step-panel">
                    <ol className="step-nav" aria-label="계산 순서">
                        {steps.map(({ name }, i) => (
                            <li key={name}>
                                <button aria-current={i === step ? "step" : undefined}
                                    disabled={i > step && !editing}
                                    onClick={() => goTo(i, (step === review || editing) && i < review)}>
                                    <span>{i < step ? <Check size={16} aria-hidden /> : i + 1}</span>
                                    {name}
                                </button>
                            </li>
                        ))}
                    </ol>
                    <h2>{current.title}</h2>
                    <p className="step-guide">{current.guide}</p>
                    <div className="step-fields" key={step}>
                        {step === 0 && <>
                            <div className="model-input">
                                <div className="field-label">
                                    <label htmlFor="phone-model">모델명 (선택)</label>
                                    <FieldHelp label="모델명" help="비교할 휴대폰 이름이에요. 결과를 복사하거나 자급제 가격을 검색할 때 쓰고, 비용 계산에는 영향을 주지 않아요." />
                                </div>
                                <label className="field-box">
                                    <input id="phone-model" value={model} placeholder="예) 갤럭시 S25, 아이폰 16" maxLength={80}
                                        onChange={event => setModel(event.target.value)} />
                                </label>
                            </div>
                            <DeviceFields />
                        </>}
                        {step === 1 && <><PeriodPicker /><MvnoFields /></>}
                        {step === 2 && <PlanFields plan="public" />}
                        {step === 3 && <><PlanFields plan="select" /><QuoteField name="mvnoMoveMonths" /></>}
                        {step === review && (
                            <Review onEdit={index => goTo(index, true)} />
                        )}
                    </div>
                    <div className="guided-actions">
                        {step > 0 && !editing && (
                            <button className="secondary-btn" onClick={() => goTo(step - 1)}>
                                <ArrowLeft size={17} />이전
                            </button>
                        )}
                        <button className="primary-btn" onClick={() => goTo(editing ? review : step + 1)}>
                            {editing ? "수정 완료" : step === review ? "결과 보기" : `다음 · ${steps[step + 1].name}`}
                            <ArrowRight size={17} />
                        </button>
                    </div>
                </section>
            )}
            {step === 0 && <CoupangSearchWidget modelName={model} />}
            {step === review && <CalculatorAd />}
            {(step === review || finished) && (
                <AffiliateCard
                    title="자급제 가격 확인하기"
                    body="구매가가 달라졌다면 기기값을 바꿔 다시 비교해 보세요."
                    href={buildSelfPhoneUrl(model)}
                    cta="쿠팡에서 보기"
                />
            )}
            <CoupangDynamicBanner />
        </div>
    );
}

function Review({ onEdit }: { onEdit: (index: number) => void }) {
    const { inputs, model } = useQuote();
    const result = calculatePhoneCosts(inputs);
    const items = [
        `출고가 ${formatNumber(inputs.devicePrice)}원 · 자급제 ${formatNumber(inputs.selfPurchasePrice)}원`,
        `${inputs.totalPeriod}개월 · 알뜰폰 월 ${formatNumber(inputs.mvnoPlanCost)}원`,
        `${formatNumber(inputs.publicSubsidy)}원 · ${inputs.publicMinMonths}개월 유지`,
        `${inputs.selectDiscountRate}% 할인 · 추가지원금 ${formatNumber(inputs.selectExtraSubsidy)}원 · ${inputs.mvnoMoveMonths >= inputs.totalPeriod ? "기간 내 이동 없음" : inputs.mvnoMoveMonths + "개월 후 이동"}`,
    ];
    return (
        <div className="review">
            {model.trim() && <h3>{model}</h3>}
            {items.map((item, i) => (
                <button key={item} onClick={() => onEdit(i)}>
                    <strong>{steps[i].name}</strong>
                    <span>{item}</span>
                    <Pencil size={16} aria-hidden />
                </button>
            ))}
            <p>예상 최저 비용 · {methodNames[result.bestIndex]} <strong>{formatNumber(result.methods[result.bestIndex].total)}원</strong></p>
        </div>
    );
}

function AffiliateCard({ title, body, href, cta }: { title: string; body: string; href: string; cta: string }) {
    return (
        <aside className="affiliate-card">
            <div>
                <span className="affiliate-label">쿠팡 파트너스</span>
                <h3>{title}</h3>
                <p>{body}</p>
                <p className="affiliate-disclosure">{getDisclosure()}</p>
            </div>
            <a className="primary-btn" href={href} target="_blank" rel="nofollow sponsored noopener noreferrer">
                {cta}
            </a>
        </aside>
    );
}

function CoupangSearchWidget({ modelName }: { modelName: string }) {
    const trimmedModelName = modelName.trim();
    const searchHref = buildCoupangSearchUrl(trimmedModelName);
    const [copied, setCopied] = useState(false);

    const copyModelName = async () => {
        if (!trimmedModelName) return;
        try {
            await navigator.clipboard.writeText(trimmedModelName);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
        } catch {
            const textarea = document.createElement("textarea");
            textarea.value = trimmedModelName;
            textarea.setAttribute("readonly", "");
            textarea.style.position = "fixed";
            textarea.style.top = "-9999px";
            document.body.appendChild(textarea);
            textarea.select();
            const success = document.execCommand("copy");
            document.body.removeChild(textarea);
            setCopied(success);
            if (success) {
                window.setTimeout(() => setCopied(false), 1500);
            }
        }
    };

    return (
        <aside className="coupang-widget-card">
            <div className="coupang-widget-copy">
                <span className="affiliate-label">쿠팡 파트너스</span>
                <h3>자급제 가격 확인하기</h3>
                <p>
                    {trimmedModelName
                        ? `${trimmedModelName} 기준으로 쿠팡 검색을 열고, 확인한 구매가를 자급제 구매가에 입력하세요.`
                        : "모델명이나 제품명을 검색해서 자급제 가격을 확인해보세요."}
                </p>
                {trimmedModelName && (
                    <div className="coupang-model-chip-row">
                        <span className="coupang-model-chip">{trimmedModelName}</span>
                        <button className="coupang-copy-btn" type="button" onClick={copyModelName}>
                            {copied ? "복사됨" : "모델명 복사"}
                        </button>
                    </div>
                )}
                <p className="affiliate-disclosure">{getDisclosure()}</p>
            </div>
            <a
                className="coupang-search-widget"
                href={searchHref}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                referrerPolicy="unsafe-url"
            >
                <span>{trimmedModelName || "자급제폰"}</span>
                <strong>쿠팡에서 검색</strong>
            </a>
        </aside>
    );
}

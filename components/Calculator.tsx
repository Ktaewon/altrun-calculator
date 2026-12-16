"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { ArrowLeftRight, ArrowRight, ArrowUp, BadgePercent, BookOpen, ChevronDown, RotateCcw, SlidersHorizontal, TicketPercent, X, type LucideIcon } from "lucide-react";
import { calculatePhoneCosts, formatNumber } from "@/lib/phone-calculator";
import { Comparison, CopyResults, MobileSummary } from "./Comparison";
import { DeviceFields, MvnoFields, PeriodPicker, PlanFields, QuoteField } from "./QuoteFields";
import { useQuote } from "./QuoteProvider";
import TimingChart from "./TimingChart";
import CoupangEventBanner from "./CoupangEventBanner";
import FieldHelp from "./FieldHelp";

function PlanSection({ title, Icon, summary, help, content }: {
    title: string; Icon: LucideIcon; summary: string; help: string; content: ReactNode;
}) {
    const id = useId();
    const [open, setOpen] = useState(false);
    return (
        <div className="plan-section">
            <div className="plan-heading">
                <button type="button" aria-expanded={open} aria-controls={id} aria-describedby={id + "-summary"}
                    onClick={() => setOpen(!open)}>
                    <Icon size={20} aria-hidden />
                    {title}
                </button>
                <FieldHelp label={title + " 방식"} help={help} />
                <span id={id + "-summary"} className="plan-summary">{summary}</span>
                <ChevronDown size={19} aria-hidden />
            </div>
            <div className="plan-content" id={id} hidden={!open}>{content}</div>
        </div>
    );
}

function Conditions() {
    const { inputs, reset } = useQuote();
    const [version, setVersion] = useState(0);
    const publicTotal = inputs.publicSubsidy + inputs.publicExtraSubsidy + inputs.publicStoreSubsidy;
    const conditions = [
        {
            title: "공시지원금", Icon: TicketPercent,
            help: "통신사와 약정할 때 기기값을 한 번에 할인받는 방식이에요. 요금제에 따라 지원금이 달라질 수 있어요.",
            summary: `지원금 합계 ${formatNumber(publicTotal)}원`,
            content: <PlanFields plan="public" />,
        },
        {
            title: "선택약정", Icon: BadgePercent,
            help: "약정 기간 동안 매달 통신 요금의 일정 비율을 할인받아요. 할인 전 요금과 할인율을 따로 입력하세요.",
            summary: `요금 ${inputs.selectDiscountRate}% 할인`,
            content: <PlanFields plan="select" />,
        },
        {
            title: "알뜰런", Icon: ArrowLeftRight,
            help: "선택약정으로 개통한 뒤 알뜰폰으로 옮기는 방식이에요. 이동 시점에 따라 할인반환금과 남은 통신 요금이 달라져요.",
            summary: inputs.mvnoMoveMonths >= inputs.totalPeriod ? "기간 내 이동 없음" : `${inputs.mvnoMoveMonths}개월 후 이동`,
            content: <>
                <p className="hint">위 선택약정 조건으로 개통하고 알뜰폰으로 옮길 때 내는 위약금을 KT 24개월 약정 기준으로 추정해요.</p>
                <QuoteField name="mvnoMoveMonths" />
            </>,
        },
    ];

    function restoreDefaults() {
        if (window.confirm("모든 입력값을 처음 예시 금액과 기간으로 되돌릴까요?")) {
            reset();
            setVersion(value => value + 1);
        }
    }

    return (
        <section className="panel conditions" id="conditions" tabIndex={-1} key={version} aria-labelledby="conditions-heading">
            <div className="section-heading">
                <h2 id="conditions-heading"><SlidersHorizontal aria-hidden size={21} />구매 조건</h2>
                <button className="reset-btn" onClick={restoreDefaults}><RotateCcw size={15} />초기화</button>
            </div>
            <PeriodPicker />
            <DeviceFields />
            <MvnoFields />
            <div className="plan-settings">
                <h3>할인 및 약정 조건</h3>
                {conditions.map(condition => <PlanSection key={condition.title} {...condition} />)}
            </div>
            <Link className="guided-link" href="/guided">
                <span>입력이 어렵다면</span> 단계별로 계산하기 <ArrowRight size={16} />
            </Link>
        </section>
    );
}

function GuidePrompt() {
    const [dismissed, setDismissed] = useState(false);
    const [compact, setCompact] = useState(false);

    useEffect(() => {
        const heading = document.querySelector("#calculator .page-heading");
        if (!heading || dismissed) return;
        const observer = new IntersectionObserver(([entry]) => setCompact(!entry.isIntersecting));
        observer.observe(heading);
        return () => observer.disconnect();
    }, [dismissed]);

    if (dismissed) return null;

    return (
        <div className="guide-prompt" data-compact={compact}>
            <Link href="/guide#mvno-switch" aria-label="알뜰런이 뭐예요? 구매 가이드 보기">
                <BookOpen size={21} aria-hidden />
                <strong>알뜰런이 뭐예요?</strong>
                <span>구매 가이드 보기 <ArrowRight size={14} aria-hidden /></span>
            </Link>
            <button type="button" aria-label="구매 가이드 안내 닫기" onClick={() => setDismissed(true)}>
                <X size={16} aria-hidden />
            </button>
        </div>
    );
}

export default function Calculator() {
    const { inputs } = useQuote();
    const result = useMemo(() => calculatePhoneCosts(inputs), [inputs]);

    return (
        <div id="calculator">
            <header className="page-heading">
                <div>
                    <h1>휴대폰 구매 비용 비교</h1>
                    <p>예시 금액을 바꿔 5가지 구매 방식을 비교해 보세요.</p>
                </div>
                <CopyResults result={result} />
            </header>
            <div className="workspace">
                <div className="inputs-column">
                    <Conditions />
                    <div className="quote-actions">
                        <GuidePrompt />
                        <MobileSummary result={result} />
                    </div>
                </div>
                <Comparison result={result} />
            </div>
            <a href="#conditions" className="text-link edit-link"><ArrowUp size={16} />구매 조건 수정하기</a>
            <CoupangEventBanner />
            <TimingChart result={result} />
        </div>
    );
}

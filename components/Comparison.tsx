"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowDown, Check, ChevronRight, Copy, TrendingDown } from "lucide-react";
import { formatNumber, methodNames, type PhoneCalculationOutput } from "@/lib/phone-calculator";
import { useQuote } from "./QuoteProvider";
import CostBreakdown from "./CostBreakdown";

type ResultsProps = { result: PhoneCalculationOutput };

function sortedMethods(result: PhoneCalculationOutput) {
    return result.methods.map((method, index) => ({ ...method, index })).sort((a, b) => a.total - b.total);
}

export function CopyResults({ result }: ResultsProps) {
    const { inputs, model } = useQuote();
    const [status, setStatus] = useState<"ready" | "copied" | "failed">("ready");

    async function copy() {
        const rows = sortedMethods(result).map(({ index, total, monthly }) =>
            `${methodNames[index]}  ${formatNumber(total)}원 (월평균 ${formatNumber(monthly)}원)`);
        const move = result.methods[3];
        const { netSavings, monthlyLimit, paybackMonths } = result.breakEven;
        const switchSummary = move.repayment ? [
            `알뜰런 · ${move.carrierMonths}개월 후 이동 · KT 24개월 약정 기준`,
            `선택약정 할인반환금 ${formatNumber(move.repayment.discount)}원 / 추가지원금 반환금 ${formatNumber(move.repayment.subsidy)}원`,
            `통신사 유지 대비 절감액 ${formatNumber(netSavings)}원`,
            monthlyLimit === null ? "월 0원이어도 손해" : `손해 없는 알뜰폰 월 요금 ${formatNumber(monthlyLimit)}원 이하`,
            paybackMonths === null ? "기간 내 이동 비용 회수 불가" : paybackMonths === 0 ? "이동 비용 없음" : `이동 후 ${paybackMonths}개월 만에 비용 회수`,
        ] : ["사용 기간 내 알뜰폰 이동 없음"];
        const report = [
            `${model.trim() || "휴대폰"} 구매 비용 비교 · ${inputs.totalPeriod}개월`,
            `출고가 ${formatNumber(inputs.devicePrice)}원 / 자급제 ${formatNumber(inputs.selfPurchasePrice)}원`,
            ...rows,
            "",
            ...switchSummary,
        ].join("\n");
        try {
            await navigator.clipboard.writeText(report);
            setStatus("copied");
        } catch {
            setStatus("failed");
        }
        window.setTimeout(() => setStatus("ready"), 2300);
    }

    return (
        <button className="secondary-btn copy-btn" onClick={copy} aria-live="polite">
            {status === "copied" ? <Check size={16} /> : <Copy size={16} />}
            {status === "copied" ? "복사 완료" : status === "failed" ? "복사 실패" : "결과 복사"}
        </button>
    );
}

export function Comparison({ result }: ResultsProps) {
    const { inputs } = useQuote();
    const [mode, setMode] = useState<"total" | "monthly">("total");
    const [active, setActive] = useState<number | null>(null);
    const best = result.methods[result.bestIndex];
    const sorted = sortedMethods(result);
    const maxCost = Math.max(1, ...result.methods.map(method => method.total));
    const difference = sorted[1].total - best.total;

    return (
        <div id="comparison" className="comparison" tabIndex={-1}>
            <section className="winner" aria-label="가장 저렴한 방식" aria-live="polite" aria-atomic="true">
                <div className="winner-copy">
                    <div className="winner-title">
                        <span>{inputs.totalPeriod}개월 최저</span>
                        <h2>{methodNames[result.bestIndex]}</h2>
                    </div>
                    <p className={best.total >= 10000000 ? "winner-price long" : "winner-price"}>{formatNumber(best.total)}<span>원</span></p>
                    <p className="winner-monthly">월평균 {formatNumber(best.monthly)}원</p>
                </div>
                <Image className="winner-art" src="/phone-savings.webp" alt="" width={480} height={480} unoptimized priority />
                <p className="winner-saving">
                    <TrendingDown size={18} aria-hidden />
                    {result.savings > 0 ? (
                        <span>공시지원금보다 <b>{formatNumber(result.savings)}원</b> ({result.savingsPercent.toFixed(1)}%) 저렴해요</span>
                    ) : difference > 0 ? (
                        <span>두 번째로 저렴한 방식보다 <b>{formatNumber(difference)}원</b> 저렴해요</span>
                    ) : "같은 최저 비용의 구매 방식이 여러 개예요"}
                </p>
            </section>

            <section className="panel ranking">
                <div className="section-heading">
                    <h2>구매 방식별 비용</h2>
                    <div className="segmented" role="group" aria-label="비교 기준">
                        <button aria-pressed={mode === "total"} onClick={() => setMode("total")}>총비용</button>
                        <button aria-pressed={mode === "monthly"} onClick={() => setMode("monthly")}>월평균</button>
                    </div>
                </div>
                <div className="legend">
                    <span>기기값</span><span>통신 요금</span><span>기타 비용</span>
                </div>
                <ol className="method-list">
                    {sorted.map(({ index, device, plan, total, monthly, penalty, usim, vas }) => {
                        const cost = mode === "total" ? total : monthly;
                        const name = methodNames[index];
                        const rank = sorted.findIndex(item => item.total === total) + 1;
                        return (
                            <li key={index} className={rank === 1 ? "lowest" : undefined}>
                                <button onClick={() => setActive(index)}
                                    aria-label={`${rank}위 ${name} ${formatNumber(cost)}원 상세 내역`}>
                                    <span className="rank">{rank}</span>
                                    <span className="method-name">{name}</span>
                                    <strong>{formatNumber(cost)}원</strong>
                                    <ChevronRight size={18} aria-hidden />
                                    <span className="bar" aria-hidden>
                                        {[device, plan, penalty + usim + vas].map((amount, i) => (
                                            <span key={i} style={{ width: Math.max(0, amount / maxCost * 100) + "%" }} />
                                        ))}
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ol>
            </section>
            {active !== null && (
                <CostBreakdown method={result.methods[active]} index={active} onClose={() => setActive(null)} />
            )}
        </div>
    );
}

export function MobileSummary({ result }: ResultsProps) {
    const { inputs } = useQuote();
    return (
        <div className="mobile-summary">
            <div>
                <span>{inputs.totalPeriod}개월 최저 비용</span>
                <strong>{formatNumber(result.methods[result.bestIndex].total)}원</strong>
            </div>
            <a href="#comparison" className="primary-btn">결과 보기 <ArrowDown size={17} /></a>
        </div>
    );
}

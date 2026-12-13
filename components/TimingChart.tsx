"use client";

import { ChartColumn, ChevronRight, Info } from "lucide-react";
import Link from "next/link";
import { formatNumber, type PhoneCalculationOutput } from "@/lib/phone-calculator";
import { useQuote } from "./QuoteProvider";

export default function TimingChart({ result }: { result: PhoneCalculationOutput }) {
    const { inputs, update } = useQuote();
    const { costs, minCost, optimalMonth } = result.timing;
    const maxCost = Math.max(1, ...costs.map(cost => cost.total));
    const selected = result.methods[3];

    return (
        <>
            <section className="panel timing">
                <div className="timing-info">
                    <h2><ChartColumn size={21} aria-hidden />알뜰폰 이동 시점 비교</h2>
                    <p>선택약정에서 알뜰폰으로 옮길 시점을 골라 보세요. 알뜰런 비용에 바로 반영돼요.</p>
                    <p className="timing-current" aria-live="polite">
                        {inputs.mvnoMoveMonths}개월 후 이동 시 총 <strong>{formatNumber(selected.total)}원</strong>
                    </p>
                </div>
                <div>
                    <div className="timing-chart" role="group" aria-label="알뜰폰 이동 시점별 총비용">
                        {costs.map(({ month, total }) => (
                            <button key={month} aria-pressed={month === inputs.mvnoMoveMonths}
                                title={`${month}개월 후 이동 · 총 ${formatNumber(total)}원`}
                                aria-label={`${month}개월 후 이동 시 총 ${formatNumber(total)}원`}
                                onClick={() => update("mvnoMoveMonths", month)}>
                                <span style={{ height: Math.max(2, total / maxCost * 88) }} />
                                {month}
                            </button>
                        ))}
                    </div>
                    <div className="timing-caption">
                        <span>최저 비용 <strong>{optimalMonth}개월 후 · {formatNumber(minCost)}원</strong></span>
                        <span>단위 개월</span>
                    </div>
                </div>
            </section>
            <aside className="disclaimer">
                <Info size={16} />
                <p>입력한 금액으로 계산한 예상 비용이에요. 알뜰런 할인반환금은 이동 전까지 받은 선택약정 할인액의 합으로 계산해요. 실제 지원금과 반환 조건은 가입 전에 확인하세요.</p>
                <Link href="/guide">계산 기준 보기 <ChevronRight size={15} /></Link>
            </aside>
        </>
    );
}

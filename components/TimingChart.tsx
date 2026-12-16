"use client";

import { ChartColumn, ChevronDown, ChevronRight, Info } from "lucide-react";
import Link from "next/link";
import { formatNumber, type PhoneCalculationOutput } from "@/lib/phone-calculator";
import { useQuote } from "./QuoteProvider";
import FieldHelp from "./FieldHelp";

function Saving({ label, amount }: { label: string; amount: number }) {
    return (
        <div className="amount">
            <dt>{label}</dt>
            <dd>{amount > 0 ? "+" : ""}{formatNumber(amount)}원</dd>
        </div>
    );
}

export default function TimingChart({ result }: { result: PhoneCalculationOutput }) {
    const { inputs, update } = useQuote();
    const { costs, minCost, optimalMonth } = result.timing;
    const maxCost = Math.max(1, ...costs.map(cost => cost.total));
    const selected = result.methods[3];
    const { repayment, mvnoMonths } = selected;
    const { stayTotal, planSavings, vasSavings, netSavings, monthlyLimit, paybackMonths } = result.breakEven;
    const { mvnoMoveMonths, selectMinMonths, totalPeriod } = inputs;
    const stayLabel = selected.extraSubsidy ? "선택약정 + 추가지원금" : "선택약정";

    return (
        <>
            <section className="panel timing" aria-label="알뜰런 비교">
                <div className="timing-info">
                    <h2><ChartColumn size={21} aria-hidden />알뜰런 손익분기점</h2>
                    <div aria-live="polite" aria-atomic="true">
                        {repayment ? <>
                            <p className="switch-outcome">
                                {mvnoMoveMonths}개월 후 이동하면 통신사 유지{netSavings === 0 ? "와" : "보다"}
                                <strong className={netSavings < 0 ? "loss" : ""}>
                                    {netSavings === 0 ? "총비용이 같아요" :
                                        `${formatNumber(Math.abs(netSavings))}원 ${netSavings > 0 ? "저렴해요" : "더 들어요"}`}
                                </strong>
                            </p>
                            <dl className="switch-metrics">
                                <div className="amount">
                                    <dt>손해 없는 월 요금
                                        <FieldHelp label="손해 없는 월 요금" help={monthlyLimit === null
                                            ? "남은 기간의 통신비와 부가서비스 비용을 모두 아껴도 위약금과 유심비를 회수할 수 없어요."
                                            : `남은 ${mvnoMonths}개월 동안 알뜰폰에 이 금액 이하로 내면 위약금과 유심비까지 포함해도 통신사에 남을 때보다 비싸지 않아요.`} />
                                    </dt>
                                    <dd>{monthlyLimit === null ? "0원이어도 손해" : `${formatNumber(monthlyLimit)}원 이하`}</dd>
                                </div>
                                <div className="amount">
                                    <dt>이동 비용 회수
                                        <FieldHelp label="이동 비용 회수" help="매달 절약하는 통신 요금과 부가서비스 비용으로 위약금과 유심비를 모두 회수하는 시점이에요." />
                                    </dt>
                                    <dd>{paybackMonths === null ? `남은 ${mvnoMonths}개월 내 불가` :
                                        paybackMonths === 0 ? "이동 비용 없음" : `이동 후 ${paybackMonths}개월`}</dd>
                                </div>
                            </dl>
                        </> : <p className="switch-outcome">사용 기간 안에 이동하지 않아 위약금과 유심비가 없어요. 더 이른 시점을 선택해 비교해 보세요.</p>}
                    </div>
                </div>
                <div className="timing-selection">
                    <div className="timing-heading">
                        <h3>알뜰폰 이동 시점</h3>
                        <span>총 <strong>{formatNumber(selected.total)}원</strong></span>
                    </div>
                    <div className="timing-chart" role="group" aria-label="알뜰폰 이동 시점별 총비용">
                        {costs.map(({ month, total }) => {
                            const when = month === totalPeriod ? "통신사 유지" : `${month}개월 후 이동`;
                            const label = `${when} · 총 ${formatNumber(total)}원`;
                            return (
                                <button key={month} aria-pressed={month === mvnoMoveMonths}
                                    title={label} aria-label={label}
                                    onClick={() => update("mvnoMoveMonths", month)}>
                                    <span style={{ height: `calc(var(--chart-height) * ${total / maxCost})` }} />
                                    {month === totalPeriod ? "유지" : month}
                                </button>
                            );
                        })}
                    </div>
                    <div className="timing-caption">
                        <span>{selectMinMonths}개월 유지 조건 충족 시 최저{" "}
                            <strong>{optimalMonth === null ? "통신사 유지" : `${optimalMonth}개월 후 이동`} · {formatNumber(minCost)}원</strong>
                        </span>
                        <span>단위 개월</span>
                    </div>
                </div>
                {repayment && (
                    <div className="switch-explanation">
                        {mvnoMoveMonths < selectMinMonths && <p className="error">의무 유지 기간({selectMinMonths}개월) 전이에요. 판매점 지원금 반환 등 추가 비용이 발생할 수 있어요.</p>}
                        <details>
                            <summary>
                                <span>손익 계산 내역 <span>예상 위약금 {formatNumber(selected.penalty)}원</span></span>
                                <ChevronDown size={18} aria-hidden />
                            </summary>
                            <div className="switch-details">
                                <dl>
                                    <div className="amount"><dt>{stayLabel} 유지</dt><dd>{formatNumber(stayTotal)}원</dd></div>
                                    <div className="amount"><dt>알뜰런 · 알뜰폰 {mvnoMonths}개월</dt><dd>{formatNumber(selected.total)}원</dd></div>
                                </dl>
                                <dl>
                                    <Saving label="통신 요금 절감액" amount={planSavings} />
                                    {vasSavings > 0 && <Saving label="부가서비스 절감액" amount={vasSavings} />}
                                    <Saving label="선택약정 할인반환금" amount={-repayment.discount} />
                                    <Saving label="추가지원금 반환금" amount={-repayment.subsidy} />
                                    <Saving label="유심 · eSIM" amount={-selected.usim} />
                                    <Saving label="최종 절감액" amount={netSavings} />
                                </dl>
                            </div>
                        </details>
                    </div>
                )}
            </section>
            <aside className="disclaimer">
                <Info size={16} />
                <p>KT 24개월 약정 기준 추정치예요. 실제 이동일과 약정에 따라 달라져요. 판매점 지원금 반환과 요금제 변경 차액정산금은 제외했어요.</p>
                <Link href="/guide#repayment">계산 기준 보기 <ChevronRight size={15} /></Link>
            </aside>
        </>
    );
}

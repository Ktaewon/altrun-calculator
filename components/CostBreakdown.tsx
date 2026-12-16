"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { formatNumber, getMethodDescription, methodNames, type MethodResult } from "@/lib/phone-calculator";
import { useQuote } from "./QuoteProvider";

function Amount({ label, value, strong }: { label: string; value: number; strong?: boolean }) {
    return (
        <div className={strong ? "amount subtotal" : "amount"}>
            <dt>{label}</dt>
            <dd>{formatNumber(value)}원</dd>
        </div>
    );
}

export default function CostBreakdown({ index, method, onClose }: {
    index: number; method: MethodResult; onClose: () => void;
}) {
    const { inputs } = useQuote();
    const dialog = useRef<HTMLDialogElement>(null);
    const self = index === 4;
    const isPublic = index === 0;
    const extra = isPublic ? inputs.publicExtraSubsidy : method.extraSubsidy ?? 0;
    const repayment = method.repayment;

    useEffect(() => {
        const trigger = document.activeElement;
        const element = dialog.current!;
        element.showModal();
        return () => {
            element.close();
            if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
        };
    }, []);

    return (
        <dialog ref={dialog} aria-labelledby="cost-title" onCancel={onClose}
            onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
            <div className="breakdown">
                <div className="section-heading">
                    <h2 id="cost-title">{methodNames[index]}</h2>
                    <button aria-label="상세 내역 닫기" onClick={onClose}><X size={22} /></button>
                </div>
                <div className="breakdown-body">
                    <p>{getMethodDescription(index, inputs)}</p>
                    <dl>
                        {!self && <>
                            <Amount label="출고가" value={inputs.devicePrice} />
                            {isPublic && <Amount label="공시지원금" value={-inputs.publicSubsidy} />}
                            {extra > 0 && <Amount label="추가지원금" value={-extra} />}
                            <Amount label="판매점 지원금" value={-(isPublic ? inputs.publicStoreSubsidy : inputs.selectStoreSubsidy)} />
                        </>}
                        <Amount label={self ? "자급제 구매가" : "할인 후 기기값"} value={method.device} strong />
                    </dl>
                    <dl>
                        {!!method.highMonths && <Amount label={`처음 요금제 · ${method.highMonths}개월`} value={method.highPlan!} />}
                        {!!method.lowMonths && <Amount label={`이후 요금제 · ${method.lowMonths}개월`} value={method.lowPlan!} />}
                        {(self || !!method.mvnoMonths) && <Amount label={`알뜰폰 · ${method.mvnoMonths ?? inputs.totalPeriod}개월`} value={method.mvno ?? method.plan} />}
                        <Amount label="통신 요금 합계" value={method.plan} strong />
                    </dl>
                    {!self && (
                        <p className="hint">
                            {isPublic ? "결합 할인" : `선택약정 ${inputs.selectDiscountRate}%와 결합 할인`}
                            {method.combineDiscount ? `(총 ${formatNumber(method.combineDiscount)}원)` : ""}을 반영한 요금이에요.
                        </p>
                    )}
                    {!self && (
                        <dl>
                            <Amount label={`부가서비스 · ${method.vasMonths}개월`} value={method.vas} />
                            {repayment && <Amount label="유심 · eSIM" value={method.usim} />}
                        </dl>
                    )}
                    {repayment && <>
                        <dl>
                            <Amount label="선택약정 할인반환금" value={repayment.discount} />
                            <Amount label="추가지원금 반환금" value={repayment.subsidy} />
                            <Amount label="예상 위약금 합계" value={method.penalty} strong />
                        </dl>
                        <p className="hint">KT 24개월 약정에서 {repayment.days}일 사용한 것으로 추정했어요.
                            {extra > 0 && ` 추가지원금 중 ${formatNumber(extra - repayment.subsidy)}원이 실제 혜택으로 남아요.`}
                            {" "}판매점 지원금 반환은 제외했어요.</p>
                    </>}
                </div>
                <dl className="breakdown-total">
                    <Amount label={`${inputs.totalPeriod}개월 총비용`} value={method.total} strong />
                    <Amount label="월평균" value={method.monthly} />
                </dl>
            </div>
        </dialog>
    );
}

"use client";

import { useState } from "react";
import { formatNumber, type PhoneCalculationInputs } from "@/lib/phone-calculator";
import FieldHelp from "./FieldHelp";
import { useQuote } from "./QuoteProvider";

type Field = keyof PhoneCalculationInputs;
type FieldInfo = { label: string; help: string; unit?: string; min?: number; max?: number };

const months = { unit: "개월", min: 1, max: 24 };
const monthly = "원/월";
const planFields = {
    PlanCost: { label: "처음 쓰는 요금제", help: "의무 기간에 쓰는 요금제의 할인 전 월 요금이에요.", unit: monthly },
    LowPlanCost: { label: "이후 요금제", help: "의무 유지 기간이 끝난 뒤 쓸 요금제의 할인 전 월 요금이에요. 바꾸지 않을 계획이라면 처음과 같은 금액을 넣어 주세요.", unit: monthly },
    StoreSubsidy: { label: "판매점 지원금", help: "판매점에서 따로 빼주는 기기값이에요. 다른 지원금과 겹치지 않게 입력하세요." },
    MinMonths: { label: "의무 유지 기간", help: "처음 가입한 요금제를 유지해야 하는 기간이에요.", ...months },
    VasCost: { label: "부가서비스 요금", help: "보험, 멤버십 등 가입 조건에 포함된 월 요금의 합계예요.", unit: monthly },
    VasMonths: { label: "부가서비스 기간", help: "부가서비스 요금을 내는 개월 수예요. 가입하지 않으면 0개월로 두세요.", ...months, min: 0 },
    HighCombineDiscount: { label: "처음 결합 할인", help: "처음 쓰는 요금제의 인터넷·가족 결합 할인액이에요.", unit: monthly },
    LowCombineDiscount: { label: "이후 결합 할인", help: "요금제를 바꾼 뒤 적용되는 월 결합 할인액이에요.", unit: monthly },
};

const fields: Record<Field, FieldInfo> = {
    totalPeriod: { label: "사용 기간 직접 입력", help: "12개월부터 48개월까지 비교할 수 있어요.", ...months, min: 12, max: 48 },
    devicePrice: { label: "단말기 출고가", help: "통신사에서 지원금을 받기 전 기기 가격이에요." },
    selfPurchasePrice: { label: "자급제 구매가", help: "온라인 쇼핑몰이나 제조사에서 기기만 살 때 실제 결제할 금액이에요." },
    mvnoPlanCost: { label: "알뜰폰 월 요금", help: "알뜰폰을 쓰는 동안 낼 월평균 요금이에요. 프로모션이 있다면 할인 종료 후의 요금도 포함하세요." },
    usimCost: { label: "유심 · eSIM 비용", help: "알뜰폰으로 옮길 때 유심을 사거나 eSIM을 발급받는 비용이에요. 알뜰런 비용에 한 번만 더해요." },
    mvnoMoveMonths: { label: "알뜰폰 이동 시점", help: "선택약정으로 사용한 개월 수예요. 6개월 후 이동하면 7개월째부터 알뜰폰 요금을 내요. 사용 기간이 끝나면 이동 비용은 붙지 않아요.", ...months, unit: "개월 후" },
    publicSubsidy: { label: "공시지원금", help: "통신사에서 기기값을 할인해 주는 금액이에요." },
    publicExtraSubsidy: { label: "추가지원금", help: "공시지원금에 더해 받는 금액이에요. 별도 유지 조건이 있는지 확인하세요." },
    selectDiscountRate: { label: "선택약정 할인율", help: "월 요금에 적용할 할인 비율이에요.", unit: "%", max: 100 },
    selectExtraSubsidy: { label: "추가지원금", help: "약정서에 적힌 기기값 할인이에요. 알뜰런에도 적용하고, 중도 해지하면 반환금을 더해요. 받지 않으면 0원을 입력하세요." },
    publicStoreSubsidy: planFields.StoreSubsidy,
    publicMinMonths: planFields.MinMonths,
    publicPlanCost: planFields.PlanCost,
    publicLowPlanCost: planFields.LowPlanCost,
    publicVasCost: planFields.VasCost,
    publicVasMonths: planFields.VasMonths,
    publicHighCombineDiscount: planFields.HighCombineDiscount,
    publicLowCombineDiscount: planFields.LowCombineDiscount,
    selectStoreSubsidy: planFields.StoreSubsidy,
    selectMinMonths: planFields.MinMonths,
    selectPlanCost: planFields.PlanCost,
    selectLowPlanCost: planFields.LowPlanCost,
    selectVasCost: planFields.VasCost,
    selectVasMonths: planFields.VasMonths,
    selectHighCombineDiscount: planFields.HighCombineDiscount,
    selectLowCombineDiscount: planFields.LowCombineDiscount,
};

export function QuoteField({ name }: { name: Field }) {
    const { inputs, quote, update } = useQuote();
    const [draft, setDraft] = useState<string | null>(null);
    const { label, help, unit = "원", min = 0, max = 99999999 } = fields[name];
    const outOfRange = draft !== null && (Number(draft) < min || Number(draft) > max);
    const capped = quote[name] > inputs[name];
    const basis = name.endsWith("Months") ? "사용 기간" : name.endsWith("Subsidy") ? "남은 기기값" : "할인 후 요금";

    return (
        <div className="field">
            <div className="field-label">
                <label htmlFor={name}>{label}</label>
                <FieldHelp label={label} help={help} />
            </div>
            <label className="field-box">
                <input
                    id={name}
                    type="text"
                    inputMode="numeric"
                    aria-label={label}
                    aria-describedby={name + "-unit " + name + "-note"}
                    aria-invalid={outOfRange}
                    value={draft ?? formatNumber(quote[name])}
                    onFocus={event => {
                        const input = event.currentTarget;
                        const value = String(quote[name]);
                        setDraft(value);
                        requestAnimationFrame(() => {
                            if (document.activeElement === input && input.value === value) input.select();
                        });
                    }}
                    onChange={event => {
                        const raw = event.target.value.replace(/\D/g, "");
                        setDraft(raw);
                        if (Number(raw) > max || Number(raw) < min) return;
                        update(name, Number(raw));
                    }}
                    onBlur={() => setDraft(null)}
                    onKeyDown={event => {
                        if (event.key === "Enter") event.currentTarget.blur();
                    }}
                />
                <span id={name + "-unit"}>{unit}</span>
            </label>
            <div className="field-note" id={name + "-note"} hidden={!outOfRange && !capped}>
                {outOfRange && <p className="error">{formatNumber(min)}~{formatNumber(max)}{unit} 범위에서 입력하세요.</p>}
                {capped && !outOfRange && <p className="hint">{basis}에 맞춰 {formatNumber(inputs[name])}{unit}만 반영했어요.</p>}
            </div>
        </div>
    );
}

const periods = [12, 24, 36];

export function PeriodPicker() {
    const { inputs, update } = useQuote();
    const [custom, setCustom] = useState(!periods.includes(inputs.totalPeriod));
    return (
        <div className="period-picker" role="group" aria-label="총 사용 기간">
            <div className="field-label">
                사용 기간
                <FieldHelp label="사용 기간" help="새 휴대폰을 몇 개월 쓸지 선택하세요. 이 기간 동안 드는 총비용을 다섯 가지 구매 방식으로 비교해요." />
            </div>
            <div className="period-options">
                {periods.map(month => (
                    <button key={month} aria-pressed={!custom && inputs.totalPeriod === month}
                        onClick={() => { setCustom(false); update("totalPeriod", month); }}>
                        {month}개월
                    </button>
                ))}
                <button aria-pressed={custom} onClick={() => {
                    setCustom(true);
                    requestAnimationFrame(() => document.getElementById("totalPeriod")?.focus());
                }}>직접 입력</button>
            </div>
            {custom && <QuoteField name="totalPeriod" />}
        </div>
    );
}

export function DeviceFields() {
    return (
        <div className="field-grid">
            <QuoteField name="devicePrice" />
            <QuoteField name="selfPurchasePrice" />
        </div>
    );
}

export function MvnoFields() {
    return (
        <div className="field-grid">
            <QuoteField name="mvnoPlanCost" />
            <QuoteField name="usimCost" />
        </div>
    );
}

export function PlanFields({ plan }: { plan: "public" | "select" }) {
    return (
        <>
            <div className="field-grid">
                <QuoteField name={plan === "public" ? "publicSubsidy" : "selectDiscountRate"} />
                <QuoteField name={`${plan}MinMonths`} />
                <QuoteField name={`${plan}ExtraSubsidy`} />
                <QuoteField name={`${plan}StoreSubsidy`} />
                <QuoteField name={`${plan}PlanCost`} />
                <QuoteField name={`${plan}LowPlanCost`} />
                <QuoteField name={`${plan}VasCost`} />
                <QuoteField name={`${plan}VasMonths`} />
                <QuoteField name={`${plan}HighCombineDiscount`} />
                <QuoteField name={`${plan}LowCombineDiscount`} />
            </div>
            {plan === "select" && <p className="hint">알뜰런에도 같은 추가지원금과 유지 기간을 적용해요. 판매점 지원금은 별도로 입력하세요.</p>}
        </>
    );
}

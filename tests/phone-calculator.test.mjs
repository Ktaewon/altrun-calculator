import assert from "node:assert/strict";
import test from "node:test";
import {
    calculateKtRepayment,
    calculatePhoneCosts,
    defaultPhoneCalculationInputs,
} from "../lib/phone-calculator.ts";

const example = {
    ...defaultPhoneCalculationInputs,
    selectPlanCost: 109000,
    selectLowPlanCost: 47000,
    selectStoreSubsidy: 500000,
    selectVasCost: 0,
    mvnoPlanCost: 10000,
};
const quote = overrides => calculatePhoneCosts({ ...example, ...overrides });

test("KT 24개월 약정의 180일과 만기 경계에서 각각 원 단위로 반올림한다", () => {
    for (const [days, discount, subsidy] of [
        [90, 207000, 200000],
        [180, 207000, 200000],
        [181, 206624, 199636],
        [365, 137373, 132727],
        [729, 376, 364],
        [730, 0, 0],
        [731, 0, 0],
    ]) {
        assert.deepEqual(calculateKtRepayment(days, 207000, 200000), { days, discount, subsidy });
    }
});

test("6개월 후 이동 시 추가지원금을 기기값에서 빼고 위약금에 한 번 더한다", () => {
    const result = quote();
    const move = result.methods[3];
    assert.equal(move.device, 800000);
    assert.deepEqual(move.repayment, { days: 180, discount: 163500, subsidy: 200000 });
    assert.equal(move.penalty, 363500);
    assert.equal(move.total, 1839000);
    assert.equal(move.total, quote({ selectExtraSubsidy: 0 }).methods[3].total);
    assert.deepEqual(result.breakEven, {
        stayTotal: 1925000, planSavings: 454500, vasSavings: 0,
        netSavings: 86000, monthlyLimit: 14777, paybackMonths: 15,
    });
});

test("월 요금 상한은 원 미만을 버리고 1원 차이에도 손해 여부가 달라진다", () => {
    assert.equal(quote({ mvnoPlanCost: 14777 }).breakEven.netSavings, 14);
    const loss = quote({ mvnoPlanCost: 14778 }).breakEven;
    assert.equal(loss.netSavings, -4);
    assert.equal(loss.paybackMonths, null);
    const tied = quote({ mvnoPlanCost: 14777, usimCost: 5014 }).breakEven;
    assert.equal(tied.netSavings, 0);
    assert.equal(tied.paybackMonths, 18);
});

test("12개월 유지 조건을 추가지원금 유무와 상관없이 동일하게 반영한다", () => {
    const inputs = {
        selectPlanCost: 69000, selectMinMonths: 12, selectStoreSubsidy: 0,
        mvnoMoveMonths: 12, mvnoPlanCost: 15000,
    };
    const withExtra = quote(inputs).methods;
    const withoutExtra = quote({ ...inputs, selectExtraSubsidy: 0 }).methods;
    assert.equal(withoutExtra[1].total, withoutExtra[2].total);
    assert.equal(withExtra[2].highMonths, 12);
    assert.deepEqual(withExtra[3].repayment, { days: 365, discount: 137373, subsidy: 132727 });
    assert.equal(withExtra[3].total, 2376100);
    assert.equal(withoutExtra[3].total, 2443373);
});

test("요금제 변경 전후의 할인액은 합산하고 결합 할인과 판매점 지원금은 반환하지 않는다", () => {
    const inputs = { mvnoMoveMonths: 12, selectHighCombineDiscount: 5000, selectLowCombineDiscount: 10000 };
    const move = quote(inputs).methods[3];
    assert.equal(move.carrier, 612000);
    assert.equal(move.repayment.discount, Math.round((109000 + 47000) * 6 * 0.25 * 365 / 550));
    assert.equal(move.penalty, quote({ mvnoMoveMonths: 12, selectStoreSubsidy: 0 }).methods[3].penalty);
});

test("알뜰폰이 무료여도 회수 불가한 경우와 상한이 정확히 0원인 경우를 구분한다", () => {
    const loss = quote({ totalPeriod: 12, mvnoPlanCost: 0 }).breakEven;
    assert.equal(loss.monthlyLimit, null);
    assert.equal(loss.paybackMonths, null);
    assert.equal(quote({ usimCost: 271000, mvnoPlanCost: 0 }).breakEven.monthlyLimit, 0);
});

test("조기 이동 시 남은 부가서비스와 요금제 변경을 월별로 반영한다", () => {
    const result = quote({
        mvnoMoveMonths: 4, selectVasCost: 10000, selectVasMonths: 8,
        selectHighCombineDiscount: 1000, selectLowCombineDiscount: 5000,
    });
    // 314,000원 회수. 처음 두 달 80,750원씩, 다음 두 달 30,250원씩, 이후 20,250원씩 절약.
    assert.equal(result.breakEven.vasSavings, 40000);
    assert.equal(result.breakEven.paybackMonths, 9);
    assert.equal(result.breakEven.netSavings, result.methods[2].total - result.methods[3].total);
    assert.ok(result.timing.optimalMonth === null || result.timing.optimalMonth >= 6);
});

test("이동하지 않으면 위약금과 유심 비용이 없고 만기 후 이동에는 유심 비용만 있다", () => {
    for (const totalPeriod of [12, 24]) {
        const result = quote({ totalPeriod, mvnoMoveMonths: 24 });
        assert.equal(result.methods[3].total, result.methods[2].total);
        assert.equal(result.methods[3].penalty, 0);
        assert.equal(result.methods[3].usim, 0);
        assert.equal(result.breakEven.monthlyLimit, null);
        assert.equal(result.breakEven.paybackMonths, null);
    }
    const expired = quote({ totalPeriod: 36, mvnoMoveMonths: 24 }).methods[3];
    assert.equal(expired.penalty, 0);
    assert.equal(expired.usim, 5000);
    assert.equal(expired.mvnoMonths, 12);
});

test("위약금과 유심 비용이 모두 없으면 회수해야 할 비용은 0원이다", () => {
    const result = quote({ totalPeriod: 36, mvnoMoveMonths: 24, mvnoPlanCost: 40000, usimCost: 0 });
    assert.equal(result.breakEven.paybackMonths, 0);
    assert.ok(result.breakEven.netSavings < 0);
});

test("기기값보다 많은 지원금을 입력해도 실제로 차감된 금액까지만 반환한다", () => {
    const result = quote({ devicePrice: 600000 });
    assert.equal(result.methods[3].device, 0);
    assert.equal(result.methods[3].repayment.subsidy, 100000);
    assert.equal(result.methods[2].device, 0);
});

test("시점별 차트, 추천, 상세 견적과 손익분기점이 일치한다", () => {
    for (const totalPeriod of [12, 18, 24, 36, 48]) {
        const { timing, methods } = quote({ totalPeriod });
        assert.equal(timing.costs.length, Math.min(totalPeriod, 24));
        const eligible = timing.costs.filter(cost => cost.month >= example.selectMinMonths);
        assert.equal(timing.minCost, Math.min(methods[2].total, ...eligible.map(cost => cost.total)));
        for (const { month, total } of timing.costs) {
            const inputs = { totalPeriod, mvnoMoveMonths: month };
            const { methods, breakEven } = quote(inputs);
            const move = methods[3];
            assert.equal(total, move.total);
            assert.equal(move.device + move.plan + move.vas + move.penalty + move.usim, move.total);
            assert.equal(breakEven.planSavings + breakEven.vasSavings - move.penalty - move.usim, breakEven.netSavings);
            const limit = breakEven.monthlyLimit;
            if (limit !== null) {
                assert.ok(quote({ ...inputs, mvnoPlanCost: limit }).breakEven.netSavings >= 0);
                assert.ok(quote({ ...inputs, mvnoPlanCost: limit + 1 }).breakEven.netSavings < 0);
            }
        }
    }
});

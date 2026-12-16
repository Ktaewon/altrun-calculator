export interface PhoneCalculationInputs {
    devicePrice: number;
    selfPurchasePrice: number;
    totalPeriod: number;
    mvnoPlanCost: number;
    usimCost: number;
    publicSubsidy: number;
    publicExtraSubsidy: number;
    publicStoreSubsidy: number;
    publicPlanCost: number;
    publicLowPlanCost: number;
    publicMinMonths: number;
    publicVasCost: number;
    publicVasMonths: number;
    publicHighCombineDiscount: number;
    publicLowCombineDiscount: number;
    selectExtraSubsidy: number;
    selectStoreSubsidy: number;
    selectDiscountRate: number;
    selectMinMonths: number;
    selectPlanCost: number;
    selectLowPlanCost: number;
    selectVasCost: number;
    selectVasMonths: number;
    selectHighCombineDiscount: number;
    selectLowCombineDiscount: number;
    mvnoMoveMonths: number;
}

export interface CalculationResult {
    device: number;
    plan: number;
    total: number;
    monthly: number;
    penalty: number;
    extraSubsidy?: number;
    repayment?: {
        days: number;
        discount: number;
        subsidy: number;
    };
    usim: number;
    vas: number;
    vasMonths: number;
    highPlan?: number;
    lowPlan?: number;
    mvno?: number;
    highMonths?: number;
    lowMonths?: number;
    mvnoMonths?: number;
    combineDiscount?: number;
    carrier?: number;
    carrierMonths?: number;
}

export interface MethodResult extends CalculationResult {
    rank?: number;
    badge?: { class: string; text: string };
}

export interface PhoneCalculationOutput {
    methods: MethodResult[];
    savings: number;
    savingsPercent: number;
    bestIndex: number;
    breakEven: {
        stayTotal: number;
        planSavings: number;
        vasSavings: number;
        netSavings: number;
        monthlyLimit: number | null;
        paybackMonths: number | null;
    };
    timing: {
        costs: Array<{ month: number; total: number; monthly: number }>;
        optimalMonth: number | null;
        minCost: number;
    };
}

export const methodNames = ['공시지원금', '선택약정', '선택약정 + 추가지원금', '선택약정 + 알뜰런', '자급제 + 알뜰폰'];

export const defaultPhoneCalculationInputs: PhoneCalculationInputs = {
    devicePrice: 1500000,
    selfPurchasePrice: 1350000,
    totalPeriod: 24,
    mvnoPlanCost: 15000,
    usimCost: 5000,
    publicSubsidy: 300000,
    publicExtraSubsidy: 200000,
    publicStoreSubsidy: 100000,
    publicPlanCost: 85000,
    publicLowPlanCost: 55000,
    publicMinMonths: 6,
    publicVasCost: 15000,
    publicVasMonths: 3,
    publicHighCombineDiscount: 0,
    publicLowCombineDiscount: 0,
    selectExtraSubsidy: 200000,
    selectStoreSubsidy: 150000,
    selectDiscountRate: 25,
    selectMinMonths: 6,
    selectPlanCost: 69000,
    selectLowPlanCost: 45000,
    selectVasCost: 10000,
    selectVasMonths: 2,
    selectHighCombineDiscount: 0,
    selectLowCombineDiscount: 0,
    mvnoMoveMonths: 6,
};

export function formatNumber(num: number): string {
    return num === 0 ? '0' : Math.round(num).toLocaleString('ko-KR');
}

export function getMethodDescription(index: number, inputs: PhoneCalculationInputs): string {
    if (index === 0) return `기기값에서 지원금을 빼고 첫 요금제를 ${inputs.publicMinMonths}개월 유지해요.`;
    if (index === 1) return `${inputs.totalPeriod}개월 동안 통신 요금을 ${inputs.selectDiscountRate}% 할인받아요.`;
    if (index === 2) return `추가지원금을 기기값에서 빼고 첫 요금제를 ${inputs.selectMinMonths}개월 유지해요.`;
    if (index === 3) return inputs.mvnoMoveMonths >= inputs.totalPeriod
        ? '사용 기간 안에 이동하지 않아 통신사 유지 비용과 같아요.'
        : `선택약정으로 ${inputs.mvnoMoveMonths}개월 사용한 뒤 알뜰폰으로 옮겨요. 입력한 추가지원금도 반영해요.`;
    return `기기를 직접 구매하고 처음부터 월 ${formatNumber(inputs.mvnoPlanCost)}원짜리 알뜰폰 요금제를 사용해요.`;
}

// KT 24개월 약정 기준. 비교할 사용 기간과 약정 기간은 서로 독립적이다.
// https://shop.kt.com/smart/supportAmtList.do
const contractDays = 730;
const fullRepaymentDays = 180;

export function calculateKtRepayment(days: number, discounts: number, subsidy: number) {
    const remaining = Math.max(0, contractDays - Math.max(days, fullRepaymentDays));
    const prorate = (won: number) => Math.round(won * remaining / (contractDays - fullRepaymentDays));
    return { days, discount: prorate(discounts), subsidy: prorate(subsidy) };
}

export function calculatePhoneCosts(inputs: PhoneCalculationInputs): PhoneCalculationOutput {
    const {
        devicePrice,
        selfPurchasePrice,
        totalPeriod,
        mvnoPlanCost,
        usimCost,
        publicSubsidy,
        publicExtraSubsidy,
        publicStoreSubsidy,
        publicPlanCost,
        publicLowPlanCost,
        publicMinMonths,
        publicVasCost,
        publicVasMonths,
        publicHighCombineDiscount,
        publicLowCombineDiscount,
        selectExtraSubsidy,
        selectStoreSubsidy,
        selectDiscountRate,
        selectMinMonths,
        selectPlanCost,
        selectLowPlanCost,
        selectVasCost,
        selectVasMonths,
        selectHighCombineDiscount,
        selectLowCombineDiscount,
        mvnoMoveMonths,
    } = inputs;

    const safePeriod = Math.max(1, totalPeriod);

    const calculatePublicSubsidy = (): CalculationResult => {
        const deviceCost = Math.max(0, devicePrice - publicSubsidy - publicExtraSubsidy - publicStoreSubsidy);
        const highPlanMonthly = publicPlanCost - publicHighCombineDiscount;
        const highPlanTotal = highPlanMonthly * publicMinMonths;
        const remainingMonths = Math.max(0, safePeriod - publicMinMonths);
        const lowPlanMonthly = publicLowPlanCost - publicLowCombineDiscount;
        const lowPlanTotal = lowPlanMonthly * remainingMonths;
        const combineDiscountTotal = (publicHighCombineDiscount * publicMinMonths) + (publicLowCombineDiscount * remainingMonths);
        const planTotal = highPlanTotal + lowPlanTotal;
        const vasTotal = publicVasCost * publicVasMonths;
        const total = deviceCost + planTotal + vasTotal;

        return {
            device: deviceCost,
            plan: planTotal,
            highPlan: highPlanTotal,
            lowPlan: lowPlanTotal,
            highMonths: publicMinMonths,
            lowMonths: remainingMonths,
            vas: vasTotal,
            vasMonths: publicVasMonths,
            combineDiscount: combineDiscountTotal,
            penalty: 0,
            usim: 0,
            total,
            monthly: total / safePeriod,
        };
    };

    const highDiscount = Math.round(selectPlanCost * selectDiscountRate / 100);
    const lowDiscount = Math.round(selectLowPlanCost * selectDiscountRate / 100);
    const highMonthly = selectPlanCost - highDiscount - selectHighCombineDiscount;
    const lowMonthly = selectLowPlanCost - lowDiscount - selectLowCombineDiscount;
    const baseDevice = Math.max(0, devicePrice - selectStoreSubsidy);
    const extra = Math.min(baseDevice, selectExtraSubsidy);

    // Keeping the contract and switching share the same device and carrier terms.
    const calculateSelect = (extraSubsidy: number, carrierMonths = safePeriod) => {
        const device = baseDevice - extraSubsidy;
        const highMonths = Math.min(selectMinMonths, carrierMonths);
        const lowMonths = carrierMonths - highMonths;
        const highPlan = highMonthly * highMonths;
        const lowPlan = lowMonthly * lowMonths;
        const carrier = highPlan + lowPlan;
        const vasMonths = Math.min(selectVasMonths, carrierMonths);
        const vas = selectVasCost * vasMonths;
        const mvnoMonths = safePeriod - carrierMonths;
        const mvnoTotal = mvnoPlanCost * mvnoMonths;
        const discounts = highDiscount * highMonths + lowDiscount * lowMonths;
        // Month-only quotes approximate the 6-month boundary as day 180 and a year as 365 days.
        const days = carrierMonths <= 6 ? carrierMonths * 30 : Math.round(carrierMonths * 365 / 12);
        const repayment = mvnoMonths > 0 ? calculateKtRepayment(days, discounts, extraSubsidy) : undefined;
        const penalty = repayment ? repayment.discount + repayment.subsidy : 0;
        const usim = mvnoMonths > 0 ? usimCost : 0;
        const plan = carrier + mvnoTotal;
        const total = device + plan + vas + penalty + usim;

        return {
            device, extraSubsidy, carrier, carrierMonths,
            highPlan, highMonths, lowPlan, lowMonths,
            mvno: mvnoTotal,
            mvnoMonths, plan, vas, vasMonths,
            combineDiscount: selectHighCombineDiscount * highMonths + selectLowCombineDiscount * lowMonths,
            repayment, penalty, usim, total,
            monthly: total / safePeriod,
        };
    };

    const stay = calculateSelect(extra);
    const move = calculateSelect(extra, Math.min(safePeriod, mvnoMoveMonths));
    const switchingCost = move.penalty + move.usim;
    const vasSavings = stay.vas - move.vas;
    const remainingBudget = stay.plan - move.carrier + vasSavings - switchingCost;
    // Floor to the highest whole-won rate at which the switch does not cost more.
    const monthlyLimit = move.mvnoMonths > 0 && remainingBudget >= 0
        ? Math.floor(remainingBudget / move.mvnoMonths) : null;

    // Count actual monthly savings. A later plan change can erase an early gain.
    let balance = -switchingCost;
    let paybackMonths: number | null = move.mvnoMonths > 0 && balance === 0 ? 0 : null;
    for (let month = move.carrierMonths + 1; switchingCost > 0 && month <= safePeriod; month++) {
        balance += (month <= selectMinMonths ? highMonthly : lowMonthly) - mvnoPlanCost;
        if (month <= selectVasMonths) balance += selectVasCost;
        if (balance < 0) paybackMonths = null;
        else paybackMonths ??= month - move.carrierMonths;
    }

    const calculateSelfMvno = (): CalculationResult => {
        const deviceCost = selfPurchasePrice;
        const planTotal = mvnoPlanCost * safePeriod;
        const total = deviceCost + planTotal;

        return {
            device: deviceCost,
            plan: planTotal,
            penalty: 0,
            usim: 0,
            vas: 0,
            vasMonths: 0,
            total,
            monthly: total / safePeriod,
        };
    };

    const methods: MethodResult[] = [
        { ...calculatePublicSubsidy() },
        calculateSelect(0),
        stay,
        move,
        { ...calculateSelfMvno() },
    ];

    const sorted = methods.map((method, index) => ({ index, total: method.total })).sort((a, b) => a.total - b.total);
    const rankingMap = new Map<number, number>();
    sorted.forEach((item, rank) => rankingMap.set(item.index, rank + 1));

    const badgeConfigs: Record<number, { class: string; text: string }> = {
        1: { class: 'badge-primary', text: '가장 낮음' },
        2: { class: 'badge-success', text: '대안' },
        3: { class: 'badge-warning', text: '비교 필요' },
        4: { class: 'badge-warning', text: '비교 필요' },
        5: { class: 'badge-danger', text: '비용 높음' },
    };

    const finalMethods = methods.map((method, index) => {
        const rank = rankingMap.get(index) ?? 5;
        return {
            ...method,
            rank,
            badge: badgeConfigs[rank],
        };
    });

    const bestMethod = sorted[0];
    const savings = methods[0].total - bestMethod.total;
    const savingsPercent = methods[0].total > 0 ? (savings / methods[0].total) * 100 : 0;

    let minCost = stay.total;
    let optimalMonth: number | null = null;
    const timingCosts = [];
    for (let month = 1; month <= Math.min(safePeriod, 24); month++) {
        const result = calculateSelect(extra, month);
        timingCosts.push({ month, total: result.total, monthly: result.monthly });
        if (month >= selectMinMonths && result.total < minCost) {
            minCost = result.total;
            optimalMonth = month;
        }
    }

    return {
        methods: finalMethods,
        savings,
        savingsPercent,
        bestIndex: bestMethod.index,
        breakEven: {
            stayTotal: stay.total,
            planSavings: stay.plan - move.plan,
            vasSavings,
            netSavings: stay.total - move.total,
            monthlyLimit,
            paybackMonths,
        },
        timing: { costs: timingCosts, optimalMonth, minCost },
    };
}

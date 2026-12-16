"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { defaultPhoneCalculationInputs, type PhoneCalculationInputs } from "@/lib/phone-calculator";

type Quote = {
    inputs: PhoneCalculationInputs;
    update: (key: keyof PhoneCalculationInputs, value: number) => void;
    quote: PhoneCalculationInputs;
    model: string;
    setModel: (value: string) => void;
    reset: () => void;
};

const QuoteContext = createContext<Quote | null>(null);

// Changing a period or price can temporarily reduce a dependent field's limit.
// Keep the user's original values so switching back restores their estimate.
function applyLimits(quote: PhoneCalculationInputs) {
    const inputs = { ...quote };
    for (const duration of ["publicMinMonths", "publicVasMonths", "selectMinMonths", "selectVasMonths", "mvnoMoveMonths"] as const) {
        inputs[duration] = Math.min(inputs[duration], inputs.totalPeriod);
    }
    inputs.selectStoreSubsidy = Math.min(inputs.selectStoreSubsidy, inputs.devicePrice);
    inputs.selectExtraSubsidy = Math.min(inputs.selectExtraSubsidy, inputs.devicePrice - inputs.selectStoreSubsidy);
    for (const plan of ["public", "select"] as const) {
        const rate = plan === "select" ? 100 - inputs.selectDiscountRate : 100;
        const high = Math.floor(inputs[`${plan}PlanCost`] * rate / 100);
        const low = Math.floor(inputs[`${plan}LowPlanCost`] * rate / 100);
        inputs[`${plan}HighCombineDiscount`] = Math.min(inputs[`${plan}HighCombineDiscount`], high);
        inputs[`${plan}LowCombineDiscount`] = Math.min(inputs[`${plan}LowCombineDiscount`], low);
    }
    return inputs;
}

// Keep the same estimate when switching calculators or looking up a term.
export function QuoteProvider({ children }: { children: ReactNode }) {
    const [quote, setQuote] = useState(defaultPhoneCalculationInputs);
    const inputs = useMemo(() => applyLimits(quote), [quote]);
    const [model, setModel] = useState("");

    function update(key: keyof PhoneCalculationInputs, value: number) {
        setQuote(previous => ({ ...previous, [key]: value }));
    }

    function reset() {
        setQuote(defaultPhoneCalculationInputs);
        setModel("");
    }

    return (
        <QuoteContext.Provider value={{ inputs, quote, update, model, setModel, reset }}>
            {children}
        </QuoteContext.Provider>
    );
}

export function useQuote() {
    const quote = useContext(QuoteContext);
    if (!quote) throw new Error("QuoteProvider is required");
    return quote;
}

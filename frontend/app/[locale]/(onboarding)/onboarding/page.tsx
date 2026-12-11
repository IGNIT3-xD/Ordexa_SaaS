"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { BusinessSetupForm } from "@/components/onboarding/BusinessSetupForm";
import { MetaStep, SteadfastStep, ProductStep, FormLinkStep } from "@/components/onboarding/OnboardingSteps";
import { useTranslations } from "next-intl";

export default function OnBoardPage() {
    const router = useRouter();
    // 1 = Business Setup, 2 = Meta, 3 = Steadfast, 4 = Product, 5 = Form Link
    const [step, setStep] = useState(1);
    const [businessId, setBusinessId] = useState<string | null>(null);
    const t = useTranslations("Onboarding");

    const handleBusinessSuccess = (id: string) => {
        setBusinessId(id);
        setStep(2);
    };

    const handleNext = () => {
        setStep((prev) => prev + 1);
    };

    const handleSkip = () => {
        setStep((prev) => prev + 1);
    };

    const handleComplete = () => {
        if (businessId) {
            // Save to session storage so dashboard knows to show welcome banner
            sessionStorage.setItem("ordexa.pendingWelcome", "1");
            router.replace(`/dashboard/${businessId}`);
        }
    };

    // Progress Bar Calculation
    const totalSteps = 5;
    const progress = ((step - 1) / (totalSteps - 1)) * 100;

    return (
        <div className="w-full flex flex-col items-center">
            {/* Progress Bar */}
            <div className="w-full max-w-md mb-8">
                <div className="flex justify-between text-xs text-muted-foreground mb-2">
                    <span>{t("stepOf", { step, totalSteps })}</span>
                    <span>{Math.round(progress)}%</span>
                </div>
                <div className="w-full h-2 bg-black/20 dark:bg-white/20 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-orange-500 rounded-full transition-all duration-500 ease-in-out"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            {/* Render Current Step */}
            {step === 1 && (
                <BusinessSetupForm onSuccess={handleBusinessSuccess} />
            )}

            {step === 2 && businessId && (
                <MetaStep businessId={businessId} onNext={handleNext} onSkip={handleSkip} />
            )}

            {step === 3 && businessId && (
                <SteadfastStep businessId={businessId} onNext={handleNext} onSkip={handleSkip} />
            )}

            {step === 4 && businessId && (
                <ProductStep businessId={businessId} onNext={handleNext} onSkip={handleSkip} />
            )}

            {step === 5 && businessId && (
                <FormLinkStep businessId={businessId} onNext={handleComplete} />
            )}
        </div>
    );
}
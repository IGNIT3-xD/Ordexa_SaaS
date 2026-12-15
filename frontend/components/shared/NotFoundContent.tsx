"use client"

import Link from "next/link"
import FuzzyText from "@/components/shared/FuzzyText"
import PrimaryButton from "./PrimaryButton"

interface NotFoundContentProps {
    heading: string
    message: string
    homeLabel: string
    homeHref: string
}

export default function NotFoundContent({
    heading,
    message,
    homeLabel,
    homeHref,
}: NotFoundContentProps) {
    return (
        <main className="flex min-h-svh flex-col items-center justify-center px-4 py-16 text-center">
            {/* text-color flips with the .dark class; FuzzyText reads
                currentColor from the canvas, so the 404 follows the theme */}
            <div className="text-color">
                <FuzzyText
                    fontSize="clamp(5rem, 20vw, 13rem)"
                    colorSplit={0}
                    trigger="hover"
                    direction="horizontal"
                    baseIntensity={0.2}
                    hoverIntensity={0.5}
                    fuzzRange={30}
                    sliceSize={1}
                    fps={60}
                    transitionDuration={0}
                    intro
                    introDuration={1400}
                    letterSpacing={0}
                    enableHover
                    clickEffect={false}
                    glitchMode={false}
                    glitchInterval={2000}
                    glitchDuration={200}
                >
                    404
                </FuzzyText>
            </div>

            <h1 className="heading text-color mt-4">{heading}</h1>
            <p className="para para-color mt-3 max-w-md mb-4">{message}</p>

            <PrimaryButton btnText={homeLabel} href={homeHref} />
        </main>
    )
}

"use client";

import { Zap, Shield, Clock } from "lucide-react";
import { TextAnimate } from "@/components/ui/text-animate";
import { AnimatedShinyText } from "@/components/ui/animated-shiny-text";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { DotPattern } from "@/components/ui/dot-pattern";

const features = [
  {
    icon: Zap,
    title: "Fast Approval",
    description: "Apply in minutes. Funds in your account the same day.",
  },
  {
    icon: Shield,
    title: "Fair & Transparent",
    description: "No hidden fees. Clear terms. Regulated by ASIC.",
  },
  {
    icon: Clock,
    title: "Short-Term Solutions",
    description: "$500 to $5,000 when you need it most. Repay in weeks, not years.",
  },
];

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-between overflow-hidden bg-[#070b14]">
      {/* Background pattern */}
      <DotPattern
        width={24}
        height={24}
        cr={1}
        className="opacity-[0.15] [mask-image:radial-gradient(600px_circle_at_center,white,transparent)]"
      />

      {/* Main content */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        {/* Coming soon badge */}
        <div className="mb-8 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 backdrop-blur-sm">
          <AnimatedShinyText shimmerWidth={200} className="text-sm font-medium">
            Launching Q2 2026
          </AnimatedShinyText>
        </div>

        {/* Hero heading */}
        <TextAnimate
          as="h1"
          by="word"
          animation="blurInUp"
          duration={0.8}
          delay={0.1}
          className="max-w-3xl text-5xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl"
        >
          CashLift
        </TextAnimate>

        {/* Tagline */}
        <TextAnimate
          as="p"
          by="word"
          animation="fadeIn"
          duration={0.6}
          delay={0.5}
          className="mt-6 max-w-xl text-lg text-zinc-400 sm:text-xl"
        >
          Fast, fair short-term credit for Australians
        </TextAnimate>

        {/* Feature cards */}
        <div className="mt-16 grid max-w-3xl grid-cols-1 gap-6 sm:grid-cols-3">
          {features.map((feature, i) => (
            <div
              key={feature.title}
              className="group rounded-xl border border-white/[0.08] bg-white/[0.03] p-6 backdrop-blur-sm transition-all duration-300 hover:border-teal/20 hover:bg-white/[0.06]"
              style={{ animationDelay: `${0.8 + i * 0.15}s` }}
            >
              <feature.icon className="mb-3 h-6 w-6 text-teal" />
              <h3 className="mb-1.5 text-sm font-semibold text-white">
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed text-zinc-500">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Email signup */}
        <div className="mt-16 flex w-full max-w-md flex-col items-center gap-3 sm:flex-row">
          <input
            type="email"
            placeholder="Enter your email"
            className="h-12 w-full rounded-full border border-white/10 bg-white/5 px-5 text-sm text-white placeholder:text-zinc-500 focus:border-teal/40 focus:outline-none focus:ring-1 focus:ring-teal/20"
          />
          <ShimmerButton
            shimmerColor="#2dd4bf"
            background="rgba(27, 42, 74, 1)"
            className="h-12 w-full text-sm font-medium sm:w-auto sm:min-w-[140px]"
          >
            Get Notified
          </ShimmerButton>
        </div>
        <p className="mt-3 text-xs text-zinc-600">
          Be the first to know when we launch. No spam.
        </p>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full border-t border-white/[0.06] px-6 py-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs leading-relaxed text-zinc-600">
            CashLift Pty Ltd | Australian Credit Licence (pending)
          </p>
          <p className="mt-2 text-xs leading-relaxed text-zinc-700">
            Warning: This product may not be suitable for everyone. Consider
            whether the loan is right for your financial situation. Credit
            assessments apply.
          </p>
        </div>
      </footer>
    </div>
  );
}

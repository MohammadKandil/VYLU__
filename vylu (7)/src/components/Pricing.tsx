import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";

const pricingTiers = [
  {
    name: "VYLU",
    headline: "The Essentials",
    monthlyPrice: 0,
    features: [
      "3 AI PDF Scans /mo",
      "Standard Mock Tests",
      "Global Leaderboard Access",
      "Community Discord",
    ],
    ctaText: "Start for Free",
    ctaClass: "border border-white/20 hover:bg-white/10 text-white",
    iconColor: "text-gray-400",
    popular: false,
  },
  {
    name: "VYLU+",
    headline: "The Power Scholar",
    monthlyPrice: 12,
    features: [
      "Everything in Free",
      "Unlimited PDF Scans",
      "Panic Mode (24hr Sprint)",
      "Custom Professor-Style Logic",
      "Ad-free Experience",
    ],
    ctaText: "Go Plus",
    ctaClass: "bg-vylu-500 hover:bg-vylu-400 text-white shadow-[0_0_20px_rgba(46,91,255,0.4)] hover:shadow-[0_0_30px_rgba(46,91,255,0.6)]",
    iconColor: "text-vylu-400",
    popular: true,
  },
  {
    name: "VYLU Max",
    headline: "The Future Professional",
    monthlyPrice: 39,
    features: [
      "Everything in Plus",
      "Agentic Research Engine",
      "24/7 AI Voice Tutoring",
      "Pass-Guarantee Simulations",
      "Early Access to Beta Features",
    ],
    ctaText: "Unlock Max",
    ctaClass: "bg-white text-black hover:bg-gray-100",
    iconColor: "text-vylu-400",
    popular: false,
  },
];

export const Pricing = () => {
  const [isAnnual, setIsAnnual] = useState(false);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 15,
      },
    },
  };

  return (
    <section className="relative py-24 px-6 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
            Simple, transparent pricing
          </h2>
          
          {/* Billing Toggle */}
          <div className="flex items-center justify-center gap-4">
            <span className={`text-sm font-medium ${!isAnnual ? 'text-white' : 'text-gray-400'}`}>Monthly</span>
            <button
              onClick={() => setIsAnnual(!isAnnual)}
              className="relative flex h-8 w-16 cursor-pointer items-center rounded-full bg-white/10 p-1 backdrop-blur-md border border-white/10"
            >
              <motion.div
                className="h-6 w-6 rounded-full bg-vylu-500 shadow-[0_0_10px_rgba(46,91,255,0.5)]"
                layout
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                style={{
                  marginLeft: isAnnual ? "32px" : "0px",
                }}
              />
            </button>
            <span className={`text-sm font-medium ${isAnnual ? 'text-white' : 'text-gray-400'}`}>
              Annually <span className="text-vylu-400 text-xs ml-1">-25%</span>
            </span>
          </div>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch"
        >
          {pricingTiers.map((tier) => {
            const price = isAnnual ? Math.floor(tier.monthlyPrice * 0.75) : tier.monthlyPrice;
            const annualTotal = price * 12;
            
            return (
              <motion.div
                key={tier.name}
                variants={cardVariants}
                className={`relative flex flex-col p-8 rounded-3xl bg-white/5 backdrop-blur-md md:backdrop-blur-lg border h-full transition-colors duration-300 ${
                  tier.popular ? "border-vylu-500/50 shadow-[0_0_40px_rgba(46,91,255,0.15)] bg-white/10" : "border-white/10 hover:border-white/20"
                }`}
              >
                {tier.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-vylu-500 to-vylu-400 text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-[0_0_20px_rgba(46,91,255,0.3)] whitespace-nowrap">
                    Most Popular
                  </div>
                )}
                
                <div className="mb-8">
                  <h3 className="text-xl font-semibold text-white mb-2">{tier.name}</h3>
                  <p className="text-sm text-gray-400">{tier.headline}</p>
                </div>

                <div className="mb-8">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-white">$</span>
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={price}
                        initial={{ opacity: 0, scale: 0.8, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 1.2, y: -10 }}
                        className="text-5xl font-bold text-white tracking-tight"
                      >
                        {price}
                      </motion.span>
                    </AnimatePresence>
                    <span className="text-gray-400 ml-1">/mo</span>
                  </div>
                  {tier.monthlyPrice > 0 && isAnnual && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-xs text-vylu-400 mt-2 font-medium"
                    >
                      ${annualTotal} billed annually
                    </motion.p>
                  )}
                  {tier.monthlyPrice > 0 && !isAnnual && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-xs text-gray-400 mt-2"
                    >
                      ${tier.monthlyPrice}/mo billed monthly
                    </motion.p>
                  )}
                </div>

                <ul className="flex-1 space-y-4 mb-8">
                  {tier.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <Check className={`w-5 h-5 shrink-0 ${tier.iconColor}`} />
                      <span className="text-sm text-gray-300">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  className={`w-full py-4 rounded-xl font-semibold transition-all duration-200 ${tier.ctaClass}`}
                >
                  {tier.ctaText}
                </button>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};

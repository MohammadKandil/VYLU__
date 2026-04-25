import React from "react";

export default function Billing() {
  return (
    <div className="flex-1 flex items-center justify-center p-8 h-full">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-2xl bg-[#8697F7]/10 flex items-center justify-center mx-auto mb-6 border border-[#8697F7]/20">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8697F7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <line x1="2" y1="10" x2="22" y2="10" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Billing & Subscription</h2>
        <p className="text-white/40 mb-8">Manage your VYLU Pro plan, payment methods, and billing history.</p>
        
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 text-left">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-white font-medium">Pro Plan</h3>
              <p className="text-sm text-white/40">$15.00 / month</p>
            </div>
            <span className="bg-[#8697F7]/10 text-[#8697F7] text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border border-[#8697F7]/20">Active</span>
          </div>
          <div className="h-px bg-white/10 w-full my-4"></div>
          <p className="text-sm text-white/60 mb-4">Your next billing date is <span className="text-white font-medium">April 29, 2026</span>.</p>
          <button className="w-full py-2.5 rounded-xl bg-white/5 text-white font-medium hover:bg-white/10 transition-colors text-sm">
            Manage Subscription
          </button>
        </div>
      </div>
    </div>
  );
}

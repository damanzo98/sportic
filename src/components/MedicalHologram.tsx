"use client"

import React from "react";

export default function MedicalHologram({ pastInjuries = [] }: { pastInjuries?: string[] }) {
  const highlighted = (key: string) => pastInjuries.includes(key);
  const glowStyle = (color: string) => ({ filter: `drop-shadow(0 6px 18px ${color})` });

  return (
    <div className="w-full h-full flex flex-col items-center justify-center">
      <svg viewBox="0 0 200 360" className="w-64 h-auto">
        <g id="head" style={highlighted('head') ? glowStyle('#60a5fa66') : undefined}><circle cx="100" cy="40" r="18" stroke="#9ca3af" strokeWidth="1.5" fill="none" /></g>
        <g id="torso" style={highlighted('torso') ? glowStyle('#60a5fa66') : undefined}><path d="M80 60 C70 110,70 170,100 200 C130 170,130 110,120 60" stroke="#9ca3af" strokeWidth="1.5" fill="none" /></g>
        <g id="leftArm" style={highlighted('shoulder') ? glowStyle('#60a5fa66') : undefined}><path d="M80 80 C50 120,50 160,70 190" stroke="#9ca3af" strokeWidth="1.5" fill="none" /></g>
        <g id="rightArm" style={highlighted('shoulder') ? glowStyle('#60a5fa66') : undefined}><path d="M120 80 C150 120,150 160,130 190" stroke="#9ca3af" strokeWidth="1.5" fill="none" /></g>
        <g id="leftLeg" style={highlighted('knee') || highlighted('hamstring') ? glowStyle('#60a5fa66') : undefined}><path d="M95 200 C90 240,90 280,88 320" stroke="#9ca3af" strokeWidth="1.5" fill="none" /></g>
        <g id="rightLeg" style={highlighted('knee') || highlighted('ankle') ? glowStyle('#60a5fa66') : undefined}><path d="M105 200 C110 240,110 280,112 320" stroke="#9ca3af" strokeWidth="1.5" fill="none" /></g>
      </svg>
      <div className="mt-3 text-sm text-cyan-100/80"><div>Injured groups highlighted</div><div className="text-xs text-slate-400">{pastInjuries.join(', ') || 'None'}</div></div>
    </div>
  );
}

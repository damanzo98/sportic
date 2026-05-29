"use client"

import React, { useEffect, useRef, useState } from 'react';

type PlayerShort = { id: string; name: string; daysOut?: number; img?: string };

export default function PerformanceWidget({ players }: { players: PlayerShort[] }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const intervalRef = useRef<number | null>(null);

  // autoplay rotation
  useEffect(() => {
    if (!playing) return;
    intervalRef.current = window.setInterval(() => setIndex((i) => (i + 1) % players.length), 5000);
    return () => { if (intervalRef.current) window.clearInterval(intervalRef.current); };
  }, [players.length, playing]);

  const current = players[index] || players[0];

  return (
    <div onMouseEnter={() => setPlaying(false)} onMouseLeave={() => setPlaying(true)} className="w-full h-full bg-slate-900/30 backdrop-blur-md border border-slate-800/40 rounded-lg p-4 relative">
      <div className="absolute top-4 right-4 flex items-center gap-2">
        <div className="text-xs text-slate-300">{current?.name}</div>
        <div className="text-xs px-2 py-0.5 rounded-full bg-rose-500 text-slate-900 animate-pulse">LIVE</div>
      </div>

      <div className="h-full flex flex-col">
        <h3 className="text-lg font-semibold text-slate-100 mb-2">Performance a colpo d'occhio</h3>
        <div className="flex-1 flex items-center justify-center">
          {/* simple mock chart: animated bars */}
          <div className="flex items-end gap-2 h-40">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className={`w-6 bg-gradient-to-t from-cyan-400 to-cyan-200 rounded ${i%2? 'opacity-80':'opacity-95'}`} style={{ height: `${20 + ((i + index) * 7) % 80}px` }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

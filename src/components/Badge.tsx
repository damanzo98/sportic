"use client";

import { motion } from "framer-motion";

export default function Badge({ children, color = "cyan" }: { children: React.ReactNode; color?: string }) {
  const bg = {
    cyan: "border border-[color:var(--accent)] bg-[color:var(--accent)]/10 text-[color:var(--accent)]",
    red: "border border-[color:var(--danger)] bg-[color:var(--danger)]/10 text-[color:var(--danger)]",
    green: "border border-[color:var(--success)] bg-[color:var(--success)]/10 text-[color:var(--success)]",
  }[color];

  return (
    <motion.span whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${bg}`}>
      {children}
    </motion.span>
  );
}

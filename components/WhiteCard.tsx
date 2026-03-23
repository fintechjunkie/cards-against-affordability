"use client";

import { motion } from "framer-motion";

interface WhiteCardProps {
  text: string;
  index: number;
  selected: boolean;
  onSelect: () => void;
  disabled?: boolean;
}

export default function WhiteCard({
  text,
  index,
  selected,
  onSelect,
  disabled = false,
}: WhiteCardProps) {
  return (
    <motion.button
      className={`relative w-full max-w-[280px] aspect-card bg-card-white rounded-xl p-6 flex flex-col justify-between shadow-[0_8px_32px_rgba(0,0,0,0.6)] overflow-hidden text-left transition-colors ${
        selected
          ? "ring-4 ring-accent-gold"
          : "hover:ring-2 hover:ring-card-white/50"
      } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
      onClick={disabled ? undefined : onSelect}
      initial={{ translateY: 60, opacity: 0, rotate: (Math.random() - 0.5) * 6 }}
      animate={{ translateY: 0, opacity: 1, rotate: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.08,
        type: "spring",
        stiffness: 200,
        damping: 20,
      }}
      whileHover={disabled ? {} : { translateY: -8, scale: 1.02 }}
    >
      <p className="font-card text-card-black text-base leading-relaxed">
        {text}
      </p>
      <p className="font-mono text-card-black/30 text-[10px] mt-4">
        Not Financial Advice
      </p>
      <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-[0.04] pointer-events-none rounded-xl" />
    </motion.button>
  );
}

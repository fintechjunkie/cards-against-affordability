"use client";

import { motion } from "framer-motion";

interface BlackCardProps {
  text: string;
  animate?: boolean;
}

export default function BlackCard({ text, animate = true }: BlackCardProps) {
  return (
    <motion.div
      className="relative w-full max-w-[280px] aspect-card bg-card-black rounded-xl p-6 flex flex-col justify-between shadow-[0_8px_32px_rgba(0,0,0,0.6)] overflow-hidden"
      initial={animate ? { rotateY: 180, opacity: 0 } : false}
      animate={{ rotateY: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      style={{ transformStyle: "preserve-3d" }}
    >
      <p className="font-card text-card-white text-lg leading-relaxed">
        {text}
      </p>
      <p className="font-mono text-card-white/30 text-[10px] mt-4">
        Cards Against Affordability&reg;
      </p>
      {/* Noise overlay */}
      <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-[0.04] pointer-events-none rounded-xl" />
    </motion.div>
  );
}

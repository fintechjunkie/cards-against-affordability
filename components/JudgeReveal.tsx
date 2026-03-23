"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { JudgeResponse } from "@/lib/types";

interface JudgeRevealProps {
  result: JudgeResponse;
}

export default function JudgeReveal({ result }: JudgeRevealProps) {
  const [phase, setPhase] = useState<
    "typing" | "counting" | "score" | "oneliner" | "done"
  >("typing");
  const [displayScore, setDisplayScore] = useState(0);
  const [typedText, setTypedText] = useState("");

  const judgmentText = "Claude has judged you.";

  // Phase 1: Type out judgment text
  useEffect(() => {
    if (phase !== "typing") return;
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setTypedText(judgmentText.slice(0, i));
      if (i >= judgmentText.length) {
        clearInterval(interval);
        setTimeout(() => setPhase("counting"), 800);
      }
    }, 40);
    return () => clearInterval(interval);
  }, [phase]);

  // Phase 2: Count up to score
  useEffect(() => {
    if (phase !== "counting") return;
    let current = 0;
    const interval = setInterval(() => {
      current++;
      setDisplayScore(current);
      if (current >= result.score) {
        clearInterval(interval);
        setPhase("score");
        setTimeout(() => setPhase("oneliner"), 400);
      }
    }, 120);
    return () => clearInterval(interval);
  }, [phase, result.score]);

  // Phase 3: Show one-liner, then done
  useEffect(() => {
    if (phase !== "oneliner") return;
    const timer = setTimeout(() => setPhase("done"), 600);
    return () => clearTimeout(timer);
  }, [phase]);

  const scoreColor =
    result.score >= 8
      ? "text-accent-gold"
      : result.score <= 3
      ? "text-accent-red"
      : "text-card-white";

  const scoreAnimation =
    result.score >= 8
      ? { scale: [1, 1.2, 1], transition: { duration: 0.3 } }
      : result.score <= 3
      ? { y: [0, 10, -5, 0], transition: { duration: 0.4 } }
      : { scale: [1, 1.1, 1], transition: { duration: 0.2 } };

  return (
    <div className="flex flex-col items-center gap-6 py-8">
      {/* Typing text */}
      <p className="font-mono text-card-white/70 text-lg h-7">
        {typedText}
        {phase === "typing" && (
          <span className="animate-pulse">|</span>
        )}
      </p>

      {/* Score */}
      <AnimatePresence>
        {phase !== "typing" && (
          <motion.div
            className={`font-mono font-bold ${scoreColor}`}
            style={{ fontSize: "clamp(64px, 10vw, 96px)" }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{
              opacity: 1,
              scale: 1,
              ...(phase === "score" ? scoreAnimation : {}),
            }}
          >
            {displayScore}/10
          </motion.div>
        )}
      </AnimatePresence>

      {/* Micro-shake for high scores */}
      {phase === "score" && result.score >= 8 && (
        <motion.div
          className="fixed inset-0 pointer-events-none"
          animate={{ x: [0, -2, 2, -2, 2, 0] }}
          transition={{ duration: 0.3 }}
        />
      )}

      {/* One-liner */}
      <AnimatePresence>
        {(phase === "oneliner" || phase === "done") && (
          <motion.p
            className="font-mono italic text-card-white/80 text-center text-lg max-w-md px-4"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
          >
            &ldquo;{result.oneLiner}&rdquo;
          </motion.p>
        )}
      </AnimatePresence>

      {/* Share button pulse */}
      <AnimatePresence>
        {phase === "done" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <motion.div
              animate={{
                scale: [1, 1.08, 1, 1.08, 1],
              }}
              transition={{ duration: 1.2, delay: 0.2 }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

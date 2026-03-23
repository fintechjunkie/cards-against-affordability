"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import BlackCard from "./BlackCard";
import Hand from "./Hand";
import JudgeReveal from "./JudgeReveal";
import ShareCard from "./ShareCard";
import { toPng } from "html-to-image";
import {
  GameState,
  BlackCard as BlackCardType,
  JudgeResponse,
  GenerateCardsResponse,
} from "@/lib/types";

const LOADING_MESSAGES = [
  "Calculating your net worth...",
  "Checking if avocado toast is covered by insurance...",
  "Generating reasons your rent went up again...",
  "Consulting the vibes...",
  "Printing your financial situation on a card...",
];

const SUFFERING_MESSAGES: Record<string, string> = {
  low: "You're financially thriving. We don't trust you.",
  mid: "Solidly cooked. Welcome to the majority.",
  high: "Extremely relatable. Please see a financial advisor.",
  max: "You are the target market. Also the content.",
};

function getSufferingMessage(avg: number): string {
  if (avg <= 3) return SUFFERING_MESSAGES.low;
  if (avg <= 6) return SUFFERING_MESSAGES.mid;
  if (avg <= 8) return SUFFERING_MESSAGES.high;
  return SUFFERING_MESSAGES.max;
}

export default function GameBoard() {
  const [gameState, setGameState] = useState<GameState>("LOADING");
  const [blackCard, setBlackCard] = useState<BlackCardType | null>(null);
  const [hand, setHand] = useState<string[]>([]);
  const [pool, setPool] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [result, setResult] = useState<JudgeResponse | null>(null);
  const [loadingMsg, setLoadingMsg] = useState(LOADING_MESSAGES[0]);
  const [roundsPlayed, setRoundsPlayed] = useState(0);
  const [allScores, setAllScores] = useState<number[]>([]);
  const [showSuffering, setShowSuffering] = useState(false);
  const [shareToast, setShareToast] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cycle loading messages
  useEffect(() => {
    if (gameState !== "LOADING") return;
    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % LOADING_MESSAGES.length;
      setLoadingMsg(LOADING_MESSAGES[i]);
    }, 1500);
    return () => clearInterval(interval);
  }, [gameState]);

  // Fetch cards
  const fetchCards = useCallback(async () => {
    setGameState("LOADING");
    setError(null);
    try {
      const res = await fetch("/api/generate-cards", { method: "POST" });
      if (!res.ok) throw new Error("Failed to generate cards");
      const data: GenerateCardsResponse = await res.json();
      setBlackCard(data.blackCard);
      setHand(data.whiteCards.slice(0, 7));
      setPool(data.whiteCards.slice(7));
      setSelectedIndex(null);
      setResult(null);
      setGameState("DEALING");
      // Transition to PLAYING after deal animation
      setTimeout(() => setGameState("PLAYING"), 1200);
    } catch {
      setError("The economy crashed again. Try refreshing.");
      setGameState("LOADING");
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchCards();
  }, [fetchCards]);

  // Submit card for judging
  const handleSubmit = async () => {
    if (selectedIndex === null || !blackCard) return;
    const whiteCard = hand[selectedIndex];
    setGameState("JUDGING");

    try {
      const res = await fetch("/api/judge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blackCard: blackCard.text,
          whiteCard,
        }),
      });
      const data: JudgeResponse = await res.json();
      setResult(data);
      setAllScores((prev) => [...prev, data.score]);
      setRoundsPlayed((prev) => prev + 1);
      setGameState("RESULT");
    } catch {
      setResult({
        score: 0,
        oneLiner: "Even Claude can't process this right now.",
      });
      setGameState("RESULT");
    }
  };

  // Next round
  const handleNextRound = async () => {
    // Check if we should show suffering score
    if ((roundsPlayed) % 5 === 0 && roundsPlayed > 0) {
      setShowSuffering(true);
      return;
    }

    // If pool is running low, fetch new cards
    if (pool.length < 7) {
      await fetchCards();
      return;
    }

    // Draw new hand from pool
    setHand(pool.slice(0, 7));
    setPool(pool.slice(7));
    setSelectedIndex(null);
    setResult(null);

    // Fetch new black card (reuse pool but need new black card)
    try {
      const res = await fetch("/api/generate-cards", { method: "POST" });
      if (!res.ok) throw new Error();
      const data: GenerateCardsResponse = await res.json();
      setBlackCard(data.blackCard);
      // Add new white cards to pool
      setPool((prev) => [...prev, ...data.whiteCards]);
    } catch {
      // Use existing cards
    }

    setGameState("DEALING");
    setTimeout(() => setGameState("PLAYING"), 1200);
  };

  // Share
  const handleShare = async () => {
    const shareCard = document.getElementById("share-card");
    if (!shareCard) return;

    try {
      const dataUrl = await toPng(shareCard, {
        width: 1080,
        height: 1080,
        pixelRatio: 2,
      });

      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], "my-affordability-score.png", {
        type: "image/png",
      });

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `I scored ${result?.score}/10 on Cards Against Affordability`,
          text: `"${result?.oneLiner}"`,
        });
      } else {
        // Desktop fallback: download
        const link = document.createElement("a");
        link.download = "my-affordability-score.png";
        link.href = dataUrl;
        link.click();
      }

      setShareToast(true);
      setTimeout(() => setShareToast(false), 3000);
    } catch {
      // User cancelled share
    }
  };

  // Loading / Error state
  if (gameState === "LOADING") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8">
        {error ? (
          <>
            <p className="font-mono text-accent-red text-center text-lg">
              {error}
            </p>
            <button
              onClick={fetchCards}
              className="font-mono text-card-white bg-ui-gray px-6 py-3 rounded-lg hover:bg-card-white/10 transition-colors"
            >
              Try Again
            </button>
          </>
        ) : (
          <>
            <div className="flex gap-2">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-3 h-3 bg-card-white rounded-full"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{
                    duration: 1.2,
                    repeat: Infinity,
                    delay: i * 0.2,
                  }}
                />
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.p
                key={loadingMsg}
                className="font-mono text-card-white/60 text-center italic"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                {loadingMsg}
              </motion.p>
            </AnimatePresence>
          </>
        )}
      </div>
    );
  }

  // Suffering score overlay
  if (showSuffering) {
    const avg =
      allScores.length > 0
        ? allScores.reduce((a, b) => a + b, 0) / allScores.length
        : 0;
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8 px-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <p className="font-mono text-card-white/50 text-sm uppercase tracking-widest mb-4">
            Lifetime Suffering Score
          </p>
          <p className="font-mono text-accent-gold text-6xl font-bold mb-6">
            {avg.toFixed(1)}/10
          </p>
          <p className="font-mono text-card-white/70 italic text-lg max-w-md">
            {getSufferingMessage(avg)}
          </p>
        </motion.div>
        <button
          onClick={() => {
            setShowSuffering(false);
            handleNextRound();
          }}
          className="font-mono text-card-white bg-ui-gray px-6 py-3 rounded-lg hover:bg-card-white/10 transition-colors"
        >
          Keep Suffering
        </button>
      </div>
    );
  }

  const selectedCard = selectedIndex !== null ? hand[selectedIndex] : null;

  return (
    <div className="flex flex-col items-center gap-8 pb-12">
      {/* Black Card */}
      {blackCard && (
        <div className="flex justify-center pt-4">
          <BlackCard
            text={blackCard.text}
            animate={gameState === "DEALING"}
          />
        </div>
      )}

      {/* Judging state: selected card floats up */}
      {(gameState === "JUDGING" || gameState === "RESULT") && selectedCard && (
        <motion.div
          className="flex justify-center"
          initial={{ y: 100, scale: 0.9 }}
          animate={{ y: 0, scale: 1.05 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          <div className="relative w-full max-w-[280px] aspect-card bg-card-white rounded-xl p-6 flex flex-col justify-between shadow-[0_8px_32px_rgba(0,0,0,0.6)] overflow-hidden ring-4 ring-accent-gold">
            <p className="font-card text-card-black text-base leading-relaxed">
              {selectedCard}
            </p>
            <p className="font-mono text-card-black/30 text-[10px] mt-4">
              Not Financial Advice
            </p>
            <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-[0.04] pointer-events-none rounded-xl" />
          </div>
        </motion.div>
      )}

      {/* Judging indicator */}
      {gameState === "JUDGING" && (
        <div className="flex flex-col items-center gap-4">
          <p className="font-mono text-card-white/60 italic">
            Claude is judging you...
          </p>
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-2 h-2 bg-accent-gold rounded-full"
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  delay: i * 0.15,
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Result */}
      {gameState === "RESULT" && result && (
        <>
          <JudgeReveal result={result} />

          {/* Action buttons */}
          <div className="flex flex-wrap gap-4 justify-center">
            <motion.button
              onClick={handleShare}
              className="font-mono text-card-black bg-accent-gold px-6 py-3 rounded-lg font-bold hover:brightness-110 transition-all"
              animate={{
                scale: [1, 1.08, 1, 1.08, 1],
              }}
              transition={{ duration: 1.2, delay: 2.5 }}
            >
              Share This
            </motion.button>
            <button
              onClick={handleNextRound}
              className="font-mono text-card-white bg-ui-gray px-6 py-3 rounded-lg hover:bg-card-white/10 transition-colors"
            >
              Next Round
            </button>
            <button
              onClick={() => {
                setRoundsPlayed(0);
                setAllScores([]);
                fetchCards();
              }}
              className="font-mono text-card-white/50 px-6 py-3 rounded-lg hover:text-card-white transition-colors"
            >
              New Game
            </button>
          </div>

          {/* ShareCard (off-screen for capture) */}
          {blackCard && selectedCard && (
            <ShareCard
              blackCardText={blackCard.text}
              whiteCardText={selectedCard}
              result={result}
            />
          )}
        </>
      )}

      {/* Player hand */}
      {(gameState === "DEALING" || gameState === "PLAYING") && (
        <>
          <Hand
            cards={hand}
            selectedIndex={selectedIndex}
            onSelect={setSelectedIndex}
            disabled={gameState === "DEALING"}
          />

          {/* Submit button */}
          <AnimatePresence>
            {selectedIndex !== null && gameState === "PLAYING" && (
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                onClick={handleSubmit}
                className="font-mono text-card-black bg-accent-gold px-8 py-4 rounded-lg font-bold text-lg hover:brightness-110 transition-all shadow-lg"
              >
                Submit
              </motion.button>
            )}
          </AnimatePresence>
        </>
      )}

      {/* Share toast */}
      <AnimatePresence>
        {shareToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 font-mono text-card-white bg-ui-gray px-6 py-3 rounded-lg shadow-xl"
          >
            Cope. Share. Repeat.
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

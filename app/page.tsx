import GameBoard from "@/components/GameBoard";

export default function Home() {
  return (
    <main className="min-h-screen bg-bg-dark">
      {/* Header */}
      <header className="flex flex-col items-center pt-8 pb-6 px-4">
        <h1 className="font-card text-card-white text-3xl sm:text-4xl text-center">
          Cards Against Affordability
        </h1>
        <p className="font-mono text-card-white/30 text-xs mt-2 tracking-wider uppercase">
          The card game for people who can&apos;t afford rent
        </p>
      </header>

      {/* Game */}
      <GameBoard />
    </main>
  );
}

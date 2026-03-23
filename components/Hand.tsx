"use client";

import WhiteCard from "./WhiteCard";

interface HandProps {
  cards: string[];
  selectedIndex: number | null;
  onSelect: (index: number) => void;
  disabled?: boolean;
}

export default function Hand({
  cards,
  selectedIndex,
  onSelect,
  disabled = false,
}: HandProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 justify-items-center w-full max-w-5xl mx-auto px-4">
      {cards.map((card, index) => (
        <WhiteCard
          key={`${card}-${index}`}
          text={card}
          index={index}
          selected={selectedIndex === index}
          onSelect={() => onSelect(index)}
          disabled={disabled}
        />
      ))}
    </div>
  );
}

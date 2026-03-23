"use client";

import { JudgeResponse } from "@/lib/types";

interface ShareCardProps {
  blackCardText: string;
  whiteCardText: string;
  result: JudgeResponse;
}

export default function ShareCard({
  blackCardText,
  whiteCardText,
  result,
}: ShareCardProps) {
  const scoreColor = result.score >= 8 ? "#d4a017" : result.score <= 3 ? "#c0392b" : "#f5f0e8";

  return (
    <div
      id="share-card"
      className="fixed -left-[9999px] top-0"
      style={{
        width: 1080,
        height: 1080,
        backgroundColor: "#0a0a0a",
        fontFamily: "'Special Elite', cursive",
        padding: 60,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <div
        style={{
          fontFamily: "'Space Mono', monospace",
          color: "#f5f0e8",
          fontSize: 24,
          letterSpacing: 2,
          textTransform: "uppercase",
          marginBottom: 40,
        }}
      >
        Cards Against Affordability
      </div>

      {/* Cards area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 24 }}>
        {/* Black Card */}
        <div
          style={{
            backgroundColor: "#1a1a1a",
            borderRadius: 16,
            padding: 32,
            color: "#f5f0e8",
            fontSize: 28,
            lineHeight: 1.4,
            border: "2px solid #333",
          }}
        >
          {blackCardText}
        </div>

        {/* Plus sign */}
        <div
          style={{
            color: "#f5f0e8",
            fontSize: 36,
            textAlign: "center",
            fontFamily: "'Space Mono', monospace",
          }}
        >
          +
        </div>

        {/* White Card */}
        <div
          style={{
            backgroundColor: "#f5f0e8",
            borderRadius: 16,
            padding: 32,
            color: "#0a0a0a",
            fontSize: 28,
            lineHeight: 1.4,
          }}
        >
          {whiteCardText}
        </div>
      </div>

      {/* Divider */}
      <div
        style={{
          borderTop: "2px solid #333",
          margin: "32px 0",
        }}
      />

      {/* Score section */}
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            fontFamily: "'Space Mono', monospace",
            color: "#f5f0e8",
            fontSize: 20,
            marginBottom: 8,
            textTransform: "uppercase",
            letterSpacing: 2,
          }}
        >
          Claude&apos;s Verdict
        </div>
        <div
          style={{
            fontFamily: "'Space Mono', monospace",
            color: scoreColor,
            fontSize: 72,
            fontWeight: "bold",
            lineHeight: 1,
          }}
        >
          {result.score}/10
        </div>
        <div
          style={{
            fontFamily: "'Space Mono', monospace",
            color: "#f5f0e8",
            fontSize: 22,
            fontStyle: "italic",
            marginTop: 16,
            opacity: 0.8,
          }}
        >
          &ldquo;{result.oneLiner}&rdquo;
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          fontFamily: "'Space Mono', monospace",
          color: "#f5f0e8",
          fontSize: 16,
          textAlign: "center",
          marginTop: 32,
          opacity: 0.4,
        }}
      >
        #CardsAgainstAffordability
      </div>
    </div>
  );
}

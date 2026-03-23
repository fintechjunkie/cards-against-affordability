import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { readFileSync } from "fs";
import { join } from "path";
import { JudgeRequest, JudgeResponse } from "@/lib/types";

function getApiKey(): string {
  if (process.env.ANTHROPIC_API_KEY) return process.env.ANTHROPIC_API_KEY;
  try {
    const envPath = join(process.cwd(), ".env.local");
    const content = readFileSync(envPath, "utf-8");
    const match = content.match(/ANTHROPIC_API_KEY=(.+)/);
    if (match) return match[1].trim();
  } catch {}
  return "";
}

const anthropic = new Anthropic({
  apiKey: getApiKey(),
});

export async function POST(request: NextRequest) {
  try {
    const { blackCard, whiteCard }: JudgeRequest = await request.json();

    if (!blackCard || !whiteCard) {
      return NextResponse.json(
        { error: "Missing blackCard or whiteCard" },
        { status: 400 }
      );
    }

    const prompt = `You are the AI judge for "Cards Against Affordability," a dark comedy card game about the cost-of-living crisis.

A player just submitted this combination:

BLACK CARD (prompt): "${blackCard}"
WHITE CARD (answer): "${whiteCard}"

Score this combo from 1 to 10 based on:
- Comedic timing and surprise (does the answer land unexpectedly?)
- Relatability (will a broke millennial/Gen Z groan and laugh?)
- Darkness (the funnier because it's true)
- Specificity (specific = funnier than vague)

Then write ONE savage, witty one-liner reacting to the combo. The one-liner should sound like a disappointed but impressed friend, a broke philosopher, or a Yelp review of someone's life choices. Max 15 words. No hashtags.

Respond ONLY with valid JSON:
{
  "score": 7,
  "oneLiner": "Bold strategy for someone whose credit score is also a 7."
}`;

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 150,
      messages: [{ role: "user", content: prompt }],
    });

    const text =
      message.content[0].type === "text" ? message.content[0].text : "";
    const cleaned = text
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();
    const parsed = JSON.parse(cleaned);

    const score = Math.min(10, Math.max(1, Math.round(parsed.score)));
    const response: JudgeResponse = {
      score,
      oneLiner: parsed.oneLiner,
      ...(score >= 9 ? { perfect: true } : {}),
    };

    return NextResponse.json(response);
  } catch {
    return NextResponse.json(
      {
        score: 0,
        oneLiner: "Even Claude can't process this right now.",
      },
      { status: 200 }
    );
  }
}

import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { readFileSync } from "fs";
import { join } from "path";
import { GenerateCardsResponse } from "@/lib/types";

function getApiKey(): string {
  if (process.env.ANTHROPIC_API_KEY) return process.env.ANTHROPIC_API_KEY;
  // Fallback: read directly from .env.local (Next.js env loading can fail with spaces in paths)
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

const PROMPT = `You are the card writer for "Cards Against Affordability," a dark satirical card game about the modern cost-of-living crisis. Generate cards in the exact style of Cards Against Humanity — short, punchy, dark, absurdist, and very funny.

Generate:
1. ONE black card (a prompt). It must contain exactly one blank represented as "___". The blank should complete a sentence in a funny, uncomfortable, or darkly relatable way. The topic must relate to: rent, groceries, wages, side hustles, inflation, debt, housing, avocado toast jokes, working multiple jobs, saying "treat yourself" while buying the store-brand cereal, landlords, student loans, the gig economy, or general financial despair.

2. TWENTY white cards (answers). Each is a short phrase, noun, or sentence (2-10 words). They should be specific, surprising, and work as fill-in-the-blank answers. Mix the serious with the absurd. Some should be darkly funny when combined with almost any black card. Some should be so specific they're only funny with certain prompts.

White card themes to pull from: specific grocery items, corporate buzzwords used by broke people, coping mechanisms, things you sold, things you stopped buying, housing situations, situationships of financial despair, generational trauma, landlord behavior, side hustle culture, the vibe of checking your bank account.

Respond ONLY with valid JSON in this exact format — no preamble, no markdown, no explanation:
{
  "blackCard": {
    "text": "In this economy, the only thing keeping me going is ___.",
    "pick": 1
  },
  "whiteCards": [
    "the expired coupon I found in my coat",
    "pretending I'm not home when the landlord knocks",
    "a Costco membership I share with four strangers",
    "the 401k I cashed out and will never speak of again",
    "telling people I'm between apartments",
    "a side hustle that pays $4.70 an hour after expenses",
    "the Spotify Premium I cancelled and re-subscribed to three times",
    "a grocery store loyalty card that knows more about me than my family",
    "negotiating with myself in the cereal aisle",
    "declining a wedding invitation because of scheduling conflicts",
    "pretending the check engine light is decorative",
    "the treat yourself latte I regret every single day",
    "my landlord raising rent because of vibes",
    "applying to jobs that require 10 years experience for entry level",
    "crying in the Trader Joes parking lot",
    "a financial plan that is just hoping for the best",
    "selling plasma to afford brunch",
    "the audacity of my student loan balance",
    "a budget spreadsheet I made once and never opened again",
    "googling is it normal to not have savings at 30"
  ]
}`;

function shuffle<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

async function generateCards(): Promise<GenerateCardsResponse> {
  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1500,
    temperature: 1.0,
    messages: [{ role: "user", content: PROMPT }],
  });

  const text =
    message.content[0].type === "text" ? message.content[0].text : "";

  // Strip any markdown fences
  const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  const parsed = JSON.parse(cleaned);

  // Validate structure
  if (!parsed.blackCard?.text || !Array.isArray(parsed.whiteCards)) {
    throw new Error("Invalid response structure");
  }

  return {
    blackCard: {
      text: parsed.blackCard.text,
      pick: 1,
    },
    whiteCards: shuffle(parsed.whiteCards),
  };
}

export async function POST() {
  try {
    const cards = await generateCards();
    return NextResponse.json(cards);
  } catch (firstError) {
    // Retry once on failure
    try {
      const cards = await generateCards();
      return NextResponse.json(cards);
    } catch {
      return NextResponse.json(
        { error: "Failed to generate cards" },
        { status: 500 }
      );
    }
  }
}

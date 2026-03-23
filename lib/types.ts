export type GameState = "LOADING" | "DEALING" | "PLAYING" | "JUDGING" | "RESULT" | "SHARE";

export interface BlackCard {
  text: string;
  pick: 1;
}

export interface GenerateCardsResponse {
  blackCard: BlackCard;
  whiteCards: string[];
}

export interface JudgeRequest {
  blackCard: string;
  whiteCard: string;
}

export interface JudgeResponse {
  score: number;
  oneLiner: string;
  perfect?: boolean;
}

export interface GameRound {
  blackCard: BlackCard;
  hand: string[];
  selectedCard: string | null;
  result: JudgeResponse | null;
}

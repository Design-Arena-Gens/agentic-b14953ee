import { create } from "zustand";
import { createPrng, shuffleInPlace } from "@/lib/random";
import {
  TarotCard,
  buildFullDeck,
  SpreadType,
  getSpreadLayout,
  DeckVariant,
} from "@/lib/tarot";

export type ShuffleMode = "auto" | "manual";

export type DrawnCard = {
  card: TarotCard;
  faceUp: boolean;
};

export type TarotState = {
  variant: DeckVariant;
  seed: string;
  spread: SpreadType;
  shuffleMode: ShuffleMode;
  deck: TarotCard[];
  drawn: DrawnCard[];
  isShuffling: boolean;
  // manual shuffle gesture influence 0..1
  manualEnergy: number;

  setVariant: (v: DeckVariant) => void;
  setSeed: (s: string) => void;
  setSpread: (t: SpreadType) => void;
  setShuffleMode: (m: ShuffleMode) => void;

  resetDeck: () => void;
  shuffleDeck: () => void;
  drawNext: () => void;
  flipLast: () => void;
  clearDrawn: () => void;

  // manual shuffle interactions
  pumpManualEnergy: (amount?: number) => void;
};

function generateSeed(): string {
  return Math.random().toString(36).slice(2, 10);
}

const FULL_DECK = buildFullDeck();

export const useTarotStore = create<TarotState>((set, get) => ({
  variant: "Conver",
  seed: generateSeed(),
  spread: "three",
  shuffleMode: "auto",
  deck: [...FULL_DECK],
  drawn: [],
  isShuffling: false,
  manualEnergy: 0,

  setVariant: (variant) => set({ variant }),
  setSeed: (seed) => set({ seed }),
  setSpread: (spread) => {
    set({ spread });
    // reset draws when changing spread
    get().clearDrawn();
  },
  setShuffleMode: (shuffleMode) => set({ shuffleMode }),

  resetDeck: () => set({ deck: [...FULL_DECK], drawn: [] }),

  shuffleDeck: () => {
    const { seed } = get();
    const prng = createPrng(seed);
    const deck = [...FULL_DECK];
    shuffleInPlace(deck, prng);
    set({ deck, isShuffling: true });
    // stop shuffling indicator after short delay (animation-controlled outside too)
    setTimeout(() => set({ isShuffling: false }), 1000);
  },

  drawNext: () => {
    const { deck, drawn } = get();
    if (deck.length === 0) return;
    const next = deck[0];
    set({ deck: deck.slice(1), drawn: [...drawn, { card: next, faceUp: false }] });
  },

  flipLast: () => {
    const { drawn } = get();
    if (drawn.length === 0) return;
    const updated = [...drawn];
    updated[updated.length - 1] = {
      ...updated[updated.length - 1],
      faceUp: !updated[updated.length - 1].faceUp,
    };
    set({ drawn: updated });
  },

  clearDrawn: () => set({ drawn: [] }),

  pumpManualEnergy: (amount = 0.05) => {
    const current = get().manualEnergy;
    const next = Math.min(1, current + amount);
    set({ manualEnergy: next });
    // decay automatically
    requestAnimationFrame(() => set({ manualEnergy: Math.max(0, next - 0.03) }));
  },
}));

export function requiredCardsForSpread(spread: SpreadType): number {
  switch (spread) {
    case "one":
      return 1;
    case "three":
      return 3;
    case "cross":
      return 5;
    case "celtic":
      return 10;
  }
}

export function getCurrentLayout() {
  const spread = useTarotStore.getState().spread;
  return getSpreadLayout(spread);
}

"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { useTarotStore } from "@/store/useTarotStore";
import { DECK_VARIANTS, SpreadType } from "@/lib/tarot";

export default function ControlPanel() {
  const {
    variant,
    setVariant,
    seed,
    setSeed,
    spread,
    setSpread,
    shuffleMode,
    setShuffleMode,
    shuffleDeck,
    drawNext,
    flipLast,
    clearDrawn,
    resetDeck,
    pumpManualEnergy,
  } = useTarotStore();

  const { theme, setTheme } = useTheme();
  const [localSeed, setLocalSeed] = useState(seed);
  const pumpingRef = useRef<number | null>(null);

  useEffect(() => setLocalSeed(seed), [seed]);

  const startPump = () => {
    if (pumpingRef.current) return;
    const tick = () => {
      pumpManualEnergy(0.07);
      pumpingRef.current = window.setTimeout(tick, 60);
    };
    tick();
  };
  const stopPump = () => {
    if (pumpingRef.current) {
      clearTimeout(pumpingRef.current);
      pumpingRef.current = null;
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Configuration</h2>
          <button
            className="text-xs px-3 py-1.5 rounded-md bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? "Mode clair" : "Mode sombre"}
          </button>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3">
          <label className="text-xs text-zinc-500">Variante du Tarot</label>
          <select
            value={variant}
            onChange={(e) => setVariant(e.target.value as any)}
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:bg-zinc-950 dark:border-zinc-800"
          >
            {DECK_VARIANTS.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>

          <label className="text-xs text-zinc-500">Type de tirage</label>
          <select
            value={spread}
            onChange={(e) => setSpread(e.target.value as SpreadType)}
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:bg-zinc-950 dark:border-zinc-800"
          >
            <option value="one">1 carte</option>
            <option value="three">Lin?aire (3 cartes)</option>
            <option value="cross">Croix</option>
            <option value="celtic">Grand tirage (10)</option>
          </select>

          <label className="text-xs text-zinc-500">Graine (seed) pour reproductibilit?</label>
          <div className="flex gap-2">
            <input
              value={localSeed}
              onChange={(e) => setLocalSeed(e.target.value)}
              className="flex-1 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:bg-zinc-950 dark:border-zinc-800"
            />
            <button
              className="rounded-md border px-3 py-2 text-sm border-zinc-300 dark:border-zinc-800"
              onClick={() => setSeed(localSeed)}
            >
              Fixer
            </button>
          </div>

          <label className="text-xs text-zinc-500">Mode de m?lange</label>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShuffleMode("auto")}
              className={`px-3 py-1.5 rounded-md text-sm border ${shuffleMode === "auto" ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" : "border-zinc-300 dark:border-zinc-800"}`}
            >
              Automatique
            </button>
            <button
              onClick={() => setShuffleMode("manual")}
              className={`px-3 py-1.5 rounded-md text-sm border ${shuffleMode === "manual" ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" : "border-zinc-300 dark:border-zinc-800"}`}
            >
              Manuel
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
        <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Actions</h2>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            className="rounded-md bg-zinc-900 text-white px-3 py-2 text-sm dark:bg-zinc-100 dark:text-zinc-900"
            onClick={shuffleDeck}
          >
            M?langer (auto)
          </button>
          <button
            className="rounded-md border px-3 py-2 text-sm border-zinc-300 dark:border-zinc-800"
            onClick={drawNext}
          >
            Tirer une carte
          </button>
          <button
            className="rounded-md border px-3 py-2 text-sm border-zinc-300 dark:border-zinc-800"
            onClick={flipLast}
          >
            Retourner la derni?re
          </button>
          <button
            className="rounded-md border px-3 py-2 text-sm border-zinc-300 dark:border-zinc-800"
            onClick={clearDrawn}
          >
            Vider le tirage
          </button>
          <button
            className="col-span-2 rounded-md border px-3 py-2 text-sm border-zinc-300 dark:border-zinc-800"
            onMouseDown={startPump}
            onMouseUp={stopPump}
            onMouseLeave={stopPump}
          >
            M?lange manuel (maintenir et bouger la souris)
          </button>
          <button
            className="col-span-2 rounded-md border px-3 py-2 text-sm border-zinc-300 dark:border-zinc-800"
            onClick={resetDeck}
          >
            R?initialiser le paquet
          </button>
        </div>
      </div>
    </div>
  );
}

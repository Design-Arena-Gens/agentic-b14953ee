import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { question, cards } = body || {};

  const result = {
    model: "stub",
    question: question ?? null,
    summary:
      "Interpr?tation IA bient?t disponible. Ce module analysera le tirage, le contexte et proposera des pistes de r?flexion.",
    suggestions: [
      "Concentrez-vous sur la carte centrale: quelle ?nergie dominante en ?mane?",
      "Observez tensions et compl?mentarit?s: obstacles vs. ressources.",
      "Projetez l??volution: que changer ? court terme pour am?liorer l?issue?",
    ],
    cards,
  };

  return new Response(JSON.stringify(result), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

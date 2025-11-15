import DeckScene from "@/components/DeckScene";
import ControlPanel from "@/components/controls/ControlPanel";

export default function Home() {
  return (
    <div className="min-h-screen w-full px-4 py-6 md:py-10 md:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6 md:mb-8 flex items-center justify-between">
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Tarot de Marseille
          </h1>
          <span className="text-xs text-zinc-500">Tirage interactif ? 3D</span>
        </header>
        <DeckScene />
        <div className="mt-6">
          <ControlPanel />
        </div>
        <footer className="mt-10 text-center text-xs text-zinc-500">
          Module d?interpr?tation IA ? venir
        </footer>
      </div>
    </div>
  );
}

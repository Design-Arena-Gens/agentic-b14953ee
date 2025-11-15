"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars, Environment, Float } from "@react-three/drei";
import { Suspense, useMemo, useRef } from "react";
import { Card3D } from "@/components/3d/Card3D";
import { useTarotStore, getCurrentLayout, requiredCardsForSpread } from "@/store/useTarotStore";
import { cardTitle } from "@/lib/tarot";
import { Group } from "three";

function DeckStack() {
  const { deck, isShuffling, manualEnergy, shuffleMode, variant } = useTarotStore();
  const groupRef = useRef<Group>(null!);

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const speed = shuffleMode === "auto" ? (isShuffling ? 2.5 : 0.2) : manualEnergy * 6;
    g.rotation.y += speed * delta;
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {deck.slice(0, 40).map((c, i) => (
        <Float key={c.id} speed={1} rotationIntensity={0.01} floatIntensity={0.01}>
          <Card3D
            label={cardTitle(c)}
            variant={variant}
            faceUp={false}
            elevation={0.0005 * i}
            rotationY={0}
          />
        </Float>
      ))}
    </group>
  );
}

function DrawnCards() {
  const { drawn, variant, flipLast } = useTarotStore();
  const layout = getCurrentLayout();

  const positions = useMemo(() => {
    const scale = 1.6; // spacing factor
    return layout.map((slot) => [slot.x * scale, 0, slot.y * scale] as [number, number, number]);
  }, [layout]);

  return (
    <group>
      {drawn.map((entry, idx) => {
        const slot = layout[idx] ?? { angle: 0 };
        const pos = positions[idx] ?? [2.5, 0, 0];
        return (
          <group key={entry.card.id} rotation={[0, ((slot.angle ?? 0) * Math.PI) / 180, 0]}>
            <Card3D
              label={cardTitle(entry.card)}
              variant={variant}
              faceUp={entry.faceUp}
              targetPosition={pos}
              onClick={flipLast}
            />
          </group>
        );
      })}
    </group>
  );
}

export default function DeckScene() {
  return (
    <div className="h-[70vh] w-full rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-900/40">
      <Canvas shadows camera={{ position: [4, 3.2, 6], fov: 40 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 8, 5]} intensity={1.2} castShadow />
        <Suspense fallback={null}>
          <Environment preset="city" />
          <Stars radius={50} depth={20} count={1000} factor={4} fade speed={0.6} />
          <DeckStack />
          <DrawnCards />
        </Suspense>
        <OrbitControls enablePan enableRotate enableZoom />
      </Canvas>
    </div>
  );
}

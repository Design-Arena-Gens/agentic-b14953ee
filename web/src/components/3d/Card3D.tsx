"use client";

import { useMemo, useRef } from "react";
import { Texture, NearestFilter, CanvasTexture, Vector3 } from "three";
import { useFrame } from "@react-three/fiber";
import { Mesh, Group } from "three";

export type CardVisualProps = {
  label: string;
  variant: string;
  faceUp: boolean;
  width?: number; // 1 unit default
  height?: number; // 1.618 default
  thickness?: number; // card thickness for edge
  elevation?: number; // z-elevation
  rotationY?: number; // controlled flip rotation in radians
  targetPosition?: [number, number, number];
  onClick?: () => void;
};

function makeCardTexture(label: string, variant: string, face: "front" | "back"): Texture {
  const width = 512;
  const height = Math.round(width * 1.618);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  // palette by variant
  const palettes: Record<string, { bg: string; fg: string; accent: string }> = {
    Conver: { bg: "#fff9f1", fg: "#1e1b18", accent: "#b91c1c" },
    Dodal: { bg: "#f2fbff", fg: "#0f172a", accent: "#0ea5e9" },
    Grimaud: { bg: "#f8fafc", fg: "#111827", accent: "#7c3aed" },
    "Camoin-Jodorowsky": { bg: "#fffbf5", fg: "#0b0b0b", accent: "#059669" },
  };
  const pal = palettes[variant] ?? palettes["Conver"];

  // background
  ctx.fillStyle = face === "front" ? pal.bg : pal.fg;
  ctx.fillRect(0, 0, width, height);

  // border
  ctx.lineWidth = 10;
  ctx.strokeStyle = face === "front" ? pal.fg : pal.bg;
  ctx.strokeRect(8, 8, width - 16, height - 16);

  if (face === "front") {
    // title box
    ctx.fillStyle = pal.fg + "cc";
    ctx.fillRect(24, 24, width - 48, 72);

    ctx.fillStyle = pal.bg;
    ctx.font = "bold 36px system-ui, -apple-system, Segoe UI, Roboto";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, width / 2, 60);

    // symbolic motif
    const cx = width / 2;
    const cy = height / 2 + 40;
    const r = Math.min(width, height) * 0.28;
    const grad = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
    grad.addColorStop(0, pal.accent + "aa");
    grad.addColorStop(1, pal.accent + "11");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // subtle cross lines
    ctx.strokeStyle = pal.fg + "24";
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      const a = (i / 6) * Math.PI * 2;
      ctx.moveTo(cx + Math.cos(a) * r * 0.1, cy + Math.sin(a) * r * 0.1);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.stroke();
    }
  } else {
    // back pattern
    ctx.strokeStyle = pal.bg + "1a";
    for (let y = 24; y < height - 24; y += 24) {
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(width - 24, y);
      ctx.stroke();
    }
    for (let x = 24; x < width - 24; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 24);
      ctx.lineTo(x, height - 24);
      ctx.stroke();
    }
  }

  const tex = new CanvasTexture(canvas);
  tex.magFilter = NearestFilter;
  tex.minFilter = NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

export function Card3D({
  label,
  variant,
  faceUp,
  width = 1,
  height = 1.618,
  thickness = 0.02,
  elevation = 0,
  rotationY = 0,
  targetPosition,
  onClick,
}: CardVisualProps) {
  const groupRef = useRef<Group>(null!);
  const meshRef = useRef<Mesh>(null!);

  const front = useMemo(() => makeCardTexture(label, variant, "front"), [label, variant]);
  const back = useMemo(() => makeCardTexture(label, variant, "back"), [label, variant]);

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    // smooth rotation to target
    const targetRotY = faceUp ? Math.PI : 0; // faceUp means flipped
    const current = g.rotation.y;
    const desired = rotationY || targetRotY;
    const diff = desired - current;
    g.rotation.y += diff * Math.min(1, delta * 6);

    if (targetPosition) {
      const pos = new Vector3(...targetPosition);
      g.position.lerp(pos, Math.min(1, delta * 6));
    }
  });

  return (
    <group ref={groupRef} position={[0, elevation, 0]}>
      <mesh ref={meshRef} onClick={onClick} castShadow receiveShadow>
        <boxGeometry args={[width, height, thickness]} />
        {/* back side */}
        <meshStandardMaterial attach="material-2" map={back} />
        {/* sides */}
        <meshStandardMaterial attach="material-0" color="#e5e7eb" />
        <meshStandardMaterial attach="material-1" color="#e5e7eb" />
        <meshStandardMaterial attach="material-3" color="#e5e7eb" />
        <meshStandardMaterial attach="material-4" color="#e5e7eb" />
        {/* front (rotated) */}
        <meshStandardMaterial attach="material-5" map={front} />
      </mesh>
    </group>
  );
}

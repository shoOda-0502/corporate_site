"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { MeshReflectorMaterial } from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * 実績の 3D ギャラリー。
 * 暗い展示室に額装した写真が弧を描いて並ぶ。
 * ドラッグで回し、正面の一枚をクリックするとカメラが寄る。
 */

export type GalleryProps = {
  images: string[];
  current: number;
  open: boolean;
  onChange: (index: number) => void;
  onToggle: () => void;
  onReady: () => void;
  active: boolean;
};

const RADIUS = 5.2;
const STEP = 0.56; // 隣の額までの角度
const FRAME_W = 2.0;
const FRAME_H = 2.5;

function Frame({
  url,
  index,
  position,
  current,
  open,
  onPick,
}: {
  url: string;
  index: number;
  position: React.MutableRefObject<number>;
  current: number;
  open: boolean;
  onPick: (index: number) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const texture = useLoader(THREE.TextureLoader, url);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
  }, [texture]);

  useEffect(() => {
    document.body.style.cursor = hover ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover]);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const a = (index - position.current) * STEP;
    g.position.set(Math.sin(a) * RADIUS, FRAME_H / 2 + 0.35, Math.cos(a) * RADIUS - RADIUS);
    g.rotation.y = a;
    if (mat.current) {
      // 正面の一枚だけを明るく、ほかは影に沈める
      const front = Math.max(0, 1 - Math.abs(index - position.current));
      const goal = open && index !== current ? 0.015 : 0.28 + front * 0.72 + (hover ? 0.12 : 0);
      const v = mat.current.color.r + (Math.min(1, goal) - mat.current.color.r) * (1 - Math.exp(-dt * 5));
      mat.current.color.setScalar(v);
    }
  });

  return (
    <group ref={group}>
      <mesh position={[0, 0, -0.04]}>
        <boxGeometry args={[FRAME_W + 0.1, FRAME_H + 0.1, 0.06]} />
        <meshStandardMaterial color="#1c1914" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
        }}
        onPointerOut={() => setHover(false)}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 6) return;
          onPick(index);
        }}
      >
        <planeGeometry args={[FRAME_W, FRAME_H]} />
        <meshBasicMaterial ref={mat} map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Rig({ open }: { open: boolean }) {
  const { camera, size } = useThree();
  const look = useRef(new THREE.Vector3(0, 1.6, 0));
  useFrame((_, dt) => {
    const portrait = size.width / size.height < 0.9;
    const cam = camera as THREE.PerspectiveCamera;
    const fov = portrait ? 52 : 34;
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    const k = 1 - Math.exp(-dt * 2.6);
    const z = open ? (portrait ? 5.0 : 5.7) : portrait ? 6.1 : 8.2;
    // 開いたとき：PC は額を右へ、スマートフォンは上へ寄せて説明の場所を空ける
    const x = open && !portrait ? -1.3 : 0;
    const y = open ? (portrait ? 1.05 : 1.6) : 1.75;
    camera.position.x += (x - camera.position.x) * k;
    camera.position.y += (y - camera.position.y) * k;
    camera.position.z += (z - camera.position.z) * k;
    look.current.x += (x - look.current.x) * k;
    look.current.y += ((open ? (portrait ? 1.05 : 1.6) : 1.55) - look.current.y) * k;
    camera.lookAt(look.current);
  });
  return null;
}

export default function GalleryScene({ images, current, open, onChange, onToggle, onReady, active }: GalleryProps) {
  // position は「いま正面にある額の番号」を小数で持つ。ドラッグ中は連続的に動く
  const position = useRef(current);
  const dragging = useRef<{ x: number; id: number; moved: number } | null>(null);
  const goal = useRef(current);
  const [lowPower, setLowPower] = useState(false);

  useEffect(() => {
    setLowPower(window.matchMedia("(max-width: 767px), (pointer: coarse)").matches);
  }, []);
  useEffect(() => {
    goal.current = current;
  }, [current]);

  const pick = (index: number) => {
    if (index === current) onToggle();
    else onChange(index);
  };

  return (
    <div
      className="absolute inset-0 touch-pan-y select-none"
      style={{ cursor: open ? "default" : "grab" }}
      onPointerDown={(e) => {
        if (open) return;
        dragging.current = { x: e.clientX, id: e.pointerId, moved: 0 };
      }}
      onPointerMove={(e) => {
        const d = dragging.current;
        if (!d || d.id !== e.pointerId) return;
        const dx = e.clientX - d.x;
        d.x = e.clientX;
        d.moved += Math.abs(dx);
        goal.current = THREE.MathUtils.clamp(goal.current - dx * 0.0042, -0.3, images.length - 0.7);
      }}
      onPointerUp={() => {
        const d = dragging.current;
        dragging.current = null;
        if (!d || d.moved < 6) return;
        const snapped = THREE.MathUtils.clamp(Math.round(goal.current), 0, images.length - 1);
        goal.current = snapped;
        if (snapped !== current) onChange(snapped);
      }}
      onPointerCancel={() => {
        dragging.current = null;
        goal.current = current;
      }}
      onPointerLeave={() => {
        if (!dragging.current) return;
        dragging.current = null;
        const snapped = THREE.MathUtils.clamp(Math.round(goal.current), 0, images.length - 1);
        goal.current = snapped;
        if (snapped !== current) onChange(snapped);
      }}
    >
      <Canvas
        dpr={[1, lowPower ? 1.5 : 1.75]}
        frameloop={active ? "always" : "never"}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        camera={{ fov: 34, near: 0.1, far: 60, position: [0, 1.75, 8.2] }}
        onCreated={({ gl, scene }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          scene.background = new THREE.Color("#0b0a08");
          scene.fog = new THREE.Fog("#0b0a08", 8, 20);
          onReady();
        }}
        onPointerMissed={() => {
          if (open) onToggle();
        }}
      >
        <Mover position={position} goal={goal} />
        <Rig open={open} />

        <ambientLight color="#8a7358" intensity={0.5} />
        <spotLight position={[0, 6.5, 4]} angle={0.5} penumbra={1} intensity={90} color="#ffcf96" distance={16} />

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]}>
          <planeGeometry args={[60, 40]} />
          {lowPower ? (
            <meshStandardMaterial color="#14120f" roughness={0.4} metalness={0.5} />
          ) : (
            <MeshReflectorMaterial
              color="#15120e"
              roughness={0.55}
              metalness={0.4}
              mirror={0.6}
              mixStrength={2.6}
              mixBlur={5}
              blur={[260, 80]}
              resolution={512}
              depthScale={0.5}
              minDepthThreshold={0.3}
              maxDepthThreshold={1.3}
            />
          )}
        </mesh>

        <Suspense fallback={null}>
          {images.map((url, i) => (
            <Frame key={url} url={url} index={i} position={position} current={current} open={open} onPick={pick} />
          ))}
        </Suspense>
      </Canvas>
    </div>
  );
}

/** 額の列を、目標の位置へなめらかに送る */
function Mover({
  position,
  goal,
}: {
  position: React.MutableRefObject<number>;
  goal: React.MutableRefObject<number>;
}) {
  useFrame((_, dt) => {
    position.current += (goal.current - position.current) * (1 - Math.exp(-dt * 5));
  });
  return null;
}

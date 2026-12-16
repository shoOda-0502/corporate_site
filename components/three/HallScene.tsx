"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { MeshReflectorMaterial } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { cardTexture, glowTexture, travertineTexture } from "./materials";

/**
 * 最初の画面の 3D 空間。
 * 石とコンクリートの回廊を、書類が一本の光の線に沿って流れていく。
 * ドラッグで見回せて、3枚の「光る紙」をクリックするとカメラが寄る。
 */

export type HallProps = {
  services: { name: string }[];
  focus: number | null;
  onFocus: (index: number | null) => void;
  onReady: () => void;
  onInteract: () => void;
  active: boolean; // 画面内にあるときだけ描画する
  travel: React.MutableRefObject<number>; // スクロールで奥へ進んだ量（0〜1）
};

const LINE_Y = 1.5;
const WALL_X = 4.6;
const FLOW_X = 3.85;
const Z_NEAR = 7;
const Z_FAR = -40;

// 3枚の紙の置き場所（手前から奥へ）
const CARD_POS: [number, number, number][] = [
  [3.05, 1.62, 3.7],
  [3.05, 1.62, 0.9],
  [3.05, 1.62, -1.9],
];
const CARD_ROT_Y = -Math.PI / 3;
const CARD_NORMAL = new THREE.Vector3(Math.sin(CARD_ROT_Y), 0, Math.cos(CARD_ROT_Y));
const CARD_RIGHT = new THREE.Vector3(0.5, 0, 0.866); // 紙の正面に立ったときの「画面の右」

function Rig({
  focus,
  drag,
  travel,
}: {
  focus: number | null;
  drag: React.MutableRefObject<{ yaw: number; pitch: number }>;
  travel: React.MutableRefObject<number>;
}) {
  const { camera, size, pointer } = useThree();
  const target = useRef(new THREE.Vector3(2.2, 1.5, -3));
  const smooth = useRef({ yaw: 0, pitch: 0 });
  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpTarget = useMemo(() => new THREE.Vector3(), []);
  const offset = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useFrame((_, dt) => {
    const portrait = size.width / size.height < 0.9;
    const cam = camera as THREE.PerspectiveCamera;
    const fov = portrait ? 58 : 38;
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }

    if (focus !== null) {
      const [x, y, z] = CARD_POS[focus];
      const dist = portrait ? 3.2 : 3.5;
      tmpPos.set(x, y, z).addScaledVector(CARD_NORMAL, dist);
      tmpTarget.set(x, y, z);
      if (portrait) {
        tmpTarget.y -= 0.55; // 紙を画面の上半分に置き、下に説明を出す
      } else {
        tmpTarget.addScaledVector(CARD_RIGHT, -1.05); // 紙を画面の右に寄せる
      }
    } else {
      const base = portrait ? [-0.4, 2.0, 10.2] : [-1.3, 1.62, 9.2];
      const look = portrait ? [3.3, -0.9, -1.0] : [2.1, 1.5, -3];
      // マウスの位置にもわずかに反応させる
      const yawGoal = drag.current.yaw + pointer.x * -0.035;
      const pitchGoal = drag.current.pitch + pointer.y * 0.02;
      smooth.current.yaw += (yawGoal - smooth.current.yaw) * Math.min(1, dt * 4);
      smooth.current.pitch += (pitchGoal - smooth.current.pitch) * Math.min(1, dt * 4);

      // スクロールした分だけ、回廊の奥へ歩いていく
      const walk = travel.current * (portrait ? 5.2 : 6.4);
      tmpTarget.set(look[0], look[1], look[2] - walk);
      offset.set(base[0] - look[0], base[1] - look[1], base[2] - look[2]);
      offset.applyAxisAngle(up, smooth.current.yaw);
      tmpPos.copy(tmpTarget).add(offset);
      tmpPos.y += smooth.current.pitch * 6;
    }

    const k = 1 - Math.exp(-dt * 2.4);
    camera.position.lerp(tmpPos, k);
    target.current.lerp(tmpTarget, k);
    camera.lookAt(target.current);
  });

  return null;
}

function FlowingSheets({ count }: { count: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const span = Z_NEAR - Z_FAR;

  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      const z = Z_FAR + ((((i / count) * span + t * 0.42) % span) + span) % span;
      dummy.position.set(FLOW_X, LINE_Y + Math.sin(t * 0.7 + i * 1.7) * 0.035, z);
      dummy.rotation.set(
        Math.sin(t * 0.5 + i) * 0.03,
        -Math.PI / 2 + 0.22 + Math.sin(t * 0.4 + i * 2.1) * 0.05,
        Math.sin(t * 0.6 + i * 0.6) * 0.012,
      );
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <planeGeometry args={[0.62, 0.88]} />
      <meshStandardMaterial
        color="#f1ebe0"
        emissive="#f1e4cc"
        emissiveIntensity={0.42}
        roughness={0.9}
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  );
}

function ServiceCard({
  index,
  name,
  focused,
  dimmed,
  onSelect,
}: {
  index: number;
  name: string;
  focused: boolean;
  dimmed: boolean;
  onSelect: () => void;
}) {
  const group = useRef<THREE.Group>(null);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const halo = useRef<THREE.MeshBasicMaterial>(null);
  const [hover, setHover] = useState(false);
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  // 書体の読み込みを待ってから、紙に文字を刷る
  useEffect(() => {
    let live = true;
    let made: THREE.CanvasTexture | null = null;
    const draw = () => {
      if (!live) return;
      made?.dispose();
      made = cardTexture(name, "サービス", "選んで詳しく見る");
      setTexture(made);
    };
    draw();
    Promise.all([
      document.fonts.load('500 84px "Shippori Mincho"', name),
      document.fonts.load('400 26px "Zen Kaku Gothic New"', "サービス選んで詳しく見る"),
    ]).then(draw, () => {});
    return () => {
      live = false;
      made?.dispose();
    };
  }, [name]);

  useEffect(() => {
    document.body.style.cursor = hover ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover]);

  useFrame(({ clock }, dt) => {
    const g = group.current;
    if (!g) return;
    const t = clock.elapsedTime;
    const [x, y, z] = CARD_POS[index];
    const lift = hover || focused ? 0.22 : 0;
    const k = 1 - Math.exp(-dt * 5);
    g.position.x += (x + CARD_NORMAL.x * lift - g.position.x) * k;
    g.position.z += (z + CARD_NORMAL.z * lift - g.position.z) * k;
    g.position.y = y + Math.sin(t * 0.8 + index * 2) * 0.03;
    g.rotation.z = Math.sin(t * 0.5 + index) * 0.012;
    if (mat.current) {
      const goal = hover || focused ? 0.95 : 0.7;
      mat.current.emissiveIntensity += (goal - mat.current.emissiveIntensity) * k;
      // ほかの紙を選んでいる間は、姿を消して主役をゆずる
      mat.current.opacity += ((dimmed ? 0 : 1) - mat.current.opacity) * k;
      g.visible = mat.current.opacity > 0.02;
    }
    if (halo.current) {
      const pulse = 0.12 + Math.sin(t * 1.6 + index * 1.3) * 0.07;
      const goal = dimmed ? 0 : hover || focused ? 0.55 : pulse;
      halo.current.opacity += (goal - halo.current.opacity) * k;
    }
  });

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHover(true);
  };

  return (
    <group ref={group} position={CARD_POS[index]} rotation={[0, CARD_ROT_Y, 0]}>
      {/* 光る縁 */}
      <mesh position={[0, 0, -0.012]}>
        <planeGeometry args={[1.2, 1.62]} />
        <meshBasicMaterial
          ref={halo}
          color="#ffc47a"
          transparent
          opacity={0.12}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh
        onPointerOver={over}
        onPointerOut={() => setHover(false)}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 6 || dimmed) return; // ドラッグの終わりは選択にしない
          onSelect();
        }}
      >
        <planeGeometry args={[1.12, 1.53]} />
        <meshStandardMaterial
          ref={mat}
          map={texture ?? undefined}
          emissiveMap={texture ?? undefined}
          color="#f3ede1"
          emissive="#ffffff"
          emissiveIntensity={0.7}
          roughness={0.85}
          transparent
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function Hall({ lowPower }: { lowPower: boolean }) {
  const stone = useMemo(() => travertineTexture(), []);
  const stoneCeiling = useMemo(() => {
    const t = stone.clone();
    t.repeat.set(10, 2);
    t.needsUpdate = true;
    return t;
  }, [stone]);
  const glow = useMemo(() => glowTexture(), []);
  const length = Z_NEAR - Z_FAR + 12;
  const midZ = (Z_NEAR + Z_FAR) / 2;
  const pillars = [2.6, -6.2, -15, -23.8, -32.6];

  useEffect(
    () => () => {
      stone.dispose();
      stoneCeiling.dispose();
      glow.dispose();
    },
    [stone, stoneCeiling, glow],
  );

  return (
    <>
      {/* 床 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, midZ]}>
        <planeGeometry args={[70, length + 30]} />
        {lowPower ? (
          <meshStandardMaterial color="#14120f" roughness={0.4} metalness={0.5} />
        ) : (
          <MeshReflectorMaterial
            color="#16130f"
            roughness={0.62}
            metalness={0.35}
            mirror={0.55}
            mixStrength={2.2}
            mixBlur={6}
            blur={[320, 90]}
            resolution={512}
            depthScale={0.6}
            minDepthThreshold={0.3}
            maxDepthThreshold={1.3}
          />
        )}
      </mesh>

      {/* コンクリートの壁 */}
      <mesh position={[WALL_X + 0.4, 3, midZ]}>
        <boxGeometry args={[0.8, 6, length]} />
        <meshStandardMaterial color="#39342d" roughness={0.95} />
      </mesh>

      {/* トラバーチンの柱 */}
      {pillars.map((z) => (
        <mesh key={z} position={[WALL_X - 0.12, 3, z]}>
          <boxGeometry args={[0.5, 6, 2.4]} />
          <meshStandardMaterial map={stone} roughness={0.92} />
        </mesh>
      ))}

      {/* 天井の石の梁 */}
      <mesh position={[2.9, 5.6, midZ]}>
        <boxGeometry args={[4.4, 0.5, length]} />
        <meshStandardMaterial map={stoneCeiling} roughness={0.92} />
      </mesh>

      {/* 光の線 */}
      <mesh position={[WALL_X - 0.4, LINE_Y, midZ]}>
        <boxGeometry args={[0.025, 0.025, length]} />
        <meshBasicMaterial color="#ffe0ae" toneMapped={false} />
      </mesh>
      <mesh position={[WALL_X - 0.42, LINE_Y, midZ]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[length, 1.5]} />
        <meshBasicMaterial
          map={glow}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* 線が放つ光と、梁からの落ち光 */}
      {[5, -1.5, -8, -15, -23].map((z) => (
        <pointLight key={`l${z}`} position={[3.3, LINE_Y, z]} color="#ffc080" intensity={8} distance={11} decay={1.7} />
      ))}
      {pillars.slice(0, 4).map((z) => (
        <pointLight key={`c${z}`} position={[3.5, 4.7, z]} color="#ffc98a" intensity={16} distance={9} decay={1.8} />
      ))}
      <ambientLight color="#8a7358" intensity={0.22} />
    </>
  );
}

export default function HallScene({ services, focus, onFocus, onReady, onInteract, active, travel }: HallProps) {
  const drag = useRef({ yaw: 0, pitch: 0 });
  const pointerState = useRef<{ x: number; y: number; id: number } | null>(null);
  const [lowPower, setLowPower] = useState(false);

  useEffect(() => {
    setLowPower(window.matchMedia("(max-width: 767px), (pointer: coarse)").matches);
  }, []);

  return (
    <div
      className="absolute inset-0 touch-pan-y select-none"
      style={{ cursor: focus === null ? "grab" : "default" }}
      onPointerDown={(e) => {
        pointerState.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
      }}
      onPointerMove={(e) => {
        const s = pointerState.current;
        if (!s || s.id !== e.pointerId || focus !== null) return;
        const dx = e.clientX - s.x;
        const dy = e.clientY - s.y;
        if (Math.abs(dx) + Math.abs(dy) > 3) onInteract();
        s.x = e.clientX;
        s.y = e.clientY;
        drag.current.yaw = THREE.MathUtils.clamp(drag.current.yaw - dx * 0.0022, -0.5, 0.38);
        drag.current.pitch = THREE.MathUtils.clamp(drag.current.pitch + dy * 0.0012, -0.08, 0.16);
      }}
      onPointerUp={() => (pointerState.current = null)}
      onPointerCancel={() => (pointerState.current = null)}
      onPointerLeave={() => (pointerState.current = null)}
    >
      <Canvas
        dpr={[1, lowPower ? 1.5 : 1.75]}
        frameloop={active ? "always" : "never"}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        camera={{ fov: 38, near: 0.1, far: 90, position: [-1.3, 1.62, 9.2] }}
        onCreated={({ gl, scene }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          scene.background = new THREE.Color("#0b0a08");
          scene.fog = new THREE.Fog("#0b0a08", 7, 40);
          onReady();
        }}
        onPointerMissed={() => {
          if (focus !== null) onFocus(null);
        }}
      >
        <Rig focus={focus} drag={drag} travel={travel} />
        <Hall lowPower={lowPower} />
        <FlowingSheets count={lowPower ? 22 : 30} />
        {services.map((service, i) => (
          <ServiceCard
            key={service.name}
            index={i}
            name={service.name}
            focused={focus === i}
            dimmed={focus !== null && focus !== i}
            onSelect={() => {
              onInteract();
              onFocus(focus === i ? null : i);
            }}
          />
        ))}
      </Canvas>
    </div>
  );
}

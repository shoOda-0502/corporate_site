import * as THREE from "three";

/** 乱数の種を固定して、毎回同じ石目になるようにする */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** トラバーチン（横に流れる縞と小さな孔のある石）の模様を描く */
export function travertineTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const rand = seeded(7);

  ctx.fillStyle = "#b9a17e";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 260; i++) {
    const y = rand() * size;
    const light = rand() > 0.5;
    ctx.strokeStyle = light
      ? `rgba(232, 204, 160, ${0.05 + rand() * 0.12})`
      : `rgba(96, 70, 40, ${0.04 + rand() * 0.12})`;
    ctx.lineWidth = 0.5 + rand() * 2.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(size * 0.3, y + (rand() - 0.5) * 8, size * 0.7, y + (rand() - 0.5) * 8, size, y);
    ctx.stroke();
  }
  for (let i = 0; i < 500; i++) {
    ctx.fillStyle = `rgba(70, 50, 28, ${0.08 + rand() * 0.22})`;
    ctx.beginPath();
    ctx.ellipse(rand() * size, rand() * size, 0.6 + rand() * 2.6, 0.4 + rand() * 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

/** 光の線のまわりのにじみ（上下に消えていく帯） */
export function glowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "rgba(255, 190, 110, 0)");
  g.addColorStop(0.42, "rgba(255, 190, 110, 0.16)");
  g.addColorStop(0.5, "rgba(255, 214, 150, 0.9)");
  g.addColorStop(0.58, "rgba(255, 190, 110, 0.16)");
  g.addColorStop(1, "rgba(255, 190, 110, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** サービス名を刷った一枚の紙 */
export function cardTexture(name: string, label: string, hint: string): THREE.CanvasTexture {
  const w = 600;
  const h = 820;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#f3ede1";
  ctx.fillRect(0, 0, w, h);

  // 紙の繊維
  const rand = seeded(name.length * 31 + 3);
  for (let i = 0; i < 1400; i++) {
    ctx.fillStyle = `rgba(120, 100, 70, ${rand() * 0.05})`;
    ctx.fillRect(rand() * w, rand() * h, 1 + rand() * 2, 1);
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(11, 10, 8, 0.55)";
  ctx.font = '400 26px "Zen Kaku Gothic New", sans-serif';
  ctx.fillText(label, w / 2, 120);

  ctx.fillStyle = "#0b0a08";
  ctx.font = '500 84px "Shippori Mincho", serif';
  ctx.fillText(name, w / 2, h / 2 + 20);

  ctx.fillStyle = "#c98f45";
  ctx.fillRect(w / 2 - 36, h / 2 + 70, 72, 2);

  ctx.fillStyle = "rgba(11, 10, 8, 0.5)";
  ctx.font = '400 24px "Zen Kaku Gothic New", sans-serif';
  ctx.fillText(hint, w / 2, h - 90);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// Higgsfield で生成した素材を public/media に保存します。
//   npm run media            … すべて取り直す（原寸の画像と映像）
//   npm run dev の前に自動実行 … flow.mp4 がないときだけ取りに行く
//
// 素材を差し替えるときは、下の URL を新しい生成結果の URL に書き換えて
// `npm run media` を実行してください。

import { mkdir, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE =
  "https://d8j0ntlcm91z4.cloudfront.net/user_3NYeumJtnqgsmWPeG8lbHG9j2jQ/";

const MEDIA = {
  "flow.mp4": "hf_20261216_161632_9fd4ea39-99d6-49a9-82ee-a6663eef636f.mp4",
  "hero.webp": "hf_20261216_161512_b1a77e89-46a5-49a6-bc66-c40c173466ea.png",
  "concept.webp": "hf_20261216_161510_3e064274-051e-4970-9882-9887bd6df46e.png",
  "problem.webp": "hf_20261216_161516_5d347372-5606-45a9-9fdb-eb2d7f4ac65c.png",
  "solution.webp": "hf_20261216_161509_fbda161a-7597-4233-bab6-05b081ea0302.png",
  "experience.webp": "hf_20261216_161509_09b63850-4c45-4c58-af02-fc37962d3233.png",
  "work-logistics.webp": "hf_20261216_161507_6cb53d89-8584-45e7-9ead-a64f84016d9c.png",
  "work-survey.webp": "hf_20261216_161508_1858e6b1-2772-472f-91ca-fe7aaefb9165.png",
  "work-automation.webp": "hf_20261216_161511_bec96bb7-2ad8-4770-b182-055b0bebba16.png",
  "work-crm.webp": "hf_20261216_161511_8ad0045a-7f82-4984-bcf6-a733a2a79b43.png",
  "contact.webp": "hf_20261216_161511_eaa95157-d09b-464e-98ed-0c78816c11ed.png",
};

const dir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "public",
  "media",
);
const ifMissing = process.argv.includes("--if-missing");

const exists = (p) =>
  access(p).then(
    () => true,
    () => false,
  );

await mkdir(dir, { recursive: true });

// --if-missing のときは、映像がすでにあれば何もしない
if (ifMissing && (await exists(path.join(dir, "flow.mp4")))) process.exit(0);

// 画像は軽い WebP に変換して保存する（幅は最大 1600px）
const sharp = await import("sharp").then((m) => m.default, () => null);

let failed = 0;
for (const [name, file] of Object.entries(MEDIA)) {
  try {
    const isImage = name.endsWith(".webp");
    if (isImage && !sharp) throw new Error("sharp がないため変換できません");
    const res = await fetch(BASE + file);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    let data = Buffer.from(await res.arrayBuffer());
    if (isImage) {
      data = await sharp(data).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    }
    await writeFile(path.join(dir, name), data);
    console.log(`saved  public/media/${name}`);
  } catch (e) {
    failed++;
    console.warn(`skip   public/media/${name} (${e.message})`);
  }
}

if (failed) {
  console.warn(
    `\n${failed} 件を取得できませんでした。同梱の画像のまま表示されます。` +
      "Higgsfield から手動でダウンロードし、同じファイル名で public/media に置いても構いません。",
  );
}

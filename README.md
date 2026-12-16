# soarenrich.com

soar & rich合同会社のサイトです。Next.js で動いています。

| URL | 中身 | ファイル |
| --- | --- | --- |
| `/` | コーポレートサイト（従来の HTML のまま） | `public/index.html` |
| `/lp` | 新しい LP（3D 表示） | `app/lp/page.tsx` と `components/` |
| `/lp.html` | 以前の LP | `public/lp.html` |

## 動かす

```bash
npm install
npm run dev      # http://localhost:3000/lp
```

`npm run dev` と `npm run build` の前に、Higgsfield の素材（原寸の画像と映像）を `public/media/` へ自動で取りに行きます。
取り直すときは `npm run media`。素材を差し替えるときは `scripts/fetch-media.mjs` の URL を書き換えます。

## LP を直す場所

| 直したいもの | ファイル |
| --- | --- |
| 文言・料金・FAQ・実績 | `lib/content.ts` |
| 画像・映像 | `public/media/`（画像は WebP。`npm run media` で取り直し） |
| 色・書体 | `app/globals.css` の `@theme` |
| 最初の画面の 3D 空間 | `components/three/HallScene.tsx` |
| 実績の 3D 展示室 | `components/three/GalleryScene.tsx` |
| フォームの送信先 | 環境変数 `NEXT_PUBLIC_FORM_ENDPOINT`（未設定なら n8n の `lp-diagnosis`） |

3D が使えないブラウザと「視差効果を減らす」設定では、自動で写真の表示に切り替わります。

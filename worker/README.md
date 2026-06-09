# Nicoversary API Proxy

ニコニコ動画スナップショット検索 API は CORS ヘッダーを返さないため、GitHub Pages 上のブラウザから直接 `fetch` できません。この Worker が API へのプロキシになります。

## デプロイ手順（Cloudflare Workers）

1. [Cloudflare](https://dash.cloudflare.com/) で API トークンを作成します（Workers 編集権限）。
2. ターミナルで以下を実行します。

```bash
cd worker
export CLOUDFLARE_API_TOKEN=your_token_here
npx wrangler deploy
```

3. 表示された `https://nicoversary-api-proxy.<account>.workers.dev` を `index.html` の meta タグに設定します。

```html
<meta name="nicoversary-api-proxy" content="https://nicoversary-api-proxy.<account>.workers.dev" />
```

## ローカル開発

```bash
cd worker
npx wrangler dev --port 8787
```

別ターミナルで静的ファイルを配信します。

```bash
python3 -m http.server 8765
```

`http://127.0.0.1:8765/` を開くと、ローカル Worker (`http://127.0.0.1:8787`) が自動的に使われます。

## Vercel を使う場合

リポジトリ直下の `api/proxy.js` を Vercel にデプロイすると、同一オリジンの `/api/proxy` が使えます。meta タグの設定は不要です。

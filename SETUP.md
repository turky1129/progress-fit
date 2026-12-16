# セットアップ手順

現在の状態（2026-12-16）:

- GitHubリポジトリ `turky1129/progress-fit`（Public）作成済み、初回push済み。
- GitHub Pages有効化済み（Source: Deploy from a branch / `main` / `(root)`、READMEが表示される状態）。
- アプリ土台（React + Vite + TypeScript、ダミーデータ3画面）を実装済み。
  公開するには、下の「PagesのSource切替」とpushが必要。

## 1. git と node のインストール（PowerShell、導入済みなら不要）

```powershell
winget install --id Git.Git --source winget
winget install --id OpenJS.NodeJS.LTS --source winget
```

インストール後、PowerShellを開き直して確認する。

```powershell
git --version
node --version
```

## 2. 依存関係のインストールとローカル確認

```powershell
cd C:\Users\exbir\dev\progress-fit
npm ci
npm run typecheck
npm run build
npm run dev
```

`npm run dev` のURLは Vite の base 設定により
`http://localhost:5173/progress-fit/` になる。

## 3. push（PowerShell）

```powershell
cd C:\Users\exbir\dev\progress-fit
git add .
git commit -m "Add app foundation"
git push
```

## 4. GitHub PagesのSource切替（pushの前後どちらでも可）

アプリ本体はビルド成果物（`dist/`）を公開するため、Pagesの公開方式を
ブランチ直置きからGitHub Actions経由に切り替える。

1. リポジトリの Settings → Pages を開く。
2. Source を「Deploy from a branch」から「GitHub Actions」に変更する。
3. pushすると `.github/workflows/deploy.yml` が
   `npm ci` → `npm run build` → Pagesへデプロイを実行する。
4. 数分後、`https://turky1129.github.io/progress-fit/` でアプリが開ける。

切替前にpushした場合、初回のActions実行はデプロイ先が無くて失敗することがある。
その場合はSource切替後に Actions タブから workflow を再実行する。

## 注意

- 公開リポジトリのため、実データと書き出しファイル（JSON/CSV）はコミットしない。`.gitignore` で除外済み。
- 開発はダミーデータで行い、本番データの正本は当面Muse側のスペース。
- Nodeは開発道具としてのみ使う。本番にNodeサーバーは置かない。

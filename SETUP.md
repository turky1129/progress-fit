# セットアップ手順

## 1. git と node のインストール（PowerShell）

```powershell
winget install --id Git.Git --source winget
winget install --id OpenJS.NodeJS.LTS --source winget
```

インストール後、PowerShellを開き直して確認する。

```powershell
git --version
node --version
```

## 2. GitHubリポジトリの作成

GitHubで `progress-fit` という公開リポジトリを作る（README等の初期ファイルは追加しない）。

## 3. このフォルダをpush（PowerShell）

```powershell
cd C:\Users\exbir\dev\progress-fit
git init -b main
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/<GitHubユーザー名>/progress-fit.git
git push -u origin main
```

## 4. GitHub Pagesの有効化

リポジトリの Settings → Pages → Source を「Deploy from a branch」、Branch を `main` / `(root)` にする。
数分後、`https://<GitHubユーザー名>.github.io/progress-fit/` で開けるようになる。

## 注意

- 公開リポジトリのため、実データと書き出しファイル（JSON/CSV）はコミットしない。`.gitignore` で除外済み。
- 開発はダミーデータで行い、本番データの正本は当面Muse側のスペース。

# PROGRESS FIT

筋トレ記録・種目メモのアプリ。開発はPC、確認はスマホのプレビュー、本番は当面Muse側のスペース。

プレビュー: https://turky1129.github.io/progress-fit/ （ダミーデータのみ）

## 方針（2026-12-16決定）

- 本番データの正本はMuse側。ここではダミーデータ、または書き出したスナップショットで開発する。
- 実データを公開プレビューに置かない。実データの書き出しファイルは `.gitignore` で除外済み。
- 本番切り替えは、全データの書き出し／取り込み（実装済み）と、保存先・認証を決めてから。
- メインテーマは深緑×金。ライトとシアン×黒も選べる。
- デザイン原則は `DESIGN.md` を参照（タップ44px以上、コントラスト、アクセントを絞る、面の階層3段まで、emojiアイコン禁止、数値tabular-nums、AI臭監査）。雛形は `DESIGN.template.md`。
- 移行の手順と未決定事項は `MIGRATION_PLAN.md` を参照。

## 構成

- React + Vite + TypeScript。Nodeは開発道具としてのみ使い、本番は静的ファイルだけをGitHub Pagesに置く。
- ドメインモデルと計算ロジック（ボリューム、推定1RM、PR判定、部位ヒートマップ集計）は `src/domain/` に分離。日誌上部は過去7日の部位ヒートマップ（やった部位が回数に応じて赤くなる）。
- ダミーデータは `src/data/dummy.ts`。画面は日誌（種目カルテ統合）／記録の2画面。将来は体組成記録との合体を想定する。
- pushするとGitHub Actions（`.github/workflows/deploy.yml`）がビルドしてPagesへデプロイする（PagesのSourceはGitHub Actionsに切替済み）。

## 開発コマンド

```powershell
npm ci
npm run dev
npm run typecheck
npm run build
```

## 次のステップ

1. 書き出したスナップショットを取り込んで、実データ規模での表示・PR判定・パーソナル分離・ベンチプレス20kg×20ウォームアップ除外が一致するか検証する。
2. 保存先と認証、リリース範囲を決める。
3. UIの磨き込み（実データの密度を見ながら）。

---
version: alpha
name: "progress-fit-design"
description: >
  深緑×金の筋トレ記録アプリ。ジムで片手で素早く記録でき、
  数字（重量・ボリューム・推定1RM）が主役として大きく読めることを優先する。

colors:
  primary: "#c9a227"
  on-primary: "#1a1405"
  ink: "#f2ead8"
  ink-muted: "#b9c4b4"
  canvas: "#0c1712"
  surface-1: "#14231b"
  surface-2: "#1c2f24"
  hairline: "#2c4234"
  light:
    canvas: "#f6f1e7"
    surface-1: "#fffdf8"
    surface-2: "#eee6d6"
    ink: "#22302a"
    ink-muted: "#54645a"
    primary: "#1e5c46"
    on-primary: "#ffffff"
    hairline: "#ddd2bd"
  cyan:
    canvas: "#05090c"
    surface-1: "#0b141a"
    surface-2: "#12222c"
    ink: "#e6f6fb"
    ink-muted: "#9db8c2"
    primary: "#22d3ee"
    on-primary: "#04222b"
    hairline: "#1d3542"

typography:
  fontFamily: >
    -apple-system, "Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif
  display: { fontSize: 56px, fontWeight: 700, lineHeight: 1.05 }
  headline: { fontSize: 24px, fontWeight: 700, lineHeight: 1.3 }
  title: { fontSize: 16px, fontWeight: 600, lineHeight: 1.45 }
  body: { fontSize: 14px, fontWeight: 400, lineHeight: 1.6 }
  caption: { fontSize: 12px, fontWeight: 400, lineHeight: 1.5 }

spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  xxl: 32px

rounded:
  sm: 8px
  md: 12px
  lg: 16px
  full: 999px

components:
  button-primary: { bg: "{colors.primary}", fg: "{colors.on-primary}", radius: "{rounded.md}", minHeight: 48px }
  button-ghost: { bg: "transparent", fg: "{colors.ink}", border: "{colors.hairline}", radius: "{rounded.md}", minHeight: 48px }
  card: { bg: "{colors.surface-1}", border: "{colors.hairline}", radius: "{rounded.md}", padding: "{spacing.lg}" }
  chip: { bg: "{colors.surface-2}", fg: "{colors.ink-muted}", radius: "{rounded.full}", minHeight: 44px }
---

## Overview（世界観）

- 筋トレ記録・種目メモのアプリ。ジムでの記録と、後からの振り返り（日誌・カルテ）で開く。
- 感じてほしいこと: 「数字が伸びている」が一目で分かること。文字の説明より大きな数字とグラフ。
- 避けること: 文字ばっかりの画面、義務感を煽る表示、RPG要素。
- テーマは3種。メインは深緑×金、ライト（アイボリー基調）とシアン×黒も選べる。
  テーマ選択だけ localStorage に保存する。
- ビジュアルの方向は2026-12-19に「深緑×金・深化」を選択（シアン×黒の発光系、
  アイボリー×真鍮と比較して決定）。背景に奥行きのある深緑、金の光沢、
  数字はセリフ体で大きく、が質感の核。

## Colors（色の使い方）

- アクセントは1色（テーマごとに金／深緑／シアン）。押せるもの・選ばれているもの・
  グラフのバーだけに使う。
- 面は canvas → surface-1 → surface-2 の3段まで。カードの中にカードを作らない。
- 紫青グラデーションは禁止。金のグラデーションはタイトルと主要CTA
  （記録を開始・セットを記録・選択中チップ）だけに使い、光沢と影は控えめに。
  それ以外の面・文字にグラデーションや発光を使わない。

## Typography（文字）

- 数値（kg・回数・ボリューム）は tabular-nums で桁を揃え、単位を添える。
- 主役の数字（種目の最大重量、最高記録）は大きく、それ以外は密度を落とす。日誌の上部は総ボリュームのグラフではなく、過去7日の部位ヒートマップ（やった部位が回数に応じて赤くなる前面・背面図）を置く（2026-12-18決定）。

## Layout（レイアウト）

- スマホファースト（iPhone幅）。広い画面では最大幅720pxで中央寄せ。
- 下部タブは「ホーム／日誌／体組成」の3つ。ホームはトップ画面として部位ヒートマップ（図は小さく回数は右に縦リスト）／週間カレンダー／真ん中に「記録を開始」1つ／前回セッション（3種目まで）を一画面に収め、スクロールさせない。記録は別画面で、通常／パーソナル区分は記録画面で切り替える。カルテは日誌に統合（2026-12-18壁打ちで確定）。親指圏内に固定し、タップ領域44px以上。将来の体組成記録との合体時はタブ追加で受ける。記録画面の種目メモは種目選択の直後（上部）に置く。

## Components（部品）

- 記録は遷移ゼロ・入力最小。前回コピー（同条件でもう1セット）を1タップで。
- 空状態は「次に何をすればいいか」を1行で示す（例: この区分の記録はまだないよ）。
- アイコンは線画SVG。emojiをUIアイコンにしない。

## Motion（動き）

- 原則は apple-design スキルに従う。押下時の即時反応のみで、装飾アニメーションは入れない。
- `prefers-reduced-motion` では動きを止める。

## Data & Portability（データと移管）

- ドメインモデルと計算ロジックは `src/domain/` に分離し、UIから独立させる。
- 記録データの正本は当面Muse側スペース。このリポジトリはダミーデータのみ。
- 全データJSON書き出しを用意する。保存先・認証は未決定（MIGRATION_PLAN.md参照）。
- 推測でデータを補完しない。未記録は未記録として表示する。

## Audit Checklist（AI臭チェック）

- [x] 紫青グラデーション／発光シャドウ／グラデーション文字がない
- [x] カードの中にカードがない。面は3段以内
- [x] emojiがアイコンになっていない
- [x] アクセント色が「押せる・選ばれてる・グラフ」以外に使われていない
- [x] 数値の桁が揃っている。単位がある
- [x] 空状態がある（記録なし・メモなし・区分に記録なし）
- [x] タップ領域44px以上
- [ ] iPhone実機（ダークモード）での目視確認
- [x] データのエクスポート（JSON書き出し）が動く

## Known Gaps（未確定・保留）

- 保存先と認証の方式、リリース範囲（MIGRATION_PLAN.mdの未決定事項）
- 実データ取り込み（書き出し形式との照合）は未実施
- iPhone実機での表示・操作感の確認は未実施

---
# ============================================================
# DESIGN.md 雛形（僕ら用）v0.1 — 2026-12-16
# 出典の型: VoltAgent/awesome-design-md（Google Stitch DESIGN.md 形式）
# 使い方:
#   1. アプリごとにこのファイルをコピーして DESIGN.md とし、[要決定] を埋める
#   2. 色・余白・角丸はここが正本。実装側は CSS 変数に写して使う
#   3. 他社ブランドの DESIGN.md は「型の参考」まで。値の丸写しはしない
#   4. 検証: npx @google/design.md lint DESIGN.md
# ============================================================
version: alpha
name: "[要決定: アプリ名]-design"
description: >
  [要決定: 1〜2文で世界観。例「深緑×真鍮のギルド風。派手さより、
  毎日開いても疲れない密度と、達成した瞬間の気持ちよさを優先する」]

# ---- 色: アクセントは1色だけ。増やすなら理由を書く ----
colors:
  primary: "[要決定: #rrggbb]"        # 主アクセント。CTA・選択状態・フォーカスだけに使う
  on-primary: "#ffffff"
  primary-hover: "[要決定]"
  ink: "[要決定]"                      # 本文
  ink-muted: "[要決定]"                # 補助テキスト
  ink-subtle: "[要決定]"               # 最も弱い注記（コントラスト比 4.5:1 以上を守る）
  canvas: "[要決定]"                   # 背景
  surface-1: "[要決定]"                # カード面
  surface-2: "[要決定]"                # カード上の要素（これ以上深くしない）
  hairline: "[要決定]"                 # 罫線・境界
  success: "[要決定]"
  warning: "[要決定]"
  danger: "[要決定]"
  # ダーク／ライト両対応が原則。片方だけの場合は理由を Overview に書く
  # （例: PROGRESS FIT はアイボリー基調ライトのみ、と決めた経緯がある）
  dark:
    canvas: "[要決定]"
    surface-1: "[要決定]"
    surface-2: "[要決定]"
    ink: "[要決定]"
    ink-muted: "[要決定]"
    hairline: "[要決定]"

typography:
  fontFamily: >
    -apple-system, "Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif
  # 日本語UI前提。英数字は tabular-nums で桁を揃える（Pt・重量・回数など）
  display:  { fontSize: 28px, fontWeight: 700, lineHeight: 1.25 }
  headline: { fontSize: 20px, fontWeight: 700, lineHeight: 1.35 }
  title:    { fontSize: 16px, fontWeight: 600, lineHeight: 1.45 }
  body:     { fontSize: 14px, fontWeight: 400, lineHeight: 1.6 }
  caption:  { fontSize: 12px, fontWeight: 400, lineHeight: 1.5 }
  # 階層はサイズだけでなく weight と色でも作る。サイズ段は増やしすぎない

spacing:            # 4px グリッド。値はこの段だけ使う（Open Props 的なトークン運用）
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  xxl: 32px

rounded:
  sm: 8px           # チップ・小ボタン
  md: 12px          # カード・入力
  lg: 16px          # シート・モーダル
  full: 999px       # ピル（タグ用途のみ。CTAをピルにしない）

elevation:
  flat: "none"                                  # 基本は罫線で分ける
  raised: "0 1px 3px rgba(0,0,0,0.08)"          # 浮く要素だけ
  overlay: "0 8px 24px rgba(0,0,0,0.16)"        # シート・モーダル
  # 色付きの発光シャドウは禁止（AI臭の代表）

components:
  button-primary: { bg: "{colors.primary}", fg: "{colors.on-primary}", radius: "{rounded.md}", minHeight: 44px }
  button-ghost:   { bg: "transparent", fg: "{colors.ink}", border: "{colors.hairline}", radius: "{rounded.md}", minHeight: 44px }
  card:           { bg: "{colors.surface-1}", border: "{colors.hairline}", radius: "{rounded.md}", padding: "{spacing.lg}" }
  input:          { bg: "{colors.surface-1}", border: "{colors.hairline}", radius: "{rounded.md}", minHeight: 44px }
  chip:           { bg: "{colors.surface-2}", fg: "{colors.ink-muted}", radius: "{rounded.full}" }
---

## Overview（世界観）

- このアプリは何で、誰が、いつ開くか: [要決定]
- 感じてほしいこと（1つだけ）: [要決定: 例「今日も進んだ」]
- 避けること: [要決定]
- テーマ方針: ダーク／ライト両対応が原則（マスターは iPhone ダークモード常用）。
  片方のみにする場合は理由をここに明記する。

## Colors（色の使い方）

- アクセント `{colors.primary}` は「押せるもの・選ばれているもの・今ここ」だけ。
  見出しの装飾やカードの塗りに使わない。希少だから効く。
- 面の階層は canvas → surface-1 → surface-2 の3段まで。カードの中にカードを作らない。
- 状態色（success / warning / danger）は意味がある時だけ。装飾に転用しない。
- コントラスト: 本文 4.5:1 以上、大きい文字 3:1 以上。色付き背景の上のグレーテキスト禁止。

## Typography（文字）

- 日本語が主。英字フォントの個性で勝負しない。システムフォント優先。
- 数値（Pt、kg、回数、日付）は `font-variant-numeric: tabular-nums` で桁を揃える。
- 見出しは短く具体的に。「ホーム」より「今日の受注中」。中身が分かるラベルにする。
- 専門用語・内部用語をUIに出さない（例: アイデアのまとまりは「バッチ」でなく「カード」）。

## Layout（レイアウト）

- スマホファースト。まず iPhone 幅（390px前後）で成立させ、広い画面は最大幅で止める。
- 余白は spacing トークンの段だけ。場当たりの px を書かない。
- 1画面の主役は1つ。主役以外は密度を落とす。全部が大きい画面は全部が小さい。
- 件数バッジや「全◯件」は義務感を生む場所には出さない（掲示板など任意の場所）。

## Elevation & Depth（奥行き）

- 基本は罫線と面の段差。影は「実際に浮いているもの」（シート、ドラッグ中のカード）だけ。
- グラデーションは原則使わない。使うなら世界観として理由を Overview に書く。
  特に紫→青グラデーションは禁止（AI生成UIの記号になっている）。
- ガラス風（backdrop-filter）は浮遊するバー／シートだけ。重ねない。

## Shapes（形とアイコン）

- 角丸は rounded トークンの段だけ。要素ごとにバラバラにしない。
- アイコンは Lucide 系の線画SVGで統一する。emoji をアイコンにしない。
  （emoji は本文中の感情表現としては可。UI部品の顔にしない）
- アイコン＋見出しの定型カードを量産しない。並べるなら中身で差をつける。

## Components（部品）

- ボタン: 主ボタンは1画面に1つまで。タップ領域は最低 44px。
- カード: 押せるカードと読むだけのカードを見た目で区別する。
- 入力: 入力項目は最小に。前回コピー・ステッパー・1タップ保存を優先し、
  フォーム送信の儀式を作らない。遷移ゼロで連続登録できる形を考える。
- 状態: 空・読み込み中・エラー・達成済みの4状態を必ずデザインする。
  空状態は「次に何をすればいいか」を1行で示す。

## Motion（動き）

- 動きの原則は既存スキル apple-design に従う（即時反応、割り込み可能、
  ジェスチャは1:1追従、バネは原則 damping 1.0）。
- ここにはアプリ固有の動きだけ書く: [要決定: 例「達成スタンプの跳ね方」]
- `prefers-reduced-motion` ではスライドをクロスフェードに落とす。

## Do's and Don'ts

### Do
- アクセントは希少に。押せるものにだけ色を使う
- 数値は桁を揃え、単位を添える（350Pt、25kg × 10回）
- 達成・完了の瞬間だけ、少しだけ気持ちよくする
- 既読／未読、達成／未達成など状態の違いは色以外（太さ・印）でも分かるようにする

### Don't
- 紫青グラデーション、色付き発光シャドウ、グラデーション文字
- カードの中にカード、影の中に影
- emoji アイコン、意味のない装飾イラスト
- 全要素を同じ大きさ・同じ強さで並べる
- 義務感を煽る表示（任意の場所の件数バッジ、連続記録の脅し文句）

## Responsive Behavior

| 幅 | 変化 |
|---|---|
| 〜480px（スマホ） | 1カラム。主役を最上部に。下部タブは親指圏内 |
| 481〜1024px | 最大幅 720px で中央寄せ。カラムは増やしても2つまで |
| 1025px〜 | 最大幅を守る。余白で呼吸させる。密度を上げない |

- タップ領域 44px 以上。スワイプ判定がある場合はボタン代替も用意する。
- ダークモードは `prefers-color-scheme` 追従を既定とし、手動切替は必要時のみ。

## Data & Portability（データと移管）— 僕ら固有

- 内部データとガワ（UI）は分離する。重要な状態を localStorage だけに閉じない。
- エクスポート／インポート（JSON＋人間が読める形式）を用意し、復元できることを確認する。
- データの正本とスキーマの場所をここに書く: [要決定]
- 推測でデータを補完しない。未記録は未記録として表示する。

## Iteration Guide（直し方）

1. 直すのは1コンポーネントずつ。トークン名で参照する（`{colors.primary}` 等）。
2. 新しい色・余白・角丸を足す前に、既存トークンで足りない理由を書く。
3. 変更したらダーク／ライト両方と、空状態・達成状態を目視確認する。
4. 仕上げに監査チェック（下記）を通す。将来 Impeccable を入れたらここが置き換わる。

## Audit Checklist（AI臭チェック）

- [ ] 紫青グラデーション／発光シャドウ／グラデーション文字がない
- [ ] カードの中にカードがない。面は3段以内
- [ ] emoji がアイコンになっていない。アイコンは線画で統一
- [ ] アクセント色が「押せる・選ばれてる」以外に使われていない
- [ ] 文字階層がサイズ・太さ・色で読める。全部同じ強さになっていない
- [ ] 数値の桁が揃っている。単位がある
- [ ] 空・エラー・達成済みの状態がある
- [ ] タップ領域 44px 以上、コントラスト 4.5:1 以上
- [ ] ダークモードで破綻していない（iPhone 実機想定）
- [ ] データのエクスポート／インポートが生きている

## Known Gaps（未確定・保留）

- [要決定: 決めていないこと、実機確認が残っていることをここに貯める]

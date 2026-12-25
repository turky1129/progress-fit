import { defineTheme } from '@astryxdesign/core/theme';
import { matchaTheme } from '@astryxdesign/theme-matcha/built';

/**
 * Astryx 試し実装用のテーマ。
 * matcha を土台に、ProgressFit の forest（深緑×金）の CSS 変数系へ寄せた上書きだけを持つ。
 * 適用範囲は記録画面（Record）のラッパー内に限定し、アプリ全体のテーマは乗っ取らない。
 */
export const progressFitAstryxTheme = defineTheme({
  name: 'progressfit-forest',
  extends: matchaTheme,
  tokens: {
    '--color-accent': '#c9a227',
    '--color-accent-muted': '#2c4234',
    '--color-text-accent': '#c9a227',
    '--color-background-body': '#0c1712',
    '--color-background-surface': '#14231b',
    '--color-background-card': '#1c2f24',
    '--color-background-popover': '#1c2f24',
    '--color-background-muted': '#1c2f24',
    '--color-text-primary': '#f2ead8',
    '--color-text-secondary': '#b9c4b4',
    '--color-border': '#2c4234',
    '--color-border-control': '#2c4234',
    '--color-border-emphasized': '#c9a227',
    '--font-family-body':
      "-apple-system, 'Hiragino Kaku Gothic ProN', 'Noto Sans JP', sans-serif",
    '--font-family-heading':
      "-apple-system, 'Hiragino Kaku Gothic ProN', 'Noto Sans JP', sans-serif",
  },
});

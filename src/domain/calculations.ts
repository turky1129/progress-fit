import type { ExerciseEntry, Session, SessionKind, SetRecord } from './types';

// 計算ロジックは純関数に分離する。PR判定のルール:
// - ウォームアップは最高記録候補から除外する
// - 推定1RMは Epley式（重量 × (1 + 回数/30)）、原則1〜10回のみ対象
// - 通常とパーソナルは区分ごとに判定する（混ぜない）
// - 総ボリュームは全セット合計（ウォームアップ含む）

export function setVolume(set: SetRecord): number {
  return set.weightKg * set.reps;
}

export function entryVolume(entry: ExerciseEntry): number {
  return entry.sets.reduce((sum, set) => sum + setVolume(set), 0);
}

export function sessionVolume(session: Session): number {
  return session.entries.reduce((sum, entry) => sum + entryVolume(entry), 0);
}

export function estimatedOneRepMax(set: SetRecord): number | null {
  if (set.setType === 'ウォームアップ') return null;
  if (set.reps < 1 || set.reps > 10) return null;
  return set.weightKg * (1 + set.reps / 30);
}

export interface ScoredSet {
  set: SetRecord;
  session: Session;
  estimatedRm: number | null;
}

export function collectSets(
  sessions: Session[],
  exerciseName: string,
  kind: SessionKind,
): ScoredSet[] {
  const result: ScoredSet[] = [];
  for (const session of sessions) {
    if (session.kind !== kind) continue;
    for (const entry of session.entries) {
      if (entry.exerciseName !== exerciseName) continue;
      for (const set of entry.sets) {
        if (set.setType === 'ウォームアップ') continue;
        result.push({ set, session, estimatedRm: estimatedOneRepMax(set) });
      }
    }
  }
  return result;
}

export function bestRmSet(
  sessions: Session[],
  exerciseName: string,
  kind: SessionKind,
): ScoredSet | null {
  let best: ScoredSet | null = null;
  for (const scored of collectSets(sessions, exerciseName, kind)) {
    if (scored.estimatedRm === null) continue;
    if (best === null || scored.estimatedRm > (best.estimatedRm ?? 0)) {
      best = scored;
    }
  }
  return best;
}

export function bestWeightSet(
  sessions: Session[],
  exerciseName: string,
  kind: SessionKind,
): ScoredSet | null {
  let best: ScoredSet | null = null;
  for (const scored of collectSets(sessions, exerciseName, kind)) {
    if (
      best === null ||
      scored.set.weightKg > best.set.weightKg ||
      (scored.set.weightKg === best.set.weightKg && scored.set.reps > best.set.reps)
    ) {
      best = scored;
    }
  }
  return best;
}

export function entryMaxWeight(entry: ExerciseEntry): number {
  return entry.sets.reduce((max, set) => Math.max(max, set.weightKg), 0);
}

/** 日付文字列（YYYY-MM-DD）を含む週の月曜日を返す */
export function weekStartOf(date: string): Date {
  const d = new Date(`${date}T00:00:00`);
  const day = d.getDay(); // 0=日
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export interface DayVolume {
  date: string;
  weekdayLabel: string;
  volume: number;
}

const WEEKDAY_LABELS = ['月', '火', '水', '木', '金', '土', '日'];

/**
 * 直近セッションを含む週（月〜日）の曜日別ボリューム。
 * ダミーデータでも常に意味のある週を表示するため「今日」ではなく
 * 最新セッションの日付を基準にする。
 */
export function latestWeekVolumes(sessions: Session[]): {
  days: DayVolume[];
  total: number;
  weekStart: string;
} {
  if (sessions.length === 0) {
    return { days: [], total: 0, weekStart: '' };
  }
  const latestDate = sessions.reduce(
    (max, s) => (s.date > max ? s.date : max),
    sessions[0].date,
  );
  const start = weekStartOf(latestDate);
  const days: DayVolume[] = [];
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = toDateKey(d);
    const volume = sessions
      .filter((s) => s.date === key)
      .reduce((sum, s) => sum + sessionVolume(s), 0);
    days.push({ date: key, weekdayLabel: WEEKDAY_LABELS[i], volume });
  }
  return {
    days,
    total: days.reduce((sum, d) => sum + d.volume, 0),
    weekStart: toDateKey(start),
  };
}

export interface RmTrendPoint {
  date: string;
  estimatedRm: number;
}

/** セッションごとの最高推定1RMの推移（古い順） */
export function rmTrend(
  sessions: Session[],
  exerciseName: string,
  kind: SessionKind,
): RmTrendPoint[] {
  const byDate = new Map<string, number>();
  for (const scored of collectSets(sessions, exerciseName, kind)) {
    if (scored.estimatedRm === null) continue;
    const current = byDate.get(scored.session.date);
    if (current === undefined || scored.estimatedRm > current) {
      byDate.set(scored.session.date, scored.estimatedRm);
    }
  }
  return [...byDate.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, estimatedRm]) => ({ date, estimatedRm }));
}

export function formatKg(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function formatVolume(value: number): string {
  return Math.round(value).toLocaleString('ja-JP');
}

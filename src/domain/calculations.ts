import type {
  ExerciseEntry,
  MuscleGroup,
  Session,
  SessionKind,
  SetRecord,
} from './types';
import { MUSCLE_GROUPS } from './types';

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

function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export interface MuscleGroupSessions {
  /** 対象期間の開始日（YYYY-MM-DD） */
  from: string;
  /** 対象期間の終了日（最新セッション日） */
  to: string;
  /** 部位ごとのセッション回数 */
  counts: Record<MuscleGroup, number>;
}

/**
 * 過去N日（最新セッション日を含む）に各部位をやったセッション回数。
 * ダミーデータでも常に意味のある期間を表示するため「今日」ではなく
 * 最新セッションの日付を基準にする。
 * 同じセッションで同じ部位を複数種目やっても1回と数える。
 * ウォームアップだけの種目は数えない。
 */
export function muscleGroupSessions(
  sessions: Session[],
  exerciseMuscleGroups: Record<string, MuscleGroup[]>,
  days = 7,
): MuscleGroupSessions {
  const counts = Object.fromEntries(
    MUSCLE_GROUPS.map((g) => [g, 0]),
  ) as Record<MuscleGroup, number>;
  if (sessions.length === 0) {
    return { from: '', to: '', counts };
  }
  const to = sessions.reduce(
    (max, s) => (s.date > max ? s.date : max),
    sessions[0].date,
  );
  const fromDate = new Date(`${to}T00:00:00`);
  fromDate.setDate(fromDate.getDate() - (days - 1));
  const from = toDateKey(fromDate);
  for (const session of sessions) {
    if (session.date < from || session.date > to) continue;
    const done = new Set<MuscleGroup>();
    for (const entry of session.entries) {
      const hasMainSet = entry.sets.some((set) => set.setType !== 'ウォームアップ');
      if (!hasMainSet) continue;
      for (const group of exerciseMuscleGroups[entry.exerciseName] ?? []) {
        done.add(group);
      }
    }
    for (const group of done) {
      counts[group] += 1;
    }
  }
  return { from, to, counts };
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

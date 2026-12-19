// PROGRESS FIT ドメインモデル。
// UIから分離し、データ形式の正本はここに置く（移管可能性のため）。

export type SessionKind = 'normal' | 'personal';

export type SetCondition = '通常' | '補助あり' | 'その他' | '条件不明';

export type SetType = 'メイン' | 'ウォームアップ' | 'ドロップ' | 'その他';

/** 部位ヒートマップ用の大分類。種目→部位の対応は種目マスタ側で持つ */
export type MuscleGroup = '胸' | '背中' | '肩' | '腕' | '脚' | '腹';

export const MUSCLE_GROUPS: MuscleGroup[] = ['胸', '背中', '肩', '腕', '脚', '腹'];

export interface SetRecord {
  id: string;
  weightKg: number;
  reps: number;
  condition: SetCondition;
  setType: SetType;
}

export interface ExerciseEntry {
  exerciseName: string;
  sets: SetRecord[];
}

export interface CardioRecord {
  name: string;
  minutes: number;
}

export interface Session {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  label: string;
  kind: SessionKind;
  /** HH:MM。開始の押し忘れ等で未設定なら null。あとから修正できる */
  startedAt?: string | null;
  /** HH:MM。未終了・終了の押し忘れなら null。あとから修正できる */
  endedAt?: string | null;
  entries: ExerciseEntry[];
  cardio?: CardioRecord[];
}

export interface ExerciseMemo {
  exerciseName: string;
  lines: string[];
}

export const SESSION_KIND_LABEL: Record<SessionKind, string> = {
  normal: '通常',
  personal: 'パーソナル',
};

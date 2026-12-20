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

/**
 * マシン設定の1項目。
 * 高さ・シート・ピン・幅など、マシンごとに必要な項目が違うため、
 * 固定欄ではなく「項目名＋値」で持つ。値は「G」「下から四つめ」のような
 * 文字もあり得るので文字列にする。
 */
export interface ExerciseSetupField {
  id: string;
  label: string;
  value: string;
}

/**
 * 種目ごとの既定設定。使う種目から少しずつ覚える。
 * restSeconds はその種目の休憩タイマーの既定秒数。
 */
export interface ExerciseSetup {
  exerciseName: string;
  fields: ExerciseSetupField[];
  restSeconds?: number;
}

export interface ExerciseEntry {
  exerciseName: string;
  sets: SetRecord[];
  /** その日に使ったマシン設定の写し。後から既定設定を変えても過去の条件を追える */
  setup?: ExerciseSetupField[];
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

/**
 * 体組成の測定記録。データ形式の正本はここ。
 * 旧・体組成記録アプリの入力項目と対応する（必須4項目＋任意4項目）。
 * CSV書き出し／取り込み（次弾）もこの形を基準にする。
 */
export interface BodyRecord {
  /** YYYY-MM-DD（測定日） */
  date: string;
  /** 体重 kg（必須） */
  weightKg: number;
  /** 体脂肪率 %（必須） */
  bodyFatPct: number;
  /** 体脂肪量 kg（必須） */
  bodyFatKg: number;
  /** 骨格筋量 kg（必須） */
  skeletalMuscleKg: number;
  /** 筋肉量 kg（任意） */
  muscleKg?: number;
  /** 内臓脂肪レベル（任意） */
  visceralFatLevel?: number;
  /** フィットネススコア（任意） */
  fitnessScore?: number;
  /** BMI（任意。無ければ身長から計算する） */
  bmi?: number;
}

/** 体組成の目標値。Trendの目標ラインに使う */
export interface BodyGoals {
  weightKg: number;
  bodyFatPct: number;
  bodyFatKg: number;
  skeletalMuscleKg: number;
  /** BMI自動計算に使う身長 cm */
  heightCm: number;
}

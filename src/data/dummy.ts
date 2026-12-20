import type {
  BodyGoals,
  BodyRecord,
  ExerciseMemo,
  ExerciseSetup,
  MuscleGroup,
  Session,
  SetCondition,
  SetRecord,
  SetType,
} from '../domain/types';

// 明示的なダミーデータ。実データはここに入れない。
// 公開リポジトリ／公開プレビューに置くのはこのダミーのみ。

let seq = 0;
function set(
  weightKg: number,
  reps: number,
  setType: SetType = 'メイン',
  condition: SetCondition = '通常',
): SetRecord {
  seq += 1;
  return { id: `dummy-set-${seq}`, weightKg, reps, condition, setType };
}

const benchWarmup = () => set(20, 20, 'ウォームアップ');

export const RECORDING_SESSION_ID = 'dummy-session-recording';

export const dummySessions: Session[] = [
  {
    id: 'dummy-session-2026-12-07',
    date: '2026-12-07',
    label: '朝トレ',
    kind: 'normal',
    startedAt: '07:05',
    endedAt: '08:10',
    entries: [
      {
        exerciseName: 'ベンチプレス',
        sets: [benchWarmup(), set(65, 8), set(70, 6), set(72.5, 5)],
      },
      {
        exerciseName: 'スクワット',
        sets: [set(80, 8), set(90, 6), set(95, 5)],
      },
    ],
  },
  {
    id: 'dummy-session-2026-12-09',
    date: '2026-12-09',
    label: 'パーソナル',
    kind: 'personal',
    startedAt: '10:15',
    endedAt: '11:15',
    entries: [
      {
        exerciseName: 'ベンチプレス',
        sets: [
          benchWarmup(),
          set(80, 5, 'メイン', '補助あり'),
          set(85, 3, 'メイン', '補助あり'),
          set(87.5, 2, 'メイン', '補助あり'),
        ],
      },
      {
        exerciseName: 'ラットプルダウン',
        sets: [set(60, 10), set(65, 8)],
      },
    ],
  },
  {
    id: 'dummy-session-2026-12-11',
    date: '2026-12-11',
    label: '夜トレ',
    kind: 'normal',
    startedAt: '19:20',
    endedAt: null,
    entries: [
      {
        exerciseName: 'スクワット',
        sets: [set(85, 8), set(95, 6), set(100, 4)],
      },
      {
        exerciseName: 'デッドリフト',
        sets: [set(110, 6), set(120, 4)],
      },
      {
        exerciseName: 'ベンチプレス',
        sets: [benchWarmup(), set(72.5, 7), set(77.5, 5)],
      },
    ],
    cardio: [{ name: 'クロストレーナー', minutes: 15 }],
  },
  {
    id: 'dummy-session-2026-12-14',
    date: '2026-12-14',
    label: '胸・肩',
    kind: 'normal',
    startedAt: '18:40',
    endedAt: '20:05',
    entries: [
      {
        exerciseName: 'ベンチプレス',
        sets: [benchWarmup(), set(70, 8), set(75, 6), set(80, 5)],
      },
      {
        exerciseName: 'ショルダープレス',
        sets: [set(30, 10), set(32.5, 8)],
      },
      {
        exerciseName: 'ラットプルダウン',
        sets: [set(55, 10), set(60, 8)],
      },
    ],
    cardio: [{ name: 'クロストレーナー', minutes: 20 }],
  },
  {
    id: RECORDING_SESSION_ID,
    date: '2026-12-16',
    label: '記録中',
    kind: 'normal',
    startedAt: '18:30',
    endedAt: null,
    entries: [
      {
        exerciseName: 'ベンチプレス',
        sets: [benchWarmup(), set(75, 6)],
      },
    ],
  },
];

export const dummyMemos: ExerciseMemo[] = [
  {
    exerciseName: 'ベンチプレス',
    lines: [
      '最初は必ず20kg×20回のウォームアップから',
      '肩甲骨を寄せて、バーはみぞおち寄りに下ろす（ダミーメモ）',
      '手首を立てすぎない（ダミーメモ）',
    ],
  },
  {
    exerciseName: 'スクワット',
    lines: ['腹圧を入れてからしゃがむ（ダミーメモ）', '膝はつま先方向（ダミーメモ）'],
  },
  {
    exerciseName: 'デッドリフト',
    lines: ['バーはすねに沿わせる（ダミーメモ）'],
  },
  {
    exerciseName: 'ラットプルダウン',
    lines: ['胸を張って鎖骨へ引く（ダミーメモ）'],
  },
  {
    exerciseName: 'ショルダープレス',
    lines: ['肘を少し前に（ダミーメモ）'],
  },
];

/**
 * 種目ごとのマシン設定（ダミー）。
 * 設定がない種目（スクワット／デッドリフト）も混ぜて、空の状態も見られるようにする。
 */
export const dummySetups: ExerciseSetup[] = [
  {
    exerciseName: 'ベンチプレス',
    restSeconds: 180,
    fields: [
      { id: 'dummy-setup-bench-safety', label: 'セーフティ', value: '3' },
      { id: 'dummy-setup-bench-rail', label: 'レール', value: '9' },
    ],
  },
  {
    exerciseName: 'ラットプルダウン',
    restSeconds: 90,
    fields: [
      { id: 'dummy-setup-lat-height', label: '高さ', value: '12' },
      { id: 'dummy-setup-lat-attachment', label: 'アタッチメント', value: 'ワイドバー' },
    ],
  },
  {
    exerciseName: 'ショルダープレス',
    restSeconds: 90,
    fields: [
      { id: 'dummy-setup-shoulder-seat', label: 'シート', value: '4' },
      { id: 'dummy-setup-shoulder-back', label: '背もたれ', value: '2' },
    ],
  },
];

export const EXERCISE_NAMES = dummyMemos.map((m) => m.exerciseName);

/** 種目→主部位（ダミー）。ヒートマップは主部位だけを数える */
export const EXERCISE_MUSCLE_GROUPS: Record<string, MuscleGroup[]> = {
  ベンチプレス: ['胸'],
  スクワット: ['脚'],
  デッドリフト: ['背中', '脚'],
  ラットプルダウン: ['背中'],
  ショルダープレス: ['肩'],
};

export const DEFAULT_SET: Record<string, { weightKg: number; reps: number }> = {
  ベンチプレス: { weightKg: 75, reps: 6 },
  スクワット: { weightKg: 90, reps: 6 },
  デッドリフト: { weightKg: 110, reps: 5 },
  ラットプルダウン: { weightKg: 60, reps: 8 },
  ショルダープレス: { weightKg: 30, reps: 8 },
};


/** BMI自動計算用の身長（ダミー） */
export const DUMMY_HEIGHT_CM = 172;

/** 体組成の目標値（ダミー） */
export const dummyBodyGoals: BodyGoals = {
  weightKg: 72,
  bodyFatPct: 18,
  bodyFatKg: 13,
  skeletalMuscleKg: 33,
  heightCm: DUMMY_HEIGHT_CM,
};

const round1 = (v: number) => Math.round(v * 10) / 10;

/**
 * 体組成のダミー測定記録。約3か月分を週2〜3回ペースで生成する。
 * 体重・体脂肪は緩やかに減り、骨格筋量は微増。日々のばらつき付き。
 * 最新日はダミーセッションの最新日（2026-12-16）に合わせる。
 */
export const dummyBodyRecords: BodyRecord[] = (() => {
  const start = new Date('2026-09-16T00:00:00');
  const totalDays = 91; // 2026-09-16 〜 2026-12-16
  const records: BodyRecord[] = [];
  const measureDays = [...Array.from({ length: 31 }, (_, i) => i * 3), totalDays];
  for (const day of measureDays) {
    const d = new Date(start);
    d.setDate(start.getDate() + day);
    const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate(),
    ).padStart(2, '0')}`;
    const t = day / totalDays; // 0 → 1
    // 日々のばらつき（決定的な疑似ノイズ。再現性のため乱数は使わない）
    const noise = Math.sin(day * 2.7) * 0.35 + Math.sin(day * 0.9 + 1.3) * 0.25;
    const weightKg = round1(78.4 + (74.6 - 78.4) * t + noise);
    const bodyFatPct = round1(24.5 + (20.8 - 24.5) * t + noise * 0.7);
    const skeletalMuscleKg = round1(31.2 + (32.0 - 31.2) * t + noise * 0.15);
    records.push({
      date,
      weightKg,
      bodyFatPct,
      bodyFatKg: round1((weightKg * bodyFatPct) / 100),
      skeletalMuscleKg,
      muscleKg: round1(52.1 + (53.0 - 52.1) * t + noise * 0.2),
      visceralFatLevel: Math.round(11 + (9 - 11) * t),
      fitnessScore: Math.round(68 + (76 - 68) * t + noise),
      bmi: round1(weightKg / (DUMMY_HEIGHT_CM / 100) ** 2),
    });
  }
  return records;
})();

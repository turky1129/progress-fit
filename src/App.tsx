import { useEffect, useMemo, useState } from 'react';
import {
  AnimatePresence,
  LazyMotion,
  MotionConfig,
  domAnimation,
  m,
  useReducedMotion,
} from 'motion/react';
import {
  bestRmSet,
  bestWeightSet,
  entryMaxWeight,
  formatKg,
  muscleGroupSessions,
  rmTrend,
} from './domain/calculations';
import type {
  BodyGoals,
  BodyRecord,
  ExerciseMemo,
  MuscleGroup,
  Session,
  SessionKind,
  SetCondition,
} from './domain/types';
import { MUSCLE_GROUPS, SESSION_KIND_LABEL } from './domain/types';
import { MUSCLE_REGIONS } from './data/muscleMapPaths';
import { MUSCLE_MAP_BASE } from './data/muscleMapBase';
import {
  DEFAULT_SET,
  DUMMY_HEIGHT_CM,
  EXERCISE_MUSCLE_GROUPS,
  EXERCISE_NAMES,
  RECORDING_SESSION_ID,
  dummyBodyGoals,
  dummyBodyRecords,
  dummyMemos,
  dummySessions,
} from './data/dummy';

type Tab = 'home' | 'journal' | 'body';
type Theme = 'forest' | 'light' | 'cyan';

const THEMES: { id: Theme; label: string }[] = [
  { id: 'forest', label: '深緑×金' },
  { id: 'light', label: 'ライト' },
  { id: 'cyan', label: 'シアン×黒' },
];

const CONDITIONS: SetCondition[] = ['通常', '補助あり', 'その他', '条件不明'];

function loadTheme(): Theme {
  try {
    const saved = window.localStorage.getItem('progress-fit-theme');
    if (saved === 'forest' || saved === 'light' || saved === 'cyan') return saved;
  } catch {
    // localStorageが使えない環境では既定テーマ
  }
  return 'forest';
}

function TabIcon({ tab }: { tab: Tab }) {
  const common = {
    width: 22,
    height: 22,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };
  if (tab === 'body') {
    return (
      <svg {...common}>
        <rect x="5" y="5" width="14" height="14" rx="3" />
        <path d="M9 9.5h6" />
        <path d="M12 13v3" />
      </svg>
    );
  }
  if (tab === 'journal') {
    return (
      <svg {...common}>
        <path d="M5 4h13a1 1 0 0 1 1 1v15H6a1 1 0 0 1-1-1V4Z" />
        <path d="M5 17a1 1 0 0 1 1-1h13" />
        <path d="M9 8h6" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M4 11 12 4l8 7" />
      <path d="M6 9.5V20h12V9.5" />
      <path d="M12 17v-4M10 15h4" />
    </svg>
  );
}

function formatDate(date: string): string {
  const d = new Date(`${date}T00:00:00`);
  const weekday = ['日', '月', '火', '水', '木', '金', '土'][d.getDay()];
  return `${d.getMonth() + 1}/${d.getDate()}（${weekday}）`;
}

export default function App() {
  const [tab, setTab] = useState<Tab>('home');
  const [journalFocusDate, setJournalFocusDate] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [theme, setTheme] = useState<Theme>(loadTheme);
  // 土台段階では状態はメモリ上のみ。永続化・保存先は未決定（MIGRATION_PLAN参照）。
  const [sessions, setSessions] = useState<Session[]>(dummySessions);
  const [memos, setMemos] = useState<ExerciseMemo[]>(dummyMemos);
  const [bodyRecords, setBodyRecords] = useState<BodyRecord[]>(dummyBodyRecords);

  useEffect(() => {
    try {
      window.localStorage.setItem('progress-fit-theme', theme);
    } catch {
      // 保存できなくても表示は続ける
    }
  }, [theme]);

  // 開始・終了の押し忘れをあとから直すための時刻修正
  const updateSessionTime = (
    id: string,
    startedAt: string | null,
    endedAt: string | null,
  ) => {
    setSessions((prev) =>
      prev.map((session) =>
        session.id === id ? { ...session, startedAt, endedAt } : session,
      ),
    );
  };

  return (
    <LazyMotion features={domAnimation} strict>
    <MotionConfig reducedMotion="user">
    <div className="app" data-theme={theme}>
      <header className="app-header">
        <div>
          <h1>PROGRESS FIT</h1>
          <p className="dummy-note">ダミーデータで開発中</p>
        </div>
        <div className="theme-switch" role="group" aria-label="テーマ">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              className={theme === t.id ? 'chip chip-active' : 'chip'}
              aria-pressed={theme === t.id}
              onClick={() => setTheme(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      <main className="app-main">
        <m.div
          key={recording ? 'record' : tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        >
          {recording ? (
            <Record
              sessions={sessions}
              setSessions={setSessions}
              memos={memos}
              setMemos={setMemos}
              onUpdateTime={updateSessionTime}
              onBack={() => setRecording(false)}
            />
          ) : (
            <>
              {tab === 'home' && (
                <Home
                  sessions={sessions}
                  onStart={() => setRecording(true)}
                  onOpenJournal={() => setTab('journal')}
                  onSelectDay={(date) => {
                    setJournalFocusDate(date);
                    setTab('journal');
                  }}
                />
              )}
              {tab === 'journal' && (
                <Journal sessions={sessions} memos={memos} onUpdateTime={updateSessionTime} focusDate={journalFocusDate} />
              )}
              {tab === 'body' && <BodyComposition records={bodyRecords} setRecords={setBodyRecords} />}
            </>
          )}
        </m.div>
      </main>

      <nav
        className="tab-bar"
        aria-label="画面切替"
        style={{ '--tab-index': ['home', 'journal', 'body'].indexOf(tab) } as React.CSSProperties}
      >
        <span className="tab-indicator" aria-hidden="true" />
        {(
          [
            { id: 'home', label: 'ホーム' },
            { id: 'journal', label: '日誌' },
            { id: 'body', label: '体組成' },
          ] as { id: Tab; label: string }[]
        ).map((t) => (
          <m.button
            key={t.id}
            type="button"
            className={tab === t.id ? 'tab tab-active' : 'tab'}
            aria-pressed={tab === t.id}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 600, damping: 30 }}
            onClick={() => {
              setRecording(false);
              setTab(t.id);
            }}
          >
            <TabIcon tab={t.id} />
            <span>{t.label}</span>
          </m.button>
        ))}
      </nav>
    </div>
    </MotionConfig>
    </LazyMotion>
  );
}

/** 回数→赤みの濃さ。0回は色なし、3回以上で最大 */
function heatColor(count: number): string {
  if (count >= 3) return '#f0442e';
  if (count === 2) return '#e05a3e';
  return '#e08a76';
}

const REGION_GROUP: Record<string, MuscleGroup | undefined> = {
  chest: '胸',
  back: '背中',
  shoulders: '肩',
  arms: '腕',
  legs: '脚',
  abs: '腹',
};

/** ぴこ作の筋肉マップ v6。模型画像に部位パスを重ね、回数で赤くする */
function MuscleMapFigure({ counts }: { counts: Record<MuscleGroup, number> }) {
  const fillFor = (group: string) => {
    const g = REGION_GROUP[group];
    const count = g ? counts[g] : 0;
    if (count >= 3) return { fill: 'url(#pf-hot)', opacity: 0.82 };
    if (count === 2) return { fill: 'url(#pf-warm)', opacity: 0.82 };
    if (count === 1) return { fill: 'url(#pf-medium)', opacity: 0.78 };
    return { fill: 'transparent', opacity: 0 };
  };
  return (
    <svg
      className="muscle-map"
      viewBox="110 0 1034 1254"
      role="img"
      aria-label="前面・背面の部位ヒートマップ"
    >
      <defs>
        <linearGradient id="pf-medium" x1=".1" y1="0" x2=".9" y2=".86">
          <stop stopColor="#f2c19c" />
          <stop offset=".53" stopColor="#d88d62" />
          <stop offset="1" stopColor="#9c6046" />
        </linearGradient>
        <linearGradient id="pf-warm" x1=".1" y1="0" x2=".9" y2=".86">
          <stop offset="0" stopColor="#ffb981" />
          <stop offset=".48" stopColor="#e97a4a" />
          <stop offset="1" stopColor="#ae4435" />
        </linearGradient>
        <linearGradient id="pf-hot" x1=".1" y1="0" x2=".9" y2=".86">
          <stop offset="0" stopColor="#ff997b" />
          <stop offset=".5" stopColor="#fb604b" />
          <stop offset="1" stopColor="#b6343c" />
        </linearGradient>
      </defs>
      <image href={MUSCLE_MAP_BASE} width="1254" height="1254" />
      {MUSCLE_REGIONS.map((region) => {
        const style = fillFor(region.group);
        if (style.opacity === 0) return null;
        return (
          <path
            key={region.id}
            d={region.d}
            transform={region.transform}
            fill={style.fill}
            opacity={style.opacity}
            style={{ mixBlendMode: 'overlay' }}
          />
        );
      })}
    </svg>
  );
}

function MuscleHeatmap({ sessions }: { sessions: Session[] }) {
  const muscle = useMemo(
    () => muscleGroupSessions(sessions, EXERCISE_MUSCLE_GROUPS),
    [sessions],
  );
  return (
      <div className="heatmap-row">
        <div className="body-map">
          <MuscleMapFigure counts={muscle.counts} />
        </div>
        <ul className="muscle-counts">
          {MUSCLE_GROUPS.map((group) => (
            <li
              key={group}
              className={muscle.counts[group] > 0 ? '' : 'muscle-count-zero'}
            >
              <span className="muscle-count-label">{group}</span>
              <strong
                className="muscle-count-value"
                style={
                  muscle.counts[group] > 0
                    ? { color: heatColor(muscle.counts[group]) }
                    : undefined
                }
              >
                <span className="muscle-count-x">×</span>
                <span className="muscle-count-num">{muscle.counts[group]}</span>
              </strong>
            </li>
          ))}
        </ul>
      </div>
  );
}

function WeeklyCalendar({
  sessions,
  onSelectDay,
}: {
  sessions: Session[];
  onSelectDay: (date: string) => void;
}) {
  // ヒートマップと同じ「直近7日」の窓。右端が最新セッション日。
  const latest = sessions.reduce((max, s) => (s.date > max ? s.date : max), '');
  const base = new Date(`${latest}T00:00:00`);
  const trained = new Set(sessions.map((s) => s.date));
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base);
    d.setDate(base.getDate() - (6 - i));
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate(),
    ).padStart(2, '0')}`;
    return { date: d.getDate(), iso };
  });
  return (
    <div className="week-card" aria-label="直近7日">
      {days.map((day) => (
        <button
          type="button"
          key={day.iso}
          className={day.iso === latest ? 'week-day week-day-today' : 'week-day'}
          aria-label={`${formatDate(day.iso)}${trained.has(day.iso) ? '（トレーニングあり）' : ''}の日誌を開く`}
          onClick={() => onSelectDay(day.iso)}
        >
          <span className="week-date">{day.date}</span>
          <span className="week-check" aria-hidden="true">
            {trained.has(day.iso) && (
              <svg viewBox="0 0 16 16" width="15" height="15">
                <path
                  d="M3 8.5 6.5 12 13 4.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </span>
        </button>
      ))}
    </div>
  );
}

function PreviousSession({
  sessions,
  onOpenJournal,
}: {
  sessions: Session[];
  onOpenJournal: () => void;
}) {
  const previous = [...sessions]
    .filter((s) => s.id !== RECORDING_SESSION_ID)
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  if (!previous) return null;
  const shown = previous.entries.slice(0, 3);
  const rest = previous.entries.length - shown.length;
  return (
    <button type="button" className="card prev-card" onClick={onOpenJournal}>
      <span className="prev-head">
        <span className="muted">前回のセッション</span>
        <span className="muted">
          {formatDate(previous.date)} {previous.label}
        </span>
      </span>
      {shown.map((entry) => (
        <span key={entry.exerciseName} className="prev-entry">
          <span className="entry-name">{entry.exerciseName}</span>
          <span className="set-pills">
            {entry.sets.map((set) => (
              <span
                key={set.id}
                className={
                  set.setType === 'ウォームアップ' ? 'set-pill set-pill-warmup' : 'set-pill'
                }
              >
                {formatKg(set.weightKg)}×{set.reps}
                {set.setType === 'ウォームアップ' ? ' W' : ''}
              </span>
            ))}
          </span>
        </span>
      ))}
      {rest > 0 && <span className="muted">他{rest}種目</span>}
    </button>
  );
}

type BodyMetric = 'weightKg' | 'bodyFatPct' | 'skeletalMuscleKg';

const BODY_METRICS: {
  id: BodyMetric;
  label: string;
  unit: string;
  goalKey: keyof BodyGoals;
}[] = [
  { id: 'weightKg', label: '体重', unit: 'kg', goalKey: 'weightKg' },
  { id: 'bodyFatPct', label: '体脂肪率', unit: '%', goalKey: 'bodyFatPct' },
  { id: 'skeletalMuscleKg', label: '骨格筋量', unit: 'kg', goalKey: 'skeletalMuscleKg' },
];

function bmiOf(record: BodyRecord): number {
  return record.bmi ?? record.weightKg / (DUMMY_HEIGHT_CM / 100) ** 2;
}

function formatBodyValue(value: number): string {
  return value.toFixed(1);
}

function BodyTrend({
  records,
  metric,
}: {
  records: BodyRecord[];
  metric: (typeof BODY_METRICS)[number];
}) {
  const width = 340;
  const height = 176;
  const padX = 34;
  const padTop = 22;
  const padBottom = 26;
  const goal = dummyBodyGoals[metric.goalKey];
  const values = records.map((r) => r[metric.id]);
  const min = Math.min(...values, goal);
  const max = Math.max(...values, goal);
  const span = Math.max(max - min, 1);
  const lo = min - span * 0.18;
  const hi = max + span * 0.18;
  const firstTime = new Date(`${records[0].date}T00:00:00`).getTime();
  const lastTime = new Date(`${records[records.length - 1].date}T00:00:00`).getTime();
  const x = (date: string) =>
    lastTime === firstTime
      ? width / 2
      : padX +
        ((new Date(`${date}T00:00:00`).getTime() - firstTime) / (lastTime - firstTime)) *
          (width - padX * 2);
  const y = (v: number) =>
    padTop + (1 - (v - lo) / (hi - lo)) * (height - padTop - padBottom);
  const line = records.map((r) => `${x(r.date)},${y(r[metric.id])}`).join(' ');
  const area = `${padX},${height - padBottom} ${line} ${width - padX},${height - padBottom}`;
  const latest = records[records.length - 1];
  return (
    <svg
      className="trend-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`${metric.label}の推移。最新${formatBodyValue(latest[metric.id])}${metric.unit}、目標${goal}${metric.unit}`}
    >
      <polygon points={area} fill="var(--accent)" opacity="0.12" />
      <line
        x1={padX}
        x2={width - padX}
        y1={y(goal)}
        y2={y(goal)}
        stroke="var(--accent)"
        strokeWidth="1.5"
        strokeDasharray="5 4"
        opacity="0.75"
      />
      <text x={width - padX} y={y(goal) - 6} textAnchor="end" className="trend-svg-label">
        目標 {goal}
        {metric.unit}
      </text>
      <polyline
        points={line}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={x(latest.date)}
        cy={y(latest[metric.id])}
        r="5"
        fill="var(--accent)"
        stroke="var(--surface-1)"
        strokeWidth="2"
      />
      <text
        x={x(latest.date)}
        y={y(latest[metric.id]) - 12}
        textAnchor="end"
        className="trend-svg-value"
      >
        {formatBodyValue(latest[metric.id])}
        {metric.unit}
      </text>
      <text x={padX} y={height - 6} textAnchor="middle" className="trend-svg-label">
        {formatDate(records[0].date).replace(/（.）/, '')}
      </text>
      <text x={width - padX} y={height - 6} textAnchor="middle" className="trend-svg-label">
        {formatDate(latest.date).replace(/（.）/, '')}
      </text>
      <text x={padX - 6} y={y(max) + 4} textAnchor="end" className="trend-svg-label">
        {formatBodyValue(max)}
      </text>
      <text x={padX - 6} y={y(min) + 4} textAnchor="end" className="trend-svg-label">
        {formatBodyValue(min)}
      </text>
    </svg>
  );
}

function BodyMap({ records }: { records: BodyRecord[] }) {
  const width = 340;
  const height = 230;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 32;
  // 軸範囲は固定（現在地の移動が読み取れるよう、データで伸縮させない）
  const bmiMin = 17;
  const bmiMax = 30;
  const fatMin = 8;
  const fatMax = 32;
  const x = (bmi: number) =>
    padLeft + ((bmi - bmiMin) / (bmiMax - bmiMin)) * (width - padLeft - padRight);
  const y = (fat: number) =>
    padTop + (1 - (fat - fatMin) / (fatMax - fatMin)) * (height - padTop - padBottom);
  const latest = records[records.length - 1];
  const trajectory = records.map((r) => `${x(bmiOf(r))},${y(r.bodyFatPct)}`).join(' ');
  return (
    <svg
      className="trend-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`BodyMap。現在BMI${bmiOf(latest).toFixed(1)}、体脂肪率${formatBodyValue(latest.bodyFatPct)}%`}
    >
      {/* 標準範囲（BMI 18.5〜25 × 体脂肪率 10〜20%） */}
      <rect
        x={x(18.5)}
        y={y(20)}
        width={x(25) - x(18.5)}
        height={y(10) - y(20)}
        fill="var(--accent)"
        opacity="0.1"
        rx="6"
      />
      <text x={x(18.5) + 6} y={y(20) + 16} className="trend-svg-label">
        標準
      </text>
      {[18.5, 22, 25].map((bmi) => (
        <g key={bmi}>
          <line
            x1={x(bmi)}
            x2={x(bmi)}
            y1={padTop}
            y2={height - padBottom}
            stroke="var(--hairline)"
            strokeWidth="1"
          />
          <text x={x(bmi)} y={height - padBottom + 16} textAnchor="middle" className="trend-svg-label">
            {bmi}
          </text>
        </g>
      ))}
      {[10, 20, 30].map((fat) => (
        <g key={fat}>
          <line
            x1={padLeft}
            x2={width - padRight}
            y1={y(fat)}
            y2={y(fat)}
            stroke="var(--hairline)"
            strokeWidth="1"
          />
          <text x={padLeft - 6} y={y(fat) + 4} textAnchor="end" className="trend-svg-label">
            {fat}%
          </text>
        </g>
      ))}
      <polyline
        points={trajectory}
        fill="none"
        stroke="var(--ink-muted)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.65"
      />
      {records.slice(0, -1).map((r) => (
        <circle
          key={r.date}
          cx={x(bmiOf(r))}
          cy={y(r.bodyFatPct)}
          r="3"
          fill="var(--ink-muted)"
          opacity="0.55"
        />
      ))}
      <circle
        cx={x(bmiOf(latest))}
        cy={y(latest.bodyFatPct)}
        r="9"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2"
        opacity="0.55"
      />
      <circle cx={x(bmiOf(latest))} cy={y(latest.bodyFatPct)} r="5.5" fill="var(--accent)" />
      <text
        x={x(bmiOf(latest))}
        y={y(latest.bodyFatPct) - 16}
        textAnchor="middle"
        className="trend-svg-value"
      >
        現在
      </text>
      <text x={width - padRight} y={height - 4} textAnchor="end" className="trend-svg-label">
        BMI →
      </text>
      <text x={padLeft - 6} y={padTop - 4} textAnchor="end" className="trend-svg-label">
        体脂肪率
      </text>
    </svg>
  );
}

const BODY_CSV_HEADER =
  'date,weightKg,bodyFatPct,bodyFatKg,skeletalMuscleKg,muscleKg,visceralFatLevel,fitnessScore,bmi';

function downloadBodyCsv(records: BodyRecord[]) {
  const rows = records.map((r) =>
    [
      r.date,
      r.weightKg,
      r.bodyFatPct,
      r.bodyFatKg,
      r.skeletalMuscleKg,
      r.muscleKg ?? '',
      r.visceralFatLevel ?? '',
      r.fitnessScore ?? '',
      r.bmi ?? '',
    ].join(','),
  );
  const csv = `﻿${BODY_CSV_HEADER}\n${rows.join('\n')}\n`;
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'progress-fit-body.csv';
  a.click();
  URL.revokeObjectURL(url);
}

function BodyComposition({
  records,
  setRecords,
}: {
  records: BodyRecord[];
  setRecords: React.Dispatch<React.SetStateAction<BodyRecord[]>>;
}) {
  const sorted = useMemo(
    () => [...records].sort((a, b) => a.date.localeCompare(b.date)),
    [records],
  );
  const latest = sorted[sorted.length - 1];
  const [metricId, setMetricId] = useState<BodyMetric>('weightKg');
  const metric = BODY_METRICS.find((m) => m.id === metricId) ?? BODY_METRICS[0];

  // 30日前比の基準（30日以上前で最も新しい記録。無ければ前回）
  const baseline = useMemo(() => {
    if (!latest) return undefined;
    const threshold = new Date(`${latest.date}T00:00:00`);
    threshold.setDate(threshold.getDate() - 30);
    const thresholdKey = `${threshold.getFullYear()}-${String(threshold.getMonth() + 1).padStart(2, '0')}-${String(threshold.getDate()).padStart(2, '0')}`;
    const older = sorted.filter((r) => r.date <= thresholdKey);
    return older[older.length - 1] ?? sorted[sorted.length - 2];
  }, [sorted, latest]);

  const [form, setForm] = useState({
    date: latest?.date ?? '',
    weightKg: '',
    bodyFatPct: '',
    bodyFatKg: '',
    skeletalMuscleKg: '',
    muscleKg: '',
    visceralFatLevel: '',
    fitnessScore: '',
    bmi: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [formDone, setFormDone] = useState<string | null>(null);

  const setField = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const submit = () => {
    const required: [keyof typeof form, string][] = [
      ['weightKg', '体重'],
      ['bodyFatPct', '体脂肪率'],
      ['bodyFatKg', '体脂肪量'],
      ['skeletalMuscleKg', '骨格筋量'],
    ];
    if (!form.date) {
      setFormError('測定日を入れてね');
      setFormDone(null);
      return;
    }
    for (const [key, label] of required) {
      const value = Number(form[key]);
      if (form[key] === '' || !Number.isFinite(value) || value <= 0) {
        setFormError(`${label}を数値で入れてね`);
        setFormDone(null);
        return;
      }
    }
    const optional = (key: keyof typeof form) => {
      const value = Number(form[key]);
      return form[key] !== '' && Number.isFinite(value) ? value : undefined;
    };
    const weightKg = Number(form.weightKg);
    const record: BodyRecord = {
      date: form.date,
      weightKg,
      bodyFatPct: Number(form.bodyFatPct),
      bodyFatKg: Number(form.bodyFatKg),
      skeletalMuscleKg: Number(form.skeletalMuscleKg),
      muscleKg: optional('muscleKg'),
      visceralFatLevel: optional('visceralFatLevel'),
      fitnessScore: optional('fitnessScore'),
      bmi: optional('bmi') ?? Math.round((weightKg / (DUMMY_HEIGHT_CM / 100) ** 2) * 10) / 10,
    };
    setRecords((prev) => {
      const rest = prev.filter((r) => r.date !== record.date);
      return [...rest, record].sort((a, b) => a.date.localeCompare(b.date));
    });
    setFormError(null);
    setFormDone(`${formatDate(record.date)}の測定を記録したよ`);
  };

  if (!latest) return null;

  const cards: {
    label: string;
    value: number;
    unit: string;
    delta: number | null;
    /** 減るのが良い指標か */
    downIsGood: boolean;
  }[] = [
    {
      label: '体重',
      value: latest.weightKg,
      unit: 'kg',
      delta: baseline ? latest.weightKg - baseline.weightKg : null,
      downIsGood: true,
    },
    {
      label: '体脂肪率',
      value: latest.bodyFatPct,
      unit: '%',
      delta: baseline ? latest.bodyFatPct - baseline.bodyFatPct : null,
      downIsGood: true,
    },
    {
      label: '体脂肪量',
      value: latest.bodyFatKg,
      unit: 'kg',
      delta: baseline ? latest.bodyFatKg - baseline.bodyFatKg : null,
      downIsGood: true,
    },
    {
      label: '骨格筋量',
      value: latest.skeletalMuscleKg,
      unit: 'kg',
      delta: baseline ? latest.skeletalMuscleKg - baseline.skeletalMuscleKg : null,
      downIsGood: false,
    },
  ];

  return (
    <section aria-label="体組成" className="body-composition">
      <div className="card-head body-head">
        <h2>体組成</h2>
        <span className="muted">最新 {formatDate(latest.date)}</span>
      </div>

      <div className="body-cards">
        {cards.map((card) => {
          const good =
            card.delta !== null &&
            card.delta !== 0 &&
            (card.downIsGood ? card.delta < 0 : card.delta > 0);
          return (
            <div key={card.label} className="card body-card">
              <span className="body-card-label">{card.label}</span>
              <span className="body-card-value">
                {formatBodyValue(card.value)}
                <span className="body-card-unit">{card.unit}</span>
              </span>
              {card.delta !== null && (
                <span className={good ? 'body-card-delta body-card-delta-good' : 'body-card-delta'}>
                  30日前比 {card.delta > 0 ? '+' : ''}
                  {card.delta.toFixed(1)}
                  {card.unit}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Trend</h2>
          <span className="muted">目標ライン付き</span>
        </div>
        <div className="chip-row" role="group" aria-label="Trendの指標">
          {BODY_METRICS.map((m) => (
            <button
              key={m.id}
              type="button"
              className={metricId === m.id ? 'chip chip-active' : 'chip'}
              aria-pressed={metricId === m.id}
              onClick={() => setMetricId(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
        <BodyTrend records={sorted} metric={metric} />
      </div>

      <div className="card">
        <div className="card-head">
          <h2>BodyMap</h2>
          <span className="muted">
            BMI {bmiOf(latest).toFixed(1)}・体脂肪率 {formatBodyValue(latest.bodyFatPct)}%
          </span>
        </div>
        <BodyMap records={sorted} />
      </div>

      <div className="card">
        <h2>測定を記録</h2>
        <div className="body-form-grid">
          <label>
            測定日
            <input type="date" value={form.date} onChange={setField('date')} />
          </label>
          <label>
            体重（kg）※
            <input
              type="number"
              inputMode="decimal"
              step="0.1"
              min="0"
              placeholder="74.6"
              value={form.weightKg}
              onChange={setField('weightKg')}
            />
          </label>
          <label>
            体脂肪率（%）※
            <input
              type="number"
              inputMode="decimal"
              step="0.1"
              min="0"
              placeholder="20.8"
              value={form.bodyFatPct}
              onChange={setField('bodyFatPct')}
            />
          </label>
          <label>
            体脂肪量（kg）※
            <input
              type="number"
              inputMode="decimal"
              step="0.1"
              min="0"
              placeholder="15.5"
              value={form.bodyFatKg}
              onChange={setField('bodyFatKg')}
            />
          </label>
          <label>
            骨格筋量（kg）※
            <input
              type="number"
              inputMode="decimal"
              step="0.1"
              min="0"
              placeholder="32.0"
              value={form.skeletalMuscleKg}
              onChange={setField('skeletalMuscleKg')}
            />
          </label>
        </div>
        <details className="body-form-optional">
          <summary>任意項目（筋肉量・内臓脂肪・スコア・BMI）</summary>
          <div className="body-form-grid">
            <label>
              筋肉量（kg）
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                min="0"
                value={form.muscleKg}
                onChange={setField('muscleKg')}
              />
            </label>
            <label>
              内臓脂肪レベル
              <input
                type="number"
                inputMode="numeric"
                step="1"
                min="0"
                value={form.visceralFatLevel}
                onChange={setField('visceralFatLevel')}
              />
            </label>
            <label>
              フィットネススコア
              <input
                type="number"
                inputMode="numeric"
                step="1"
                min="0"
                value={form.fitnessScore}
                onChange={setField('fitnessScore')}
              />
            </label>
            <label>
              BMI（空なら身長{DUMMY_HEIGHT_CM}cmで自動計算）
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                min="0"
                value={form.bmi}
                onChange={setField('bmi')}
              />
            </label>
          </div>
        </details>
        {formError && (
          <p className="body-form-error" role="alert">
            {formError}
          </p>
        )}
        {formDone && <p className="body-form-done">{formDone}</p>}
        <button type="button" className="button-primary body-form-submit" onClick={submit}>
          記録する
        </button>
        <p className="muted body-form-note">
          プレビュー仕様：追加分はこの画面の間だけ保持され、再読み込みで消えます。同じ測定日は上書きされます。
        </p>
      </div>

      <div className="card">
        <div className="card-head">
          <h2>書き出し</h2>
          <span className="muted">{sorted.length}件</span>
        </div>
        <p className="muted">全レコードをCSVでダウンロードできるよ。取り込みは次弾で対応予定。</p>
        <button
          type="button"
          className="button-ghost body-export-button"
          onClick={() => downloadBodyCsv(sorted)}
        >
          CSVをダウンロード
        </button>
      </div>
    </section>
  );
}

function Home({
  sessions,
  onStart,
  onOpenJournal,
  onSelectDay,
}: {
  sessions: Session[];
  onStart: () => void;
  onOpenJournal: () => void;
  onSelectDay: (date: string) => void;
}) {
  return (
    <section aria-label="ホーム" className="home">
      <div className="card heatmap-card">
        <MuscleHeatmap sessions={sessions} />
        <div className="home-divider" aria-hidden="true" />
        <WeeklyCalendar sessions={sessions} onSelectDay={onSelectDay} />
      </div>
      <m.button
        type="button"
        className="start-button"
        whileTap={{ scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 600, damping: 30 }}
        onClick={onStart}
      >
        記録を開始
      </m.button>
      <PreviousSession sessions={sessions} onOpenJournal={onOpenJournal} />
    </section>
  );
}

type UpdateSessionTime = (
  id: string,
  startedAt: string | null,
  endedAt: string | null,
) => void;

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function formatDuration(startedAt: string, endedAt: string): string {
  const minutes = timeToMinutes(endedAt) - timeToMinutes(startedAt);
  if (minutes < 60) return `${minutes}分`;
  const rest = minutes % 60;
  return rest === 0
    ? `${Math.floor(minutes / 60)}時間`
    : `${Math.floor(minutes / 60)}時間${rest}分`;
}

/**
 * セッションの開始〜終了時刻の表示と修正。
 * 開始／終了の押し忘れで時刻がずれた・未設定のまま終わった場合に、
 * 日誌と記録画面のどちらからでもあとから直せるようにする。
 */
function SessionTime({
  session,
  onUpdateTime,
}: {
  session: Session;
  onUpdateTime: UpdateSessionTime;
}) {
  const [editing, setEditing] = useState(false);
  const [startDraft, setStartDraft] = useState(session.startedAt ?? '');
  const [endDraft, setEndDraft] = useState(session.endedAt ?? '');
  const [error, setError] = useState('');

  const openEditor = () => {
    setStartDraft(session.startedAt ?? '');
    setEndDraft(session.endedAt ?? '');
    setError('');
    setEditing(true);
  };

  const save = () => {
    if (!startDraft && endDraft) {
      setError('終了だけは入れられないよ。開始時刻も入れてね');
      return;
    }
    if (startDraft && endDraft && timeToMinutes(endDraft) < timeToMinutes(startDraft)) {
      setError('終了が開始より前になってるよ');
      return;
    }
    onUpdateTime(session.id, startDraft || null, endDraft || null);
    setEditing(false);
  };

  if (!editing) {
    return (
      <div className="session-time">
        <span>
          {session.startedAt ?? '--:--'} 〜 {session.endedAt ?? '未終了'}
          {session.startedAt && session.endedAt && (
            <span className="muted">
              （{formatDuration(session.startedAt, session.endedAt)}）
            </span>
          )}
        </span>
        <button type="button" className="time-edit-button" onClick={openEditor}>
          時刻を直す
        </button>
      </div>
    );
  }

  return (
    <div className="session-time-edit">
      <div className="time-edit-grid">
        <label>
          <span>開始</span>
          <input
            type="time"
            value={startDraft}
            aria-label="開始時刻"
            onChange={(e) => setStartDraft(e.target.value)}
          />
        </label>
        <label>
          <span>終了</span>
          <input
            type="time"
            value={endDraft}
            aria-label="終了時刻"
            onChange={(e) => setEndDraft(e.target.value)}
          />
        </label>
      </div>
      <p className="muted">終了を空欄にすると未終了のままになるよ。</p>
      {error && (
        <p className="time-edit-error" role="alert">
          {error}
        </p>
      )}
      <div className="time-edit-actions">
        <button type="button" className="button-primary" onClick={save}>
          保存する
        </button>
        <button
          type="button"
          className="button-ghost"
          onClick={() => setEditing(false)}
        >
          キャンセル
        </button>
      </div>
    </div>
  );
}

function Journal({
  sessions,
  memos,
  onUpdateTime,
  focusDate,
}: {
  sessions: Session[];
  memos: ExerciseMemo[];
  onUpdateTime: UpdateSessionTime;
  focusDate: string | null;
}) {
  const sorted = [...sessions].sort((a, b) => b.date.localeCompare(a.date));

  useEffect(() => {
    if (!focusDate) return;
    // その日のセッション、なければ直近の過去セッションへ寄せる
    const target =
      sorted.find((s) => s.date === focusDate) ?? sorted.find((s) => s.date < focusDate);
    if (!target) return;
    const timer = window.setTimeout(() => {
      document
        .getElementById(`session-${target.id}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusDate]);

  return (
    <section aria-label="トレーニング日誌">
      <Karte sessions={sessions} memos={memos} />

      <h2 className="section-title">セッション</h2>
      {sorted.map((session) => (
        <article key={session.id} id={`session-${session.id}`} className="card">
          <div className="card-head">
            <h2>
              {formatDate(session.date)} {session.label}
            </h2>
            <span className={session.kind === 'personal' ? 'badge badge-personal' : 'badge'}>
              {SESSION_KIND_LABEL[session.kind]}
            </span>
          </div>
          <SessionTime session={session} onUpdateTime={onUpdateTime} />
          <ul className="entry-list">
            {session.entries.map((entry) => (
              <li key={entry.exerciseName} className="entry">
                <div className="entry-head">
                  <span className="entry-name">{entry.exerciseName}</span>
                  <span className="entry-max">
                    {formatKg(entryMaxWeight(entry))}
                    <span className="entry-max-unit">kg</span>
                  </span>
                </div>
                <div className="set-pills">
                  {entry.sets.map((s) => (
                    <span
                      key={s.id}
                      className={
                        s.setType === 'ウォームアップ'
                          ? 'set-pill set-pill-warmup'
                          : 'set-pill'
                      }
                    >
                      {formatKg(s.weightKg)}×{s.reps}
                      {s.setType === 'ウォームアップ' ? ' W' : ''}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
          {session.cardio && session.cardio.length > 0 && (
            <p className="cardio">
              {session.cardio.map((c) => `${c.name} ${c.minutes}分`).join(' / ')}
            </p>
          )}
        </article>
      ))}
    </section>
  );
}

interface RecordProps {
  sessions: Session[];
  setSessions: React.Dispatch<React.SetStateAction<Session[]>>;
  memos: ExerciseMemo[];
  setMemos: React.Dispatch<React.SetStateAction<ExerciseMemo[]>>;
  onUpdateTime: UpdateSessionTime;
  onBack: () => void;
}

function Record({
  sessions,
  setSessions,
  memos,
  setMemos,
  onUpdateTime,
  onBack,
}: RecordProps) {
  const recording = sessions.find((s) => s.id === RECORDING_SESSION_ID);
  const [exercise, setExercise] = useState('ベンチプレス');
  const [weight, setWeight] = useState(DEFAULT_SET['ベンチプレス'].weightKg);
  const [reps, setReps] = useState(DEFAULT_SET['ベンチプレス'].reps);
  const [condition, setCondition] = useState<SetCondition>('通常');
  const [memoOpen, setMemoOpen] = useState(false);
  const [memoDraft, setMemoDraft] = useState('');
  const [feedback, setFeedback] = useState('');
  const [lastAddedSetId, setLastAddedSetId] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();

  const entry = recording?.entries.find((e) => e.exerciseName === exercise);
  const lastSet = entry?.sets[entry.sets.length - 1];
  const memo = memos.find((m) => m.exerciseName === exercise);

  const selectExercise = (name: string) => {
    setExercise(name);
    const existing = recording?.entries.find((e) => e.exerciseName === name);
    const last = existing?.sets[existing.sets.length - 1];
    const fallback = DEFAULT_SET[name] ?? { weightKg: 20, reps: 10 };
    setWeight(last?.weightKg ?? fallback.weightKg);
    setReps(last?.reps ?? fallback.reps);
    setFeedback('');
    setLastAddedSetId(null);
  };

  const addSet = (duplicate: boolean) => {
    const source =
      duplicate && lastSet
        ? { weightKg: lastSet.weightKg, reps: lastSet.reps, condition: lastSet.condition }
        : { weightKg: weight, reps, condition };
    if (!(source.weightKg > 0) || !(source.reps > 0)) {
      setFeedback('重量と回数を入れてね');
      return;
    }
    const newSet = {
      id: `recorded-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      weightKg: source.weightKg,
      reps: Math.round(source.reps),
      condition: source.condition,
      setType: 'メイン' as const,
    };
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== RECORDING_SESSION_ID) return session;
        const hasEntry = session.entries.some((e) => e.exerciseName === exercise);
        return {
          ...session,
          entries: hasEntry
            ? session.entries.map((e) =>
                e.exerciseName === exercise ? { ...e, sets: [...e.sets, newSet] } : e,
              )
            : [...session.entries, { exerciseName: exercise, sets: [newSet] }],
        };
      }),
    );
    setWeight(source.weightKg);
    setReps(source.reps);
    setLastAddedSetId(newSet.id);
    setFeedback(
      `${exercise} ${formatKg(source.weightKg)}kg × ${Math.round(source.reps)}回 を記録したよ`,
    );
  };

  const appendMemo = () => {
    const line = memoDraft.trim();
    if (!line) return;
    setMemos((prev) => {
      const has = prev.some((m) => m.exerciseName === exercise);
      return has
        ? prev.map((m) =>
            m.exerciseName === exercise ? { ...m, lines: [...m.lines, line] } : m,
          )
        : [...prev, { exerciseName: exercise, lines: [line] }];
    });
    setMemoDraft('');
  };

  const exportJson = () => {
    const payload = {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      note: 'ダミーデータ（開発用）。実データではない。',
      sessions,
      memos,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'progress-fit-export-dummy.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section aria-label="トレーニング記録">
      <button type="button" className="back-button" onClick={onBack}>
        ← ホームへ戻る
      </button>
      <div className="card">
        <div className="card-head">
          <h2>記録中セッション</h2>
          <div className="chip-row" role="group" aria-label="セッション区分">
            {(['normal', 'personal'] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                className={recording?.kind === kind ? 'chip chip-active' : 'chip'}
                aria-pressed={recording?.kind === kind}
                onClick={() =>
                  setSessions((prev) =>
                    prev.map((session) =>
                      session.id === RECORDING_SESSION_ID ? { ...session, kind } : session,
                    ),
                  )
                }
              >
                {SESSION_KIND_LABEL[kind]}
              </button>
            ))}
          </div>
        </div>
        {recording && (
          <SessionTime session={recording} onUpdateTime={onUpdateTime} />
        )}
        <div className="chip-row" role="group" aria-label="種目">
          {EXERCISE_NAMES.map((name) => (
            <button
              key={name}
              type="button"
              className={exercise === name ? 'chip chip-active' : 'chip'}
              aria-pressed={exercise === name}
              onClick={() => selectExercise(name)}
            >
              {name}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="memo-toggle"
          aria-expanded={memoOpen}
          onClick={() => setMemoOpen((open) => !open)}
        >
          {exercise}のメモ{memoOpen ? 'を閉じる' : 'を開く'}
        </button>
        <AnimatePresence initial={false}>
        {memoOpen && (
          <m.div
            className="memo-box"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={{ overflow: 'hidden' }}
          >
            {memo && memo.lines.length > 0 ? (
              <ul className="memo-lines">
                {memo.lines.map((line, i) => (
                  <li key={`${line}-${i}`}>{line}</li>
                ))}
              </ul>
            ) : (
              <p className="muted">メモはまだないよ。</p>
            )}
            <div className="memo-append">
              <input
                type="text"
                value={memoDraft}
                placeholder="1行メモを追記"
                aria-label="メモ追記"
                onChange={(e) => setMemoDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') appendMemo();
                }}
              />
              <button type="button" className="button-ghost" onClick={appendMemo}>
                ＋ 追記する
              </button>
            </div>
          </m.div>
        )}
        </AnimatePresence>

        {entry && entry.sets.length > 0 ? (
            <ul className="set-list">
              {entry.sets.map((s, i) => (
                <m.li
                  key={s.id}
                  initial={
                    s.id === lastAddedSetId && !reduceMotion
                      ? { opacity: 0, y: 10, scale: 0.98 }
                      : false
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 34, mass: 0.7 }}
                >
                  <span className="set-index">{i + 1}</span>
                  <span className="set-main">
                    {formatKg(s.weightKg)}kg × {s.reps}回
                  </span>
                  <span className="set-meta">
                    {s.setType === 'ウォームアップ' ? 'ウォームアップ' : s.condition}
                  </span>
                </m.li>
              ))}
            </ul>
        ) : (
          <p className="muted">この種目はまだセットがないよ。下から1セット目を記録しよう。</p>
        )}

        <div className="stepper-grid">
          <Stepper
            label="重量（kg）"
            value={weight}
            step={2.5}
            min={0}
            onChange={setWeight}
          />
          <Stepper label="回数" value={reps} step={1} min={1} integer onChange={setReps} />
        </div>

        <div className="chip-row" role="group" aria-label="条件">
          {CONDITIONS.map((c) => (
            <button
              key={c}
              type="button"
              className={condition === c ? 'chip chip-active' : 'chip'}
              aria-pressed={condition === c}
              onClick={() => setCondition(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="action-row">
          <m.button
            type="button"
            className="button-primary"
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 600, damping: 30 }}
            onClick={() => addSet(false)}
          >
            セットを記録
          </m.button>
          <m.button
            type="button"
            className="button-ghost"
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 600, damping: 30 }}
            onClick={() => addSet(true)}
            disabled={!lastSet}
          >
            同条件でもう1セット
          </m.button>
        </div>
        {feedback && (
          <m.p
            key={`${feedback}-${lastAddedSetId ?? ''}`}
            className="feedback"
            role="status"
            initial={{ opacity: 0, y: 4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 520, damping: 32 }}
          >
            {feedback}
          </m.p>
        )}

      </div>

      <div className="card">
        <h2>データの持ち出し</h2>
        <p className="muted">現在の状態（ダミー）をJSONで書き出す。</p>
        <button type="button" className="button-ghost" onClick={exportJson}>
          全データをJSONで書き出す
        </button>
      </div>
    </section>
  );
}

function Stepper({
  label,
  value,
  step,
  min,
  integer = false,
  onChange,
}: {
  label: string;
  value: number;
  step: number;
  min: number;
  integer?: boolean;
  onChange: (value: number) => void;
}) {
  const apply = (next: number) => {
    const clamped = Math.max(min, next);
    onChange(integer ? Math.round(clamped) : Math.round(clamped * 10) / 10);
  };
  return (
    <div className="stepper">
      <span className="stepper-label">{label}</span>
      <div className="stepper-controls">
        <button type="button" aria-label={`${label}を減らす`} onClick={() => apply(value - step)}>
          −
        </button>
        <input
          type="number"
          inputMode="decimal"
          value={value}
          aria-label={label}
          onChange={(e) => apply(Number(e.target.value))}
        />
        <button type="button" aria-label={`${label}を増やす`} onClick={() => apply(value + step)}>
          ＋
        </button>
      </div>
    </div>
  );
}

function TrendChart({
  points,
  exercise,
}: {
  points: { date: string; estimatedRm: number }[];
  exercise: string;
}) {
  const width = 340;
  const height = 150;
  const padX = 26;
  const padTop = 24;
  const padBottom = 26;
  const values = points.map((p) => p.estimatedRm);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(max - min, 4);
  const lo = min - span * 0.25;
  const hi = max + span * 0.25;
  const x = (i: number) =>
    points.length === 1
      ? width / 2
      : padX + (i / (points.length - 1)) * (width - padX * 2);
  const y = (v: number) =>
    padTop + (1 - (v - lo) / (hi - lo)) * (height - padTop - padBottom);
  const line = points.map((p, i) => `${x(i)},${y(p.estimatedRm)}`).join(' ');
  return (
    <svg
      className="trend-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`${exercise}の推定1RM推移`}
    >
      <polyline
        points={line}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {points.map((p, i) => (
        <g key={p.date}>
          <circle cx={x(i)} cy={y(p.estimatedRm)} r="4.5" fill="var(--accent)" />
          <text
            x={x(i)}
            y={y(p.estimatedRm) - 10}
            textAnchor="middle"
            className="trend-svg-value"
          >
            {p.estimatedRm.toFixed(0)}
          </text>
          <text x={x(i)} y={height - 6} textAnchor="middle" className="trend-svg-label">
            {formatDate(p.date).replace(/（.）/, '')}
          </text>
        </g>
      ))}
    </svg>
  );
}

function Karte({ sessions, memos }: { sessions: Session[]; memos: ExerciseMemo[] }) {
  const [exercise, setExercise] = useState('ベンチプレス');
  const [kind, setKind] = useState<SessionKind>('normal');

  const bestRm = bestRmSet(sessions, exercise, kind);
  const bestWeight = bestWeightSet(sessions, exercise, kind);
  const trend = rmTrend(sessions, exercise, kind);
  const memo = memos.find((m) => m.exerciseName === exercise);

  return (
    <section aria-label="種目カルテ">
      <h2 className="section-title">種目カルテ</h2>
      <div className="chip-row" role="group" aria-label="種目">
        {EXERCISE_NAMES.map((name) => (
          <button
            key={name}
            type="button"
            className={exercise === name ? 'chip chip-active' : 'chip'}
            aria-pressed={exercise === name}
            onClick={() => setExercise(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="chip-row" role="group" aria-label="セッション区分">
        {(Object.keys(SESSION_KIND_LABEL) as SessionKind[]).map((k) => (
          <button
            key={k}
            type="button"
            className={kind === k ? 'chip chip-active' : 'chip'}
            aria-pressed={kind === k}
            onClick={() => setKind(k)}
          >
            {SESSION_KIND_LABEL[k]}
          </button>
        ))}
      </div>
      <div className="best-grid">
        <div className="card best-card">
          <p className="best-label">最高RMセット</p>
          {bestRm && bestRm.estimatedRm !== null ? (
            <>
              <p className="best-number">
                {formatKg(bestRm.set.weightKg)}kg × {bestRm.set.reps}回
              </p>
              <p className="muted">
                推定1RM {bestRm.estimatedRm.toFixed(1)}kg ／ {formatDate(bestRm.session.date)}
              </p>
            </>
          ) : (
            <p className="muted">この区分の記録はまだないよ。</p>
          )}
        </div>
        <div className="card best-card">
          <p className="best-label">最高重量セット</p>
          {bestWeight ? (
            <>
              <p className="best-number">
                {formatKg(bestWeight.set.weightKg)}kg × {bestWeight.set.reps}回
              </p>
              <p className="muted">{formatDate(bestWeight.session.date)}</p>
            </>
          ) : (
            <p className="muted">この区分の記録はまだないよ。</p>
          )}
        </div>
      </div>

      <div className="card">
        <h2>推定1RMの推移</h2>
        {trend.length > 0 ? (
          <TrendChart points={trend} exercise={exercise} />
        ) : (
          <p className="muted">推移を描ける記録がまだないよ。</p>
        )}
      </div>

      <div className="card">
        <h2>{exercise}のメモ</h2>
        {memo && memo.lines.length > 0 ? (
          <ul className="memo-lines">
            {memo.lines.map((line, i) => (
              <li key={`${line}-${i}`}>{line}</li>
            ))}
          </ul>
        ) : (
          <p className="muted">メモはまだないよ。記録画面から追記できる。</p>
        )}
      </div>
    </section>
  );
}

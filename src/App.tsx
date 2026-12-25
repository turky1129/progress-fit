import { useEffect, useMemo, useRef, useState } from 'react';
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
  ExerciseSetup,
  ExerciseSetupField,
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
  EXERCISE_MUSCLE_GROUPS,
  EXERCISE_NAMES,
  RECORDING_SESSION_ID,
  dummyBodyGoals,
  dummyBodyRecords,
  dummyMemos,
  dummySessions,
  dummySetups,
} from './data/dummy';
import { Theme } from '@astryxdesign/core/theme';
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@astryxdesign/core/SegmentedControl';
import { progressFitAstryxTheme } from './astryxTheme';

type Tab = 'home' | 'journal' | 'body';
type Theme = 'forest' | 'light' | 'cyan';

const CONDITIONS: SetCondition[] = ['通常', '補助あり', 'その他', '条件不明'];

/** マシン設定の項目プリセット。自由項目も追加できる */
const SETUP_PRESETS = [
  '高さ',
  'シート',
  '背もたれ',
  'ピン',
  '幅',
  '角度',
  'グリップ',
  'アタッチメント',
  'セーフティ',
  'レール',
];

const REST_PRESETS = [60, 90, 120, 180];
const DEFAULT_REST_SECONDS = 90;

function formatTimer(totalSeconds: number): string {
  const sign = totalSeconds < 0 ? '+' : '';
  const abs = Math.abs(totalSeconds);
  const minutes = Math.floor(abs / 60);
  const seconds = abs % 60;
  return `${sign}${minutes}:${String(seconds).padStart(2, '0')}`;
}

function setupSummary(fields: ExerciseSetupField[]): string {
  return fields.map((field) => `${field.label}${field.value}`).join('・');
}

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
  const [theme] = useState<Theme>(loadTheme);
  // 土台段階では状態はメモリ上のみ。永続化・保存先は未決定（MIGRATION_PLAN参照）。
  const [sessions, setSessions] = useState<Session[]>(dummySessions);
  const [memos, setMemos] = useState<ExerciseMemo[]>(dummyMemos);
  const [setups, setSetups] = useState<ExerciseSetup[]>(dummySetups);
  const [bodyRecords, setBodyRecords] = useState<BodyRecord[]>(dummyBodyRecords);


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
              setups={setups}
              setSetups={setSetups}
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

type BodyMetricId =
  | 'weightKg'
  | 'bodyFatPct'
  | 'bodyFatKg'
  | 'skeletalMuscleKg'
  | 'muscleKg'
  | 'bmi'
  | 'visceralFatLevel'
  | 'fitnessScore';

interface BodyMetricDef {
  id: BodyMetricId;
  label: string;
  unit: string;
  /** 目標ラインを持つ主指標のみ */
  goalKey?: 'weightKg' | 'bodyFatPct' | 'bodyFatKg' | 'skeletalMuscleKg';
}

/** 旧アプリの METRICS / MAIN_METRICS に対応 */
const BODY_MAIN_METRICS: BodyMetricDef[] = [
  { id: 'weightKg', label: '体重', unit: 'kg', goalKey: 'weightKg' },
  { id: 'bodyFatPct', label: '体脂肪率', unit: '%', goalKey: 'bodyFatPct' },
  { id: 'bodyFatKg', label: '体脂肪量', unit: 'kg', goalKey: 'bodyFatKg' },
  { id: 'skeletalMuscleKg', label: '骨格筋量', unit: 'kg', goalKey: 'skeletalMuscleKg' },
];

const BODY_MORE_METRICS: BodyMetricDef[] = [
  { id: 'muscleKg', label: '筋肉量', unit: 'kg' },
  { id: 'bmi', label: 'BMI', unit: '' },
  { id: 'visceralFatLevel', label: '内臓脂肪', unit: 'lv' },
  { id: 'fitnessScore', label: 'フィットネススコア', unit: '' },
];

const BODY_ALL_METRICS = [...BODY_MAIN_METRICS, ...BODY_MORE_METRICS];

function bmiOf(record: BodyRecord, heightCm: number): number {
  return record.bmi ?? record.weightKg / (heightCm / 100) ** 2;
}

function bodyMetricValue(
  record: BodyRecord,
  metric: BodyMetricDef,
  heightCm: number,
): number | undefined {
  if (metric.id === 'bmi') return bmiOf(record, heightCm);
  return record[metric.id];
}

function formatBodyValue(value: number): string {
  return value.toFixed(1);
}

/** 旧アプリ setDelta 相当：小数1桁・符号付き */
function formatDelta(delta: number): string {
  const r = Math.round(delta * 10) / 10;
  return `${r > 0 ? '+' : ''}${r.toFixed(1)}`;
}

/** きりのいい刻み（Chart.jsの自動スケール風） */
function niceTicks(lo: number, hi: number, target = 6): number[] {
  const span = Math.max(hi - lo, 0.1);
  const raw = span / target;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  const start = Math.ceil(lo / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= hi + step * 0.001; v += step) {
    ticks.push(Math.round(v * 1000) / 1000);
  }
  return ticks;
}

function BodyTrend({
  records,
  metric,
  goal,
  heightCm,
}: {
  records: BodyRecord[];
  metric: BodyMetricDef;
  goal?: number;
  heightCm: number;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  // 指標・期間（records）が変わったら選択をリセット
  useEffect(() => {
    setSelected(null);
  }, [metric.id, records]);

  const width = 340;
  const height = 236;
  const padLeft = 38;
  const padRight = 12;
  const padTop = 16;
  const padBottom = 32;
  const points = records
    .map((r) => ({ date: r.date, value: bodyMetricValue(r, metric, heightCm) }))
    .filter((p): p is { date: string; value: number } => p.value !== undefined);
  if (!points.length) return <p className="muted">この指標の記録がまだないよ。</p>;
  const values = points.map((p) => p.value);
  const min = Math.min(...values, ...(goal !== undefined ? [goal] : []));
  const max = Math.max(...values, ...(goal !== undefined ? [goal] : []));
  const span = Math.max(max - min, 1);
  const lo = min - span * 0.08;
  const hi = max + span * 0.08;
  const yTicks = niceTicks(lo, hi);
  const yLo = Math.min(lo, yTicks[0] ?? lo);
  const yHi = Math.max(hi, yTicks[yTicks.length - 1] ?? hi);
  const firstTime = new Date(`${points[0].date}T00:00:00`).getTime();
  const lastTime = new Date(`${points[points.length - 1].date}T00:00:00`).getTime();
  const x = (date: string) =>
    lastTime === firstTime
      ? (padLeft + width - padRight) / 2
      : padLeft +
        ((new Date(`${date}T00:00:00`).getTime() - firstTime) / (lastTime - firstTime)) *
          (width - padLeft - padRight);
  const y = (v: number) =>
    padTop + (1 - (v - yLo) / (yHi - yLo)) * (height - padTop - padBottom);
  const coords = points.map((p) => ({ cx: x(p.date), cy: y(p.value) }));
  // 旧版 Chart.js の tension .35 相当のなめらかな曲線
  const linePath = coords
    .map((c, i) => {
      if (i === 0) return `M ${c.cx},${c.cy}`;
      const prev = coords[i - 1];
      const prevPrev = coords[i - 2] ?? prev;
      const next = coords[i + 1] ?? c;
      const c1x = prev.cx + (c.cx - prevPrev.cx) / 6;
      const c1y = prev.cy + (c.cy - prevPrev.cy) / 6;
      const c2x = c.cx - (next.cx - prev.cx) / 6;
      const c2y = c.cy - (next.cy - prev.cy) / 6;
      return `C ${c1x},${c1y} ${c2x},${c2y} ${c.cx},${c.cy}`;
    })
    .join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].cx},${height - padBottom} L ${coords[0].cx},${height - padBottom} Z`;
  const latest = points[points.length - 1];
  // x軸ラベル：期間で形式を適応させ、スマホ幅でも被らないようにする。
  // 長期（旧アプリの全期間級）はフル日付5個、中期は年を2桁に、短期は月/日。
  const spanDays = Math.max(0, (lastTime - firstTime) / 86400000);
  const formatXLabel = (date: string) => {
    if (spanDays >= 400) return date;
    if (spanDays >= 90) return date.slice(2);
    const [, m, d] = date.split('-');
    return `${Number(m)}/${Number(d)}`;
  };
  const xTickCandidates = Array.from(
    new Set(
      [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(f * (points.length - 1))),
    ),
  ).map((idx, i, arr) => {
    const p = points[idx];
    const label = formatXLabel(p.date);
    // 10px等幅数字の概算幅。端はアンカーで内側に寄せ、見切れを防ぐ
    const labelW = label.length * 5.6;
    const cx = x(p.date);
    const anchor: 'start' | 'middle' | 'end' =
      i === 0 ? 'start' : i === arr.length - 1 ? 'end' : 'middle';
    const left = anchor === 'start' ? cx : anchor === 'end' ? cx - labelW : cx - labelW / 2;
    return { idx, date: p.date, label, cx, anchor, left, right: left + labelW };
  });
  // 記録間隔が偏ってラベル同士が近づいた場合は間引く（最初と最後は優先）
  const xTicks: typeof xTickCandidates = [];
  for (const tick of xTickCandidates) {
    const prev = xTicks[xTicks.length - 1];
    if (!prev || tick.left >= prev.right + 6) {
      xTicks.push(tick);
    } else if (tick.idx === points.length - 1 && xTicks.length > 1) {
      xTicks[xTicks.length - 1] = tick;
    }
  }
  const sel = selected !== null ? points[selected] : null;
  const selCoord = selected !== null ? coords[selected] : null;
  const tooltipText = sel
    ? `${metric.label}${metric.unit ? ` (${metric.unit})` : ''}: ${formatBodyValue(sel.value)}`
    : '';
  const tooltipW = Math.max(sel?.date.length ?? 0, tooltipText.length) * 6.4 + 18;
  const tooltipX = selCoord
    ? Math.min(Math.max(selCoord.cx - tooltipW / 2, padLeft - 30), width - tooltipW - 2)
    : 0;
  const tooltipY = selCoord ? Math.max(selCoord.cy - 52, 2) : 0;

  const handlePointer = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * width;
    const py = ((e.clientY - rect.top) / rect.height) * height;
    let nearest = 0;
    let nearestDist = Infinity;
    coords.forEach((c, i) => {
      const d = Math.hypot(c.cx - px, c.cy - py);
      if (d < nearestDist) {
        nearestDist = d;
        nearest = i;
      }
    });
    // 同じ点をもう一度、または点から離れた場所をタップしたら消す
    if (selected === nearest || nearestDist > 42) {
      setSelected(null);
    } else {
      setSelected(nearest);
    }
  };

  return (
    <svg
      className="trend-svg trend-svg-interactive"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`${metric.label}の推移。最新${formatBodyValue(latest.value)}${metric.unit}${goal !== undefined ? `、目標${goal}${metric.unit}` : ''}。点をタップすると値が見られる`}
      onPointerDown={handlePointer}
    >
      {/* 横グリッド＋y軸ラベル */}
      {yTicks.map((v) => (
        <g key={v}>
          <line
            x1={padLeft}
            x2={width - padRight}
            y1={y(v)}
            y2={y(v)}
            stroke="var(--hairline)"
            strokeWidth="1"
            opacity="0.7"
          />
          <text x={padLeft - 6} y={y(v) + 4} textAnchor="end" className="trend-svg-label">
            {Number.isInteger(v) ? v : v.toFixed(1)}
          </text>
        </g>
      ))}
      {/* 縦グリッド＋x軸ラベル */}
      {xTicks.map((tick) => (
        <g key={tick.date}>
          <line
            x1={tick.cx}
            x2={tick.cx}
            y1={padTop}
            y2={height - padBottom}
            stroke="var(--hairline)"
            strokeWidth="1"
            opacity="0.45"
          />
          <text
            x={tick.cx}
            y={height - padBottom + 16}
            textAnchor={tick.anchor}
            className="trend-svg-label trend-svg-xlabel"
          >
            {tick.label}
          </text>
        </g>
      ))}
      <path d={areaPath} fill="var(--accent)" opacity="0.1" />
      {goal !== undefined && (
        <>
          <line
            x1={padLeft}
            x2={width - padRight}
            y1={y(goal)}
            y2={y(goal)}
            stroke="var(--good)"
            strokeWidth="1.2"
            strokeDasharray="6 5"
            opacity="0.85"
          />
          <text
            x={padLeft + 6}
            y={Math.max(y(goal) - 6, padTop + 10)}
            className="trend-svg-target"
          >
            TARGET {goal.toFixed(1)}
          </text>
        </>
      )}
      <path
        d={linePath}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* 各測定点のドット */}
      {coords.map((c, i) => (
        <circle
          key={points[i].date}
          cx={c.cx}
          cy={c.cy}
          r={i === selected ? 5.5 : i === coords.length - 1 ? 4 : 2.6}
          fill="var(--accent)"
          stroke="var(--surface-1)"
          strokeWidth={i === selected || i === coords.length - 1 ? 2 : 1}
        />
      ))}
      {sel && selCoord && (
        <g className="trend-tooltip" pointerEvents="none">
          <line
            x1={selCoord.cx}
            x2={selCoord.cx}
            y1={padTop}
            y2={height - padBottom}
            stroke="var(--ink-muted)"
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.6"
          />
          <rect
            x={tooltipX}
            y={tooltipY}
            width={tooltipW}
            height="40"
            rx="8"
            fill="var(--surface-2)"
            stroke="var(--hairline)"
          />
          <text x={tooltipX + 9} y={tooltipY + 16} className="trend-svg-value">
            {sel.date}
          </text>
          <text x={tooltipX + 9} y={tooltipY + 32} className="trend-svg-label trend-tooltip-value">
            {tooltipText}
          </text>
        </g>
      )}
    </svg>
  );
}

function BodyMap({ records, heightCm }: { records: BodyRecord[]; heightCm: number }) {
  const width = 340;
  const height = 264;
  const padLeft = 46;
  const padRight = 14;
  const padTop = 32;
  const padBottom = 46;
  // 旧アプリと同じ固定軸（BMI 15–35 × 体脂肪率 5–40%）
  const bmiMin = 15;
  const bmiMax = 35;
  const fatMin = 5;
  const fatMax = 40;
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const x = (bmi: number) =>
    padLeft + ((clamp(bmi, bmiMin, bmiMax) - bmiMin) / (bmiMax - bmiMin)) * (width - padLeft - padRight);
  const y = (fat: number) =>
    padTop + (1 - (clamp(fat, fatMin, fatMax) - fatMin) / (fatMax - fatMin)) * (height - padTop - padBottom);
  const first = records[0];
  const latest = records[records.length - 1];
  // 旧アプリ bodyMapBackgroundPlugin のゾーン分け（BMI境界18.5/25、体脂肪率境界10/20/30）
  const zones: { bmiLo: number; bmiHi: number; fatLo: number; fatHi: number; fill: string; label: string }[] = [
    { bmiLo: 0, bmiHi: 18.5, fatLo: 5, fatHi: 10, fill: 'rgba(124, 255, 140, 0.05)', label: '低脂肪' },
    { bmiLo: 0, bmiHi: 18.5, fatLo: 10, fatHi: 20, fill: 'rgba(255, 255, 255, 0.02)', label: '低体重' },
    { bmiLo: 0, bmiHi: 18.5, fatLo: 20, fatHi: 45, fill: 'rgba(255, 106, 122, 0.05)', label: '隠れ肥満' },
    { bmiLo: 18.5, bmiHi: 25, fatLo: 5, fatHi: 10, fill: 'rgba(255, 180, 100, 0.05)', label: '低脂肪' },
    { bmiLo: 18.5, bmiHi: 25, fatLo: 10, fatHi: 20, fill: 'rgba(106, 227, 255, 0.12)', label: '理想的' },
    { bmiLo: 18.5, bmiHi: 25, fatLo: 20, fatHi: 30, fill: 'rgba(255, 255, 255, 0.03)', label: '脂肪過多' },
    { bmiLo: 18.5, bmiHi: 25, fatLo: 30, fatHi: 45, fill: 'rgba(106, 227, 255, 0.08)', label: '境界型肥満' },
    { bmiLo: 25, bmiHi: 45, fatLo: 5, fatHi: 20, fill: 'rgba(167, 139, 250, 0.05)', label: '過体重' },
    { bmiLo: 25, bmiHi: 45, fatLo: 20, fatHi: 45, fill: 'rgba(255, 106, 122, 0.10)', label: '肥満' },
  ];
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  // 凡例（推移／開始／最新）を上部中央に
  const legend: { label: string; fill: string; opacity: number }[] = [
    { label: '推移', fill: '#8fd0c5', opacity: 0.55 },
    { label: '開始', fill: '#a78bfa', opacity: 0.9 },
    { label: '最新', fill: '#ffb464', opacity: 1 },
  ];
  const legendItemW = 62;
  const legendStartX = padLeft + (plotW - legendItemW * legend.length) / 2;
  return (
    <svg
      className="trend-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`BodyMap。最新BMI${bmiOf(latest, heightCm).toFixed(1)}、体脂肪率${formatBodyValue(latest.bodyFatPct)}%`}
    >
      <defs>
        {zones.map((z, i) => (
          <clipPath key={i} id={`bodymap-zone-${i}`}>
            <rect
              x={x(z.bmiLo)}
              y={y(z.fatHi)}
              width={x(z.bmiHi) - x(z.bmiLo)}
              height={y(z.fatLo) - y(z.fatHi)}
            />
          </clipPath>
        ))}
      </defs>
      {/* ゾーン背景＋中央ラベル（区画でクリップ） */}
      {zones.map((z, i) => (
        <g key={i}>
          <rect
            x={x(z.bmiLo)}
            y={y(z.fatHi)}
            width={x(z.bmiHi) - x(z.bmiLo)}
            height={y(z.fatLo) - y(z.fatHi)}
            fill={z.fill}
          />
          <text
            x={(x(z.bmiLo) + x(z.bmiHi)) / 2}
            y={(y(z.fatLo) + y(z.fatHi)) / 2 + 3.5}
            textAnchor="middle"
            className="bodymap-zone-label"
            clipPath={`url(#bodymap-zone-${i})`}
          >
            {z.label}
          </text>
        </g>
      ))}
      {/* グリッド＋軸ラベル */}
      {[15, 20, 25, 30, 35].map((bmi) => (
        <g key={bmi}>
          <line
            x1={x(bmi)}
            x2={x(bmi)}
            y1={padTop}
            y2={height - padBottom}
            stroke="var(--hairline)"
            strokeWidth="1"
            opacity="0.6"
          />
          <text x={x(bmi)} y={height - padBottom + 16} textAnchor="middle" className="trend-svg-label">
            {bmi}
          </text>
        </g>
      ))}
      {[5, 10, 15, 20, 25, 30, 35, 40].map((fat) => (
        <g key={fat}>
          <line
            x1={padLeft}
            x2={width - padRight}
            y1={y(fat)}
            y2={y(fat)}
            stroke="var(--hairline)"
            strokeWidth="1"
            opacity="0.6"
          />
          <text x={padLeft - 6} y={y(fat) + 4} textAnchor="end" className="trend-svg-label">
            {fat}
          </text>
        </g>
      ))}
      {/* ゾーン境界線（BMI 18.5/25、体脂肪率 10/20/30） */}
      {[18.5, 25].map((bmi) => (
        <line
          key={bmi}
          x1={x(bmi)}
          x2={x(bmi)}
          y1={padTop}
          y2={height - padBottom}
          stroke="var(--ink)"
          strokeWidth="1"
          opacity="0.18"
        />
      ))}
      {[10, 20, 30].map((fat) => (
        <line
          key={fat}
          x1={padLeft}
          x2={width - padRight}
          y1={y(fat)}
          y2={y(fat)}
          stroke="var(--ink)"
          strokeWidth="1"
          opacity="0.18"
        />
      ))}
      {/* 凡例 */}
      {legend.map((item, i) => (
        <g key={item.label}>
          <circle
            cx={legendStartX + i * legendItemW + 7}
            cy={16}
            r="6"
            fill={item.fill}
            opacity={item.opacity}
          />
          <text
            x={legendStartX + i * legendItemW + 17}
            y={20}
            className="bodymap-legend-label"
          >
            {item.label}
          </text>
        </g>
      ))}
      {/* 軸タイトル */}
      <text
        x={padLeft + plotW / 2}
        y={height - 6}
        textAnchor="middle"
        className="bodymap-axis-title"
      >
        BMI
      </text>
      <text
        x={14}
        y={padTop + plotH / 2}
        textAnchor="middle"
        className="bodymap-axis-title"
        transform={`rotate(-90 14 ${padTop + plotH / 2})`}
      >
        体脂肪率 (%)
      </text>
      {/* 推移の点（小さく半透明、最新は除く） */}
      {records.slice(0, -1).map((r) => (
        <circle
          key={r.date}
          cx={x(bmiOf(r, heightCm))}
          cy={y(r.bodyFatPct)}
          r="2.6"
          fill="#8fd0c5"
          opacity="0.55"
        />
      ))}
      {/* 開始点（紫） */}
      <circle
        cx={x(bmiOf(first, heightCm))}
        cy={y(first.bodyFatPct)}
        r="4.5"
        fill="rgba(167, 139, 250, 0.85)"
        stroke="#a78bfa"
        strokeWidth="1.5"
      />
      {/* 最新点（橙＋リング） */}
      <circle
        cx={x(bmiOf(latest, heightCm))}
        cy={y(latest.bodyFatPct)}
        r="8"
        fill="none"
        stroke="rgba(255, 180, 100, 0.45)"
        strokeWidth="1.5"
      />
      <circle
        cx={x(bmiOf(latest, heightCm))}
        cy={y(latest.bodyFatPct)}
        r="4.5"
        fill="#ffb464"
        stroke="#ffb464"
        strokeWidth="2"
      />
    </svg>
  );
}

/** 旧アプリのCSV形式（列順・列名とも旧仕様通り） */
const BODY_CSV_HEADER = [
  'date',
  'weight_kg',
  'bodyfat_pct',
  'bmi',
  'fitness_score',
  'fatmass_kg',
  'muscle_kg',
  'skeletal_muscle_kg',
  'visceral_fat_level',
] as const;

function downloadBodyCsv(records: BodyRecord[]) {
  const rows = records.map((r) =>
    [
      r.date,
      r.weightKg,
      r.bodyFatPct,
      r.bmi ?? '',
      r.fitnessScore ?? '',
      r.bodyFatKg,
      r.muscleKg ?? '',
      r.skeletalMuscleKg,
      r.visceralFatLevel ?? '',
    ].join(','),
  );
  const csv = `${BODY_CSV_HEADER.join(',')}\n${rows.join('\n')}\n`;
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'progressfit_data.csv';
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * 旧アプリ validateImportCsv の移植。
 * ヘッダ厳密一致・1〜10000件・日付形式と重複・数値形式を検証し、
 * 問題なければ全置換用レコードを返す。
 */
function parseBodyCsv(text: string): BodyRecord[] {
  const lines = text.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
  const header = (lines.shift() ?? '').split(',').map((x) => x.trim());
  if (
    header.length !== BODY_CSV_HEADER.length ||
    new Set(header).size !== BODY_CSV_HEADER.length ||
    BODY_CSV_HEADER.some((k, i) => header[i] !== k)
  ) {
    throw new Error('CSVヘッダが不正です');
  }
  if (!lines.length || lines.length > 10000) {
    throw new Error('CSVは1〜10000件にしてください');
  }
  const seen = new Set<string>();
  const records: BodyRecord[] = [];
  for (const line of lines) {
    const cells = line.split(',').map((x) => x.trim());
    if (cells.length !== header.length) throw new Error('CSVの列数が不正です');
    const date = cells[0];
    const parsed = new Date(`${date}T00:00:00`);
    const dateOk =
      /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      !Number.isNaN(parsed.getTime()) &&
      `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}` ===
        date;
    if (!dateOk || seen.has(date)) throw new Error('日付が不正または重複しています');
    seen.add(date);
    for (let i = 1; i < header.length; i++) {
      if (cells[i] === '') continue;
      if (!/^\d+(?:\.\d+)?$/.test(cells[i]) || !Number.isFinite(Number(cells[i]))) {
        throw new Error('数値が不正です');
      }
    }
    const num = (i: number) => (cells[i] === '' ? undefined : Number(cells[i]));
    const required = [num(1), num(2), num(5), num(7)];
    if (required.some((v) => v === undefined)) {
      throw new Error('必須項目（体重・体脂肪率・体脂肪量・骨格筋量）が空の行があります');
    }
    records.push({
      date,
      weightKg: required[0]!,
      bodyFatPct: required[1]!,
      bmi: num(3),
      fitnessScore: num(4),
      bodyFatKg: required[2]!,
      muscleKg: num(6),
      skeletalMuscleKg: required[3]!,
      visceralFatLevel: num(8),
    });
  }
  return records.sort((a, b) => a.date.localeCompare(b.date));
}

/** 目標値の保存先。旧アプリのキーとは分ける（実データ移行時に混ざらないため） */
const BODY_TARGETS_KEY = 'progress-fit-preview-body-targets-v1';

function loadBodyGoals(): BodyGoals {
  try {
    const raw = localStorage.getItem(BODY_TARGETS_KEY);
    if (raw) return { ...dummyBodyGoals, ...JSON.parse(raw) };
  } catch {
    // 読めなければダミー目標で続行
  }
  return dummyBodyGoals;
}

type BodyRange = 'all' | '1y' | '3m';
type BodyView = 'trend' | 'bodymap' | 'more';

const BODY_RANGE_OPTIONS: { id: BodyRange; label: string; months?: number }[] = [
  { id: 'all', label: '全期間' },
  { id: '1y', label: '1年', months: 12 },
  { id: '3m', label: '3ヶ月', months: 3 },
];

const BODY_VIEW_OPTIONS: { id: BodyView; label: string }[] = [
  { id: 'trend', label: 'Trend' },
  { id: 'bodymap', label: 'BodyMap' },
  { id: 'more', label: 'More' },
];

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
  const [range, setRange] = useState<BodyRange>('all');
  const [view, setView] = useState<BodyView>('trend');
  const [metricId, setMetricId] = useState<BodyMetricId>('weightKg');
  const metric = BODY_ALL_METRICS.find((m) => m.id === metricId) ?? BODY_MAIN_METRICS[0];
  const [goals, setGoals] = useState<BodyGoals>(loadBodyGoals);
  const [showList, setShowList] = useState(false);
  const [showGoals, setShowGoals] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingDate, setEditingDate] = useState<string | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  /** 期間フィルタ（最新測定日が基準。旧アプリ filt 相当） */
  const filtered = useMemo(() => {
    if (!latest || range === 'all') return sorted;
    const months = BODY_RANGE_OPTIONS.find((o) => o.id === range)?.months ?? 0;
    const threshold = new Date(`${latest.date}T00:00:00`);
    threshold.setMonth(threshold.getMonth() - months);
    const key = `${threshold.getFullYear()}-${String(threshold.getMonth() + 1).padStart(2, '0')}-${String(threshold.getDate()).padStart(2, '0')}`;
    return sorted.filter((r) => r.date >= key);
  }, [sorted, latest, range]);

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
  const [goalForm, setGoalForm] = useState({
    weightKg: String(goals.weightKg),
    bodyFatPct: String(goals.bodyFatPct),
    bodyFatKg: String(goals.bodyFatKg),
    skeletalMuscleKg: String(goals.skeletalMuscleKg),
    heightCm: String(goals.heightCm),
  });

  const setField = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const startEdit = (record: BodyRecord) => {
    setEditingDate(record.date);
    setForm({
      date: record.date,
      weightKg: String(record.weightKg),
      bodyFatPct: String(record.bodyFatPct),
      bodyFatKg: String(record.bodyFatKg),
      skeletalMuscleKg: String(record.skeletalMuscleKg),
      muscleKg: record.muscleKg !== undefined ? String(record.muscleKg) : '',
      visceralFatLevel:
        record.visceralFatLevel !== undefined ? String(record.visceralFatLevel) : '',
      fitnessScore: record.fitnessScore !== undefined ? String(record.fitnessScore) : '',
      bmi: record.bmi !== undefined ? String(record.bmi) : '',
    });
    setFormError(null);
    setFormDone(null);
    setShowList(false);
    setShowForm(true);
  };

  const cancelEdit = () => {
    setEditingDate(null);
    setForm((prev) => ({
      date: latest?.date ?? prev.date,
      weightKg: '',
      bodyFatPct: '',
      bodyFatKg: '',
      skeletalMuscleKg: '',
      muscleKg: '',
      visceralFatLevel: '',
      fitnessScore: '',
      bmi: '',
    }));
    setFormError(null);
  };

  const deleteRecord = (date: string) => {
    if (!window.confirm(`${formatDate(date)}の記録を削除しますか？`)) return;
    setRecords((prev) => prev.filter((r) => r.date !== date));
    if (editingDate === date) cancelEdit();
  };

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
      bmi:
        optional('bmi') ??
        Math.round((weightKg / (goals.heightCm / 100) ** 2) * 10) / 10,
    };
    setRecords((prev) => {
      const rest = prev.filter((r) => r.date !== record.date && r.date !== editingDate);
      return [...rest, record].sort((a, b) => a.date.localeCompare(b.date));
    });
    setFormError(null);
    setFormDone(
      editingDate
        ? `${formatDate(record.date)}の測定を更新したよ`
        : `${formatDate(record.date)}の測定を記録したよ`,
    );
    setEditingDate(null);
    setShowForm(false);
  };

  const saveGoals = () => {
    const next: BodyGoals = {
      weightKg: Number(goalForm.weightKg) || goals.weightKg,
      bodyFatPct: Number(goalForm.bodyFatPct) || goals.bodyFatPct,
      bodyFatKg: Number(goalForm.bodyFatKg) || goals.bodyFatKg,
      skeletalMuscleKg: Number(goalForm.skeletalMuscleKg) || goals.skeletalMuscleKg,
      heightCm: Number(goalForm.heightCm) || goals.heightCm,
    };
    setGoals(next);
    try {
      localStorage.setItem(BODY_TARGETS_KEY, JSON.stringify(next));
    } catch {
      // 保存できなくても画面上は反映する
    }
    setShowGoals(false);
  };

  const handleImport = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      window.alert('CSVは2MB以下にしてください');
      return;
    }
    try {
      const text = (await file.text()).trim();
      if (!text) {
        window.alert('ファイルが空です');
        return;
      }
      const imported = parseBodyCsv(text);
      if (
        !window.confirm(
          `既存の全データをCSVの${imported.length}件に置き換えます。必要なら先にCSV出力でバックアップしてください。続行しますか？`,
        )
      ) {
        return;
      }
      setRecords(imported);
      setEditingDate(null);
      window.alert('インポート完了（全置換）');
    } catch (err) {
      window.alert(`インポートに失敗しました: ${err instanceof Error ? err.message : err}`);
    }
  };

  if (!latest || !filtered.length) return null;

  const firstInRange = filtered[0];
  const cards = BODY_MAIN_METRICS.map((m) => {
    const value = bodyMetricValue(latest, m, goals.heightCm)!;
    const start = bodyMetricValue(firstInRange, m, goals.heightCm)!;
    return {
      label: m.label,
      value,
      unit: m.unit,
      delta: value - start,
      downIsGood: m.id !== 'skeletalMuscleKg',
    };
  });

  return (
    <section aria-label="体組成" className="body-composition">
      <div className="card-head body-head">
        <h2>体組成</h2>
        <span className="muted">
          {firstInRange.date} → {latest.date}
        </span>
      </div>
      <div className="body-head-actions">
        <button type="button" className="chip" onClick={() => setShowList(true)}>
          件数 <b>{filtered.length}</b>
        </button>
        <button
          type="button"
          className="chip"
          onClick={() => {
            setGoalForm({
              weightKg: String(goals.weightKg),
              bodyFatPct: String(goals.bodyFatPct),
              bodyFatKg: String(goals.bodyFatKg),
              skeletalMuscleKg: String(goals.skeletalMuscleKg),
              heightCm: String(goals.heightCm),
            });
            setShowGoals(true);
          }}
        >
          目標
        </button>
        <button
          type="button"
          className="button-primary body-record-cta"
          onClick={() => {
            cancelEdit();
            setShowForm(true);
          }}
        >
          記録
        </button>
      </div>

      {formDone && !showForm && <p className="body-form-done">{formDone}</p>}

      <div className="body-seg" role="group" aria-label="期間">
        {BODY_RANGE_OPTIONS.map((o) => (
          <button
            key={o.id}
            type="button"
            className={range === o.id ? 'body-seg-active' : ''}
            aria-pressed={range === o.id}
            onClick={() => setRange(o.id)}
          >
            {o.label}
          </button>
        ))}
      </div>

      <div className="body-cards">
        {cards.map((card) => {
          const rounded = Math.round(card.delta * 10) / 10;
          const good = rounded !== 0 && (card.downIsGood ? rounded < 0 : rounded > 0);
          const bad = rounded !== 0 && !good;
          return (
            <div key={card.label} className="card body-card">
              <span className="body-card-label">{card.label}</span>
              <span className="body-card-value">
                {formatBodyValue(card.value)}
                <span className="body-card-unit">{card.unit}</span>
              </span>
              <span
                className={
                  good
                    ? 'body-card-delta body-card-delta-good'
                    : bad
                      ? 'body-card-delta body-card-delta-bad'
                      : 'body-card-delta'
                }
              >
                {formatDelta(card.delta)}
              </span>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="card-head">
          <h2>{metric.label}</h2>
          {view === 'bodymap' && (
            <span className="muted">
              BMI {bmiOf(latest, goals.heightCm).toFixed(1)}・体脂肪率{' '}
              {formatBodyValue(latest.bodyFatPct)}%
            </span>
          )}
        </div>
        <div className="chip-row" role="group" aria-label="指標">
          {BODY_MAIN_METRICS.map((m) => (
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

        {view === 'trend' && (
          <BodyTrend
            records={filtered}
            metric={metric}
            goal={metric.goalKey ? goals[metric.goalKey] : undefined}
            heightCm={goals.heightCm}
          />
        )}
        {view === 'bodymap' && <BodyMap records={filtered} heightCm={goals.heightCm} />}
        {view === 'more' && (
          <>
            <div className="body-more-grid">
              {BODY_MORE_METRICS.map((m) => {
                const value = bodyMetricValue(latest, m, goals.heightCm);
                return (
                  <button
                    key={m.id}
                    type="button"
                    className="body-more-item"
                    onClick={() => {
                      setMetricId(m.id);
                      setView('trend');
                    }}
                  >
                    <span className="body-card-label">{m.label}</span>
                    <span className="body-more-value">
                      {value !== undefined ? formatBodyValue(value) : '—'}
                      {m.unit && <span className="body-card-unit">{m.unit}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="body-io-row">
              <button
                type="button"
                className="button-ghost"
                onClick={() => downloadBodyCsv(sorted)}
              >
                CSV出力
              </button>
              <button
                type="button"
                className="button-ghost"
                onClick={() => importRef.current?.click()}
              >
                CSV取込
              </button>
              <button type="button" className="button-ghost" onClick={() => window.print()}>
                PDF出力
              </button>
              <input
                ref={importRef}
                type="file"
                accept=".csv"
                hidden
                onChange={(e) => {
                  void handleImport(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </div>
            <p className="muted body-form-note">※CSV取込は全置換（replace）です。</p>
          </>
        )}

        <div className="body-seg body-view-seg" role="group" aria-label="表示切替">
          {BODY_VIEW_OPTIONS.map((o) => (
            <button
              key={o.id}
              type="button"
              className={view === o.id ? 'body-seg-active' : ''}
              aria-pressed={view === o.id}
              onClick={() => setView(o.id)}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      {showForm && (
        <div className="body-modal-bg" role="dialog" aria-modal="true" aria-label="測定を記録">
          <div className="body-modal">
            <div className="card-head">
              <h2>{editingDate ? '測定を編集' : '測定を記録'}</h2>
              <button
                type="button"
                className="chip"
                onClick={() => {
                  cancelEdit();
                  setShowForm(false);
                }}
              >
                閉じる
              </button>
            </div>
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
              BMI（空なら身長{goals.heightCm}cmで自動計算）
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
          {editingDate ? '更新する' : '記録する'}
        </button>
        {editingDate && (
          <button
            type="button"
            className="button-ghost body-form-submit"
            onClick={() => {
              cancelEdit();
              setShowForm(false);
            }}
          >
            編集をやめる
          </button>
        )}
            <p className="muted body-form-note">
              プレビュー仕様：追加・編集分はこの画面の間だけ保持され、再読み込みで消えます。同じ測定日は上書きされます。
            </p>
          </div>
        </div>
      )}

      {showList && (
        <div className="body-modal-bg" role="dialog" aria-modal="true" aria-label="記録一覧">
          <div className="body-modal">
            <div className="card-head">
              <h2>記録一覧</h2>
              <button type="button" className="chip" onClick={() => setShowList(false)}>
                閉じる
              </button>
            </div>
            <ul className="body-record-list">
              {[...sorted].reverse().map((r) => (
                <li key={r.date}>
                  <button type="button" className="body-record-row" onClick={() => startEdit(r)}>
                    <span className="body-record-date">{r.date}</span>
                    <span className="body-record-values">
                      {formatBodyValue(r.weightKg)}kg・{formatBodyValue(r.bodyFatPct)}%・
                      {formatBodyValue(r.bodyFatKg)}kg・{formatBodyValue(r.skeletalMuscleKg)}kg
                    </span>
                  </button>
                  <button
                    type="button"
                    className="body-record-delete"
                    aria-label={`${r.date}の記録を削除`}
                    onClick={() => deleteRecord(r.date)}
                  >
                    削除
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {showGoals && (
        <div className="body-modal-bg" role="dialog" aria-modal="true" aria-label="目標値">
          <div className="body-modal">
            <div className="card-head">
              <h2>目標値（端末に保存）</h2>
              <button type="button" className="chip" onClick={() => setShowGoals(false)}>
                閉じる
              </button>
            </div>
            <div className="body-form-grid">
              {(
                [
                  ['weightKg', '体重 目標 (kg)'],
                  ['bodyFatPct', '体脂肪率 目標 (%)'],
                  ['bodyFatKg', '体脂肪量 目標 (kg)'],
                  ['skeletalMuscleKg', '骨格筋量 目標 (kg)'],
                  ['heightCm', '身長 (cm)'],
                ] as const
              ).map(([key, label]) => (
                <label key={key}>
                  {label}
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min="0"
                    value={goalForm[key]}
                    onChange={(e) =>
                      setGoalForm((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                  />
                </label>
              ))}
            </div>
            <button type="button" className="button-primary body-form-submit" onClick={saveGoals}>
              保存する
            </button>
          </div>
        </div>
      )}

      {/* PDF出力（印刷）用サマリー。画面には出さず、印刷時だけA4に収める */}
      <div className="body-print" aria-hidden="true">
        <h1>PROGRESS FIT 体組成</h1>
        <p>
          {firstInRange.date} → {latest.date}（{filtered.length}件）
        </p>
        <table>
          <tbody>
            {cards.map((card) => (
              <tr key={card.label}>
                <th>{card.label}</th>
                <td>
                  {formatBodyValue(card.value)}
                  {card.unit}（{formatDelta(card.delta)}）
                </td>
              </tr>
            ))}
            <tr>
              <th>BMI</th>
              <td>{bmiOf(latest, goals.heightCm).toFixed(1)}</td>
            </tr>
          </tbody>
        </table>
        <h2>Trend（{metric.label}）</h2>
        <BodyTrend
          records={filtered}
          metric={metric}
          goal={metric.goalKey ? goals[metric.goalKey] : undefined}
          heightCm={goals.heightCm}
        />
        <h2>BodyMap</h2>
        <BodyMap records={filtered} heightCm={goals.heightCm} />
        <h2>最新記録（{latest.date}）</h2>
        <table>
          <tbody>
            {BODY_ALL_METRICS.map((m) => {
              const value = bodyMetricValue(latest, m, goals.heightCm);
              return (
                <tr key={m.id}>
                  <th>{m.label}</th>
                  <td>
                    {value !== undefined ? `${formatBodyValue(value)}${m.unit}` : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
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
                {entry.setup && entry.setup.length > 0 && (
                  <p className="entry-setup">{setupSummary(entry.setup)}</p>
                )}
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
  setups: ExerciseSetup[];
  setSetups: React.Dispatch<React.SetStateAction<ExerciseSetup[]>>;
  onUpdateTime: UpdateSessionTime;
  onBack: () => void;
}

function Record({
  sessions,
  setSessions,
  memos,
  setMemos,
  setups,
  setSetups,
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
  const [setupOpen, setSetupOpen] = useState(false);
  const [setupDraft, setSetupDraft] = useState<ExerciseSetupField[]>([]);
  const [restDuration, setRestDuration] = useState(
    () =>
      setups.find((s) => s.exerciseName === 'ベンチプレス')?.restSeconds ??
      DEFAULT_REST_SECONDS,
  );
  const [timerExercise, setTimerExercise] = useState('');
  const [timerEndsAt, setTimerEndsAt] = useState<number | null>(null);
  const [timerPausedRemaining, setTimerPausedRemaining] = useState<number | null>(null);
  const [timerAutoStart, setTimerAutoStart] = useState(true);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const timerNotifiedRef = useRef(false);
  const [feedback, setFeedback] = useState('');
  const [lastAddedSetId, setLastAddedSetId] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();

  const entry = recording?.entries.find((e) => e.exerciseName === exercise);
  const lastSet = entry?.sets[entry.sets.length - 1];
  const memo = memos.find((m) => m.exerciseName === exercise);
  const setup = setups.find((s) => s.exerciseName === exercise);
  const setupFields = setup?.fields ?? [];

  const timerRunning = timerEndsAt !== null;
  const timerPaused = timerPausedRemaining !== null;
  const timerRemaining = timerPaused
    ? timerPausedRemaining
    : timerRunning
      ? Math.ceil((timerEndsAt - nowMs) / 1000)
      : restDuration;
  const timerProgress =
    timerRunning || timerPaused
      ? Math.min(1, Math.max(0, timerRemaining / restDuration))
      : 1;

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (!timerRunning || timerRemaining > 0 || timerNotifiedRef.current) return;
    timerNotifiedRef.current = true;
    try {
      navigator.vibrate?.(200);
    } catch {
      // 振動できない環境では表示だけで知らせる
    }
  }, [timerRemaining, timerRunning]);

  const selectExercise = (name: string) => {
    setExercise(name);
    const existing = recording?.entries.find((e) => e.exerciseName === name);
    const last = existing?.sets[existing.sets.length - 1];
    const fallback = DEFAULT_SET[name] ?? { weightKg: 20, reps: 10 };
    setWeight(last?.weightKg ?? fallback.weightKg);
    setReps(last?.reps ?? fallback.reps);
    setSetupOpen(false);
    setSetupDraft([]);
    if (!timerRunning && !timerPaused) {
      setRestDuration(
        setups.find((s) => s.exerciseName === name)?.restSeconds ?? DEFAULT_REST_SECONDS,
      );
      setTimerExercise('');
    }
    setFeedback('');
    setLastAddedSetId(null);
  };

  const rememberRestSeconds = (seconds: number, exerciseName = exercise) => {
    setSetups((prev) => {
      const has = prev.some((s) => s.exerciseName === exerciseName);
      return has
        ? prev.map((s) =>
            s.exerciseName === exerciseName ? { ...s, restSeconds: seconds } : s,
          )
        : [...prev, { exerciseName, fields: [], restSeconds: seconds }];
    });
  };

  const startRestTimer = (seconds = restDuration, exerciseName = exercise) => {
    const now = Date.now();
    setRestDuration(seconds);
    setTimerExercise(exerciseName);
    setTimerEndsAt(now + seconds * 1000);
    setTimerPausedRemaining(null);
    setNowMs(now);
    timerNotifiedRef.current = false;
  };

  const chooseRestPreset = (seconds: number) => {
    const targetExercise = timerExercise || exercise;
    rememberRestSeconds(seconds, targetExercise);
    if (timerPaused) {
      setRestDuration(seconds);
      setTimerPausedRemaining(seconds);
      timerNotifiedRef.current = false;
    } else if (timerRunning) {
      startRestTimer(seconds, targetExercise);
    } else {
      setRestDuration(seconds);
      setTimerExercise('');
    }
  };

  const addRestTime = () => {
    if (timerRunning) {
      setTimerEndsAt((prev) => (prev === null ? prev : prev + 30_000));
      setRestDuration((prev) => prev + 30);
      timerNotifiedRef.current = false;
    } else if (timerPaused) {
      setTimerPausedRemaining((prev) => (prev === null ? prev : prev + 30));
      setRestDuration((prev) => prev + 30);
    } else {
      const next = Math.min(600, restDuration + 30);
      setRestDuration(next);
      rememberRestSeconds(next);
    }
  };

  const toggleTimerPause = () => {
    if (timerRunning && timerEndsAt !== null) {
      setTimerPausedRemaining(Math.ceil((timerEndsAt - Date.now()) / 1000));
      setTimerEndsAt(null);
    } else if (timerPaused && timerPausedRemaining !== null) {
      const now = Date.now();
      setTimerEndsAt(now + timerPausedRemaining * 1000);
      setTimerPausedRemaining(null);
      setNowMs(now);
      timerNotifiedRef.current = timerPausedRemaining <= 0;
    }
  };

  const resetTimer = () => {
    setTimerEndsAt(null);
    setTimerPausedRemaining(null);
    setTimerExercise('');
    setRestDuration(setup?.restSeconds ?? DEFAULT_REST_SECONDS);
    timerNotifiedRef.current = false;
  };

  const openSetupEditor = () => {
    setSetupDraft(setupFields.map((field) => ({ ...field })));
    setSetupOpen(true);
  };

  const addSetupDraftField = (label = '') => {
    setSetupDraft((prev) => [
      ...prev,
      {
        id: `setup-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        label,
        value: '',
      },
    ]);
  };

  const updateSetupDraftField = (
    id: string,
    key: 'label' | 'value',
    value: string,
  ) => {
    setSetupDraft((prev) =>
      prev.map((field) => (field.id === id ? { ...field, [key]: value } : field)),
    );
  };

  const saveSetup = () => {
    const fields = setupDraft
      .map((field) => ({
        ...field,
        label: field.label.trim(),
        value: field.value.trim(),
      }))
      .filter((field) => field.label && field.value);
    setSetups((prev) => {
      const has = prev.some((s) => s.exerciseName === exercise);
      return has
        ? prev.map((s) => (s.exerciseName === exercise ? { ...s, fields } : s))
        : [
            ...prev,
            { exerciseName: exercise, fields, restSeconds: restDuration },
          ];
    });
    setSessions((prev) =>
      prev.map((session) =>
        session.id === RECORDING_SESSION_ID
          ? {
              ...session,
              entries: session.entries.map((e) =>
                e.exerciseName === exercise ? { ...e, setup: fields } : e,
              ),
            }
          : session,
      ),
    );
    setSetupOpen(false);
    setFeedback(
      fields.length > 0
        ? `${exercise}の設定を覚えたよ`
        : `${exercise}の設定を空にしたよ`,
    );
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
                e.exerciseName === exercise
                  ? { ...e, sets: [...e.sets, newSet], setup: setupFields }
                  : e,
              )
            : [
                ...session.entries,
                { exerciseName: exercise, sets: [newSet], setup: setupFields },
              ],
        };
      }),
    );
    setWeight(source.weightKg);
    setReps(source.reps);
    setLastAddedSetId(newSet.id);
    setFeedback(
      `${exercise} ${formatKg(source.weightKg)}kg × ${Math.round(source.reps)}回 を記録したよ`,
    );
    if (timerAutoStart) {
      startRestTimer(setup?.restSeconds ?? restDuration, exercise);
    }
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
      schemaVersion: 2,
      exportedAt: new Date().toISOString(),
      note: 'ダミーデータ（開発用）。実データではない。',
      sessions,
      memos,
      setups,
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
    <Theme theme={progressFitAstryxTheme} mode="dark">
    <section aria-label="トレーニング記録">
      <button type="button" className="back-button" onClick={onBack}>
        ← ホームへ戻る
      </button>
      <div className="card">
        <div className="card-head">
          <h2>記録中セッション</h2>
          <SegmentedControl
            label="セッション区分"
            value={recording?.kind ?? 'normal'}
            onChange={(value) => {
              const kind = value as SessionKind;
              setSessions((prev) =>
                prev.map((session) =>
                  session.id === RECORDING_SESSION_ID ? { ...session, kind } : session,
                ),
              );
            }}
          >
            {(['normal', 'personal'] as const).map((kind) => (
              <SegmentedControlItem
                key={kind}
                value={kind}
                label={SESSION_KIND_LABEL[kind]}
              />
            ))}
          </SegmentedControl>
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
          className={setupFields.length > 0 ? 'setup-strip' : 'setup-strip setup-strip-empty'}
          aria-expanded={setupOpen}
          onClick={() => (setupOpen ? setSetupOpen(false) : openSetupEditor())}
        >
          <span className="setup-strip-label">マシン設定</span>
          <span className="setup-strip-value">
            {setupFields.length > 0 ? setupSummary(setupFields) : '＋ 設定を記録'}
          </span>
          <span className="setup-strip-action">{setupOpen ? '閉じる' : '編集'}</span>
        </button>
        <AnimatePresence initial={false}>
          {setupOpen && (
            <m.div
              className="setup-editor"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              style={{ overflow: 'hidden' }}
            >
              <p className="muted setup-editor-note">
                高さ・シート・ピンなど、このジムでの合わせ方を種目ごとに覚えるよ。
              </p>
              {setupDraft.length === 0 && (
                <p className="muted">下の項目から選ぶか、自由項目を追加してね。</p>
              )}
              <div className="setup-field-list">
                {setupDraft.map((field) => (
                  <div className="setup-field-row" key={field.id}>
                    <input
                      type="text"
                      value={field.label}
                      placeholder="項目名"
                      aria-label="設定項目名"
                      onChange={(e) =>
                        updateSetupDraftField(field.id, 'label', e.target.value)
                      }
                    />
                    <input
                      type="text"
                      value={field.value}
                      placeholder="値"
                      aria-label={`${field.label || '設定'}の値`}
                      onChange={(e) =>
                        updateSetupDraftField(field.id, 'value', e.target.value)
                      }
                    />
                    <button
                      type="button"
                      className="setup-field-delete"
                      aria-label={`${field.label || '設定項目'}を削除`}
                      onClick={() =>
                        setSetupDraft((prev) => prev.filter((f) => f.id !== field.id))
                      }
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <div className="chip-row setup-presets" role="group" aria-label="設定項目を追加">
                {SETUP_PRESETS.filter(
                  (label) => !setupDraft.some((field) => field.label === label),
                ).map((label) => (
                  <button
                    key={label}
                    type="button"
                    className="chip"
                    onClick={() => addSetupDraftField(label)}
                  >
                    ＋ {label}
                  </button>
                ))}
                <button
                  type="button"
                  className="chip"
                  onClick={() => addSetupDraftField()}
                >
                  ＋ 自由項目
                </button>
              </div>
              <div className="setup-editor-actions">
                <button
                  type="button"
                  className="button-ghost"
                  onClick={() => setSetupOpen(false)}
                >
                  キャンセル
                </button>
                <button type="button" className="button-primary" onClick={saveSetup}>
                  設定を覚える
                </button>
              </div>
            </m.div>
          )}
        </AnimatePresence>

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

        <div
          className={
            (timerRunning || timerPaused) && timerRemaining <= 0
              ? 'rest-timer rest-timer-done'
              : 'rest-timer'
          }
          role="timer"
          aria-label={`休憩タイマー ${formatTimer(timerRemaining)}`}
        >
          <div className="rest-timer-head">
            <div className="rest-timer-labels">
              <span className="rest-timer-title">
                休憩タイマー{timerExercise ? `・${timerExercise}` : ''}
              </span>
              <span className="rest-timer-status">
                {timerPaused
                  ? '一時停止中'
                  : timerRunning
                    ? timerRemaining <= 0
                      ? '休憩おわり'
                      : '休憩中'
                    : '次のセットまで'}
              </span>
            </div>
            <strong className="rest-timer-time">{formatTimer(timerRemaining)}</strong>
            <div className="rest-timer-main-actions">
              {timerRunning || timerPaused ? (
                <button type="button" onClick={toggleTimerPause}>
                  {timerPaused ? '再開' : '一時停止'}
                </button>
              ) : (
                <button type="button" onClick={() => startRestTimer()}>
                  開始
                </button>
              )}
              <button
                type="button"
                onClick={resetTimer}
                disabled={!timerRunning && !timerPaused}
              >
                リセット
              </button>
            </div>
          </div>
          <div className="rest-timer-progress" aria-hidden="true">
            <span style={{ width: `${timerProgress * 100}%` }} />
          </div>
          <div className="rest-timer-controls" role="group" aria-label="休憩時間">
            {REST_PRESETS.map((seconds) => (
              <button
                key={seconds}
                type="button"
                className={restDuration === seconds ? 'timer-chip timer-chip-active' : 'timer-chip'}
                aria-pressed={restDuration === seconds}
                onClick={() => chooseRestPreset(seconds)}
              >
                {seconds}秒
              </button>
            ))}
            <button type="button" className="timer-chip" onClick={addRestTime}>
              ＋30秒
            </button>
            <button
              type="button"
              className={timerAutoStart ? 'timer-chip timer-chip-active' : 'timer-chip'}
              aria-pressed={timerAutoStart}
              onClick={() => setTimerAutoStart((prev) => !prev)}
            >
              自動開始 {timerAutoStart ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

      </div>

      <div className="card">
        <h2>データの持ち出し</h2>
        <p className="muted">現在の状態（ダミー）をJSONで書き出す。</p>
        <button type="button" className="button-ghost" onClick={exportJson}>
          全データをJSONで書き出す
        </button>
      </div>
    </section>
    </Theme>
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

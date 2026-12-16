import { useEffect, useMemo, useState } from 'react';
import {
  bestRmSet,
  bestWeightSet,
  entryMaxWeight,
  formatKg,
  formatVolume,
  latestWeekVolumes,
  rmTrend,
  sessionVolume,
} from './domain/calculations';
import type { ExerciseMemo, Session, SessionKind, SetCondition } from './domain/types';
import { SESSION_KIND_LABEL } from './domain/types';
import { DEFAULT_SET, EXERCISE_NAMES, RECORDING_SESSION_ID, dummyMemos, dummySessions } from './data/dummy';

type Tab = 'journal' | 'record' | 'karte';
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
  if (tab === 'journal') {
    return (
      <svg {...common}>
        <path d="M5 4h13a1 1 0 0 1 1 1v15H6a1 1 0 0 1-1-1V4Z" />
        <path d="M5 17a1 1 0 0 1 1-1h13" />
        <path d="M9 8h6" />
      </svg>
    );
  }
  if (tab === 'record') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 8v8M8 12h8" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />
    </svg>
  );
}

function formatDate(date: string): string {
  const d = new Date(`${date}T00:00:00`);
  const weekday = ['日', '月', '火', '水', '木', '金', '土'][d.getDay()];
  return `${d.getMonth() + 1}/${d.getDate()}（${weekday}）`;
}

export default function App() {
  const [tab, setTab] = useState<Tab>('journal');
  const [theme, setTheme] = useState<Theme>(loadTheme);
  // 土台段階では状態はメモリ上のみ。永続化・保存先は未決定（MIGRATION_PLAN参照）。
  const [sessions, setSessions] = useState<Session[]>(dummySessions);
  const [memos, setMemos] = useState<ExerciseMemo[]>(dummyMemos);

  useEffect(() => {
    try {
      window.localStorage.setItem('progress-fit-theme', theme);
    } catch {
      // 保存できなくても表示は続ける
    }
  }, [theme]);

  return (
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
        {tab === 'journal' && <Journal sessions={sessions} />}
        {tab === 'record' && (
          <Record
            sessions={sessions}
            setSessions={setSessions}
            memos={memos}
            setMemos={setMemos}
          />
        )}
        {tab === 'karte' && <Karte sessions={sessions} memos={memos} />}
      </main>

      <nav className="tab-bar" aria-label="画面切替">
        {(
          [
            { id: 'journal', label: '日誌' },
            { id: 'record', label: '記録' },
            { id: 'karte', label: 'カルテ' },
          ] as { id: Tab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            className={tab === t.id ? 'tab tab-active' : 'tab'}
            aria-pressed={tab === t.id}
            onClick={() => setTab(t.id)}
          >
            <TabIcon tab={t.id} />
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

function Journal({ sessions }: { sessions: Session[] }) {
  const week = useMemo(() => latestWeekVolumes(sessions), [sessions]);
  const maxDay = Math.max(...week.days.map((d) => d.volume), 1);
  const sorted = [...sessions].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section aria-label="トレーニング日誌">
      <div className="hero">
        <p className="hero-label">今週の総ボリューム（{formatDate(week.weekStart)}〜）</p>
        <p className="hero-number">
          {formatVolume(week.total)}
          <span className="hero-unit">kg</span>
        </p>
        <div className="week-chart" role="img" aria-label="曜日別ボリュームのグラフ">
          {week.days.map((day) => (
            <div key={day.date} className="week-bar-wrap">
              <span className="week-bar-value">
                {day.volume > 0 ? formatVolume(day.volume) : ''}
              </span>
              <div
                className="week-bar"
                style={{ height: `${Math.max((day.volume / maxDay) * 100, day.volume > 0 ? 6 : 2)}%` }}
              />
              <span className="week-bar-label">{day.weekdayLabel}</span>
            </div>
          ))}
        </div>
      </div>

      {sorted.map((session) => (
        <article key={session.id} className="card">
          <div className="card-head">
            <h2>
              {formatDate(session.date)} {session.label}
            </h2>
            <span className={session.kind === 'personal' ? 'badge badge-personal' : 'badge'}>
              {SESSION_KIND_LABEL[session.kind]}
            </span>
          </div>
          <p className="card-volume">総ボリューム {formatVolume(sessionVolume(session))}kg</p>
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
                <p className="entry-sets">
                  {entry.sets
                    .map(
                      (s) =>
                        `${formatKg(s.weightKg)}×${s.reps}${s.setType === 'ウォームアップ' ? '（W）' : ''}`,
                    )
                    .join(' / ')}
                </p>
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
}

function Record({ sessions, setSessions, memos, setMemos }: RecordProps) {
  const recording = sessions.find((s) => s.id === RECORDING_SESSION_ID);
  const [exercise, setExercise] = useState('ベンチプレス');
  const [weight, setWeight] = useState(DEFAULT_SET['ベンチプレス'].weightKg);
  const [reps, setReps] = useState(DEFAULT_SET['ベンチプレス'].reps);
  const [condition, setCondition] = useState<SetCondition>('通常');
  const [memoOpen, setMemoOpen] = useState(false);
  const [memoDraft, setMemoDraft] = useState('');
  const [feedback, setFeedback] = useState('');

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
      <div className="card">
        <div className="card-head">
          <h2>記録中セッション</h2>
          <span className="badge">通常</span>
        </div>
        <p className="muted">
          ダミーデータ。追加したセットはこの画面を開いている間だけ保持され、日誌・カルテにも反映されるよ。
        </p>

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

        {entry && entry.sets.length > 0 ? (
          <ul className="set-list">
            {entry.sets.map((s, i) => (
              <li key={s.id}>
                <span className="set-index">{i + 1}</span>
                <span className="set-main">
                  {formatKg(s.weightKg)}kg × {s.reps}回
                </span>
                <span className="set-meta">
                  {s.setType === 'ウォームアップ' ? 'ウォームアップ' : s.condition}
                </span>
              </li>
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
          <button type="button" className="button-primary" onClick={() => addSet(false)}>
            セットを記録
          </button>
          <button
            type="button"
            className="button-ghost"
            onClick={() => addSet(true)}
            disabled={!lastSet}
          >
            同条件でもう1セット
          </button>
        </div>
        {feedback && (
          <p className="feedback" role="status">
            {feedback}
          </p>
        )}

        <button
          type="button"
          className="memo-toggle"
          aria-expanded={memoOpen}
          onClick={() => setMemoOpen((open) => !open)}
        >
          {exercise}のメモ{memoOpen ? 'を閉じる' : 'を開く'}
        </button>
        {memoOpen && (
          <div className="memo-box">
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
          </div>
        )}
      </div>

      <div className="card">
        <h2>データの持ち出し</h2>
        <p className="muted">
          現在の状態（ダミー）をJSONで書き出す。保存先が決まるまでの移管手段として用意してあるよ。
        </p>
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

function Karte({ sessions, memos }: { sessions: Session[]; memos: ExerciseMemo[] }) {
  const [exercise, setExercise] = useState('ベンチプレス');
  const [kind, setKind] = useState<SessionKind>('normal');

  const bestRm = bestRmSet(sessions, exercise, kind);
  const bestWeight = bestWeightSet(sessions, exercise, kind);
  const trend = rmTrend(sessions, exercise, kind);
  const maxTrend = Math.max(...trend.map((p) => p.estimatedRm), 1);
  const memo = memos.find((m) => m.exerciseName === exercise);

  return (
    <section aria-label="種目カルテ">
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
      <p className="muted">
        最高記録は通常／パーソナルで分けて判定するよ。ウォームアップは候補に入らない。
      </p>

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
          <div className="trend-chart" role="img" aria-label={`${exercise}の推定1RM推移`}>
            {trend.map((point) => (
              <div key={point.date} className="trend-bar-wrap">
                <span className="trend-value">{point.estimatedRm.toFixed(0)}</span>
                <div
                  className="trend-bar"
                  style={{ height: `${Math.max((point.estimatedRm / maxTrend) * 100, 6)}%` }}
                />
                <span className="trend-label">{formatDate(point.date)}</span>
              </div>
            ))}
          </div>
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

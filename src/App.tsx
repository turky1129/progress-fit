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
  ExerciseMemo,
  MuscleGroup,
  Session,
  SessionKind,
  SetCondition,
} from './domain/types';
import { MUSCLE_GROUPS, SESSION_KIND_LABEL } from './domain/types';
import {
  DEFAULT_SET,
  EXERCISE_MUSCLE_GROUPS,
  EXERCISE_NAMES,
  RECORDING_SESSION_ID,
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
  const [recording, setRecording] = useState(false);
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
                />
              )}
              {tab === 'journal' && (
                <Journal sessions={sessions} memos={memos} onUpdateTime={updateSessionTime} />
              )}
              {tab === 'body' && <BodyComposition />}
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

function heatOpacity(count: number): number {
  if (count <= 0) return 0;
  if (count === 1) return 0.45;
  if (count === 2) return 0.72;
  return 0.95;
}

function BodyFigure({
  side,
  counts,
}: {
  side: 'front' | 'back';
  counts: Record<MuscleGroup, number>;
}) {
  const heat = (group: MuscleGroup) => ({
    fill: '#e0442e',
    opacity: heatOpacity(counts[group]),
    style:
      counts[group] > 0
        ? { filter: 'drop-shadow(0 0 5px rgba(224, 68, 46, 0.65))' }
        : undefined,
  });
  const base = {
    fill: 'var(--surface-2)',
    stroke: 'var(--hairline)',
    strokeWidth: 0.8,
  };
  const skin = {
    fill: 'var(--ink-muted)',
    opacity: 0.5,
    stroke: 'var(--hairline)',
    strokeWidth: 0.8,
  };
  // 脚は前面・背面共通（太もも＋ふくらはぎ）
  const legs = (
    <>
      <path d="M72 150 Q84 144 96 150 L94 216 Q84 224 75 216 Z" {...base} />
      <path d="M104 150 Q116 144 128 150 L125 216 Q116 224 106 216 Z" {...base} />
      <path d="M72 150 Q84 144 96 150 L94 216 Q84 224 75 216 Z" {...heat('脚')} />
      <path d="M104 150 Q116 144 128 150 L125 216 Q116 224 106 216 Z" {...heat('脚')} />
      <path d="M76 220 Q85 214 93 220 L91 272 Q84 278 78 272 Z" {...base} />
      <path d="M107 220 Q115 214 124 220 L122 272 Q116 278 109 272 Z" {...base} />
      <path d="M76 220 Q85 214 93 220 L91 272 Q84 278 78 272 Z" {...heat('脚')} />
      <path d="M107 220 Q115 214 124 220 L122 272 Q116 278 109 272 Z" {...heat('脚')} />
    </>
  );
  return (
    <figure className="body-figure">
      <svg
        viewBox="0 0 200 300"
        role="img"
        aria-label={side === 'front' ? '前面の部位ヒートマップ' : '背面の部位ヒートマップ'}
      >
        {/* 頭・首 */}
        <ellipse cx="100" cy="28" rx="16" ry="19" {...skin} />
        <path d="M92 44 h16 l3 14 h-22 Z" {...skin} />
        {/* 腕（上腕＋前腕、体側に沿わせる） */}
        <path d="M64 58 Q48 62 44 84 L40 128 Q46 136 54 132 L62 96 Z" {...base} />
        <path d="M136 58 Q152 62 156 84 L160 128 Q154 136 146 132 L138 96 Z" {...base} />
        <path d="M64 58 Q48 62 44 84 L40 128 Q46 136 54 132 L62 96 Z" {...heat('腕')} />
        <path d="M136 58 Q152 62 156 84 L160 128 Q154 136 146 132 L138 96 Z" {...heat('腕')} />
        <path d="M41 130 Q48 126 54 132 L52 176 Q46 182 41 176 Z" {...base} />
        <path d="M159 130 Q152 126 146 132 L148 176 Q154 182 159 176 Z" {...base} />
        {/* 胴体（肩幅→くびれ→骨盤） */}
        <path
          d="M66 56 Q100 46 134 56 Q130 96 124 122 Q122 142 128 154 Q100 164 72 154 Q78 142 76 122 Q70 96 66 56 Z"
          {...base}
        />
        {/* 肩（三角筋） */}
        <path d="M66 54 Q50 56 46 74 Q56 84 68 78 Q72 64 66 54 Z" {...base} />
        <path d="M134 54 Q150 56 154 74 Q144 84 132 78 Q128 64 134 54 Z" {...base} />
        <path d="M66 54 Q50 56 46 74 Q56 84 68 78 Q72 64 66 54 Z" {...heat('肩')} />
        <path d="M134 54 Q150 56 154 74 Q144 84 132 78 Q128 64 134 54 Z" {...heat('肩')} />
        {side === 'front' ? (
          <>
            {/* 胸（大胸筋） */}
            <path d="M98 66 Q82 60 72 72 Q74 90 88 94 Q97 92 98 84 Z" {...heat('胸')} />
            <path d="M102 66 Q118 60 128 72 Q126 90 112 94 Q103 92 102 84 Z" {...heat('胸')} />
            {/* 腹（腹直筋） */}
            <path d="M88 100 Q100 96 112 100 L110 142 Q100 147 90 142 Z" {...heat('腹')} />
            {legs}
          </>
        ) : (
          <>
            {/* 背中（僧帽筋＋広背筋） */}
            <path d="M100 54 L126 66 Q122 104 112 130 Q100 138 88 130 Q78 104 74 66 Z" {...heat('背中')} />
            {/* 臀部 */}
            <path d="M74 140 Q86 132 98 140 L96 158 Q84 163 76 156 Z" {...base} />
            <path d="M126 140 Q114 132 102 140 L104 158 Q116 163 124 156 Z" {...base} />
            <path d="M74 140 Q86 132 98 140 L96 158 Q84 163 76 156 Z" {...heat('脚')} />
            <path d="M126 140 Q114 132 102 140 L104 158 Q116 163 124 156 Z" {...heat('脚')} />
            {legs}
          </>
        )}
      </svg>
      <figcaption>{side === 'front' ? '前面' : '背面'}</figcaption>
    </figure>
  );
}

function MuscleHeatmap({ sessions }: { sessions: Session[] }) {
  const muscle = useMemo(
    () => muscleGroupSessions(sessions, EXERCISE_MUSCLE_GROUPS),
    [sessions],
  );
  return (
    <div className="card heatmap-card">
      <p className="hero-label">
        過去7日の部位（{formatDate(muscle.from)}〜{formatDate(muscle.to)}）
      </p>
      <div className="heatmap-row">
        <div className="body-map">
          <BodyFigure side="front" counts={muscle.counts} />
          <BodyFigure side="back" counts={muscle.counts} />
          <div className="scan-line" aria-hidden="true" />
        </div>
        <ul className="muscle-counts">
          {MUSCLE_GROUPS.map((group) => (
            <li
              key={group}
              className={muscle.counts[group] > 0 ? '' : 'muscle-count-zero'}
            >
              <span>{group}</span>
              <strong
                style={
                  muscle.counts[group] > 0
                    ? { color: heatColor(muscle.counts[group]) }
                    : undefined
                }
              >
                {muscle.counts[group]}回
              </strong>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function WeeklyCalendar({ sessions }: { sessions: Session[] }) {
  const latest = sessions.reduce((max, s) => (s.date > max ? s.date : max), '');
  const base = new Date(`${latest}T00:00:00`);
  const monday = new Date(base);
  monday.setDate(base.getDate() - ((base.getDay() + 6) % 7));
  const trained = new Set(sessions.map((s) => s.date));
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate(),
    ).padStart(2, '0')}`;
    return { label: ['月', '火', '水', '木', '金', '土', '日'][i], iso };
  });
  return (
    <div className="card week-card" aria-label="週間カレンダー">
      {days.map((day) => (
        <div
          key={day.iso}
          className={day.iso === latest ? 'week-day week-day-today' : 'week-day'}
        >
          <span>{day.label}</span>
          <span className="week-dot">
            {day.iso === latest ? '◎' : trained.has(day.iso) ? '●' : '○'}
          </span>
        </div>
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

function BodyComposition() {
  return (
    <section aria-label="体組成">
      <div className="card">
        <h2>体組成</h2>
        <p className="muted">体組成記録との合体でここに入る予定だよ。</p>
      </div>
    </section>
  );
}

function Home({
  sessions,
  onStart,
  onOpenJournal,
}: {
  sessions: Session[];
  onStart: () => void;
  onOpenJournal: () => void;
}) {
  return (
    <section aria-label="ホーム" className="home">
      <MuscleHeatmap sessions={sessions} />
      <WeeklyCalendar sessions={sessions} />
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
}: {
  sessions: Session[];
  memos: ExerciseMemo[];
  onUpdateTime: UpdateSessionTime;
}) {
  const sorted = [...sessions].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section aria-label="トレーニング日誌">
      <Karte sessions={sessions} memos={memos} />

      <h2 className="section-title">セッション</h2>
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

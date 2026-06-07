import { motion } from 'framer-motion'
import { CHAPTERS, APP_NAME, type ChapterDef } from '../constants'
import {
  useGameActions,
  useUnlockedChapters,
  useChapterScores,
} from '../store/gameStore'
import { buildOptimalAssignment } from '../engine/codec'
import type { PuzzleState } from '../store/gameStore'

export default function ChapterMap() {
  const actions = useGameActions()
  const unlocked = useUnlockedChapters()
  const scores = useChapterScores()

  function startChapter(ch: ChapterDef) {
    const assignment = buildOptimalAssignment(ch.bottles, ch.mice, ch.rounds)
    // Pick a random poisoned bottle
    const poisonedBottle = Math.floor(Math.random() * ch.bottles)

    const puzzle: PuzzleState = {
      chapterId: ch.id,
      mode: ch.mode,
      mice: ch.mice,
      rounds: ch.rounds,
      bottles: ch.bottles,
      poisonedBottle,
      assignment,
      reactions: new Map(),
      phase: 'idle',
      selectedBottle: null,
      startTime: Date.now(),
      streak: scores[ch.id]?.bestStreak ?? 0,
    }
    actions.startPuzzle(puzzle)
  }

  return (
    <div className="flex flex-col h-full bg-cellar-950">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-6 pb-4">
        <h1 className="font-display text-2xl text-cellar-100">{APP_NAME}</h1>
        <button
          className="text-2xl touch-manipulation"
          onClick={() => actions.goTo('settings')}
          aria-label="Settings"
        >
          ⚙️
        </button>
      </div>

      <p className="px-5 pb-4 font-body text-cellar-400 text-sm">
        Find the poisoned bottle before the feast begins.
      </p>

      {/* Chapter list */}
      <div className="flex-1 overflow-y-auto px-4 flex flex-col gap-3 pb-6">
        {CHAPTERS.map((ch, idx) => {
          const isUnlocked = unlocked.includes(ch.id)
          const score = scores[ch.id]

          return (
            <motion.button
              key={ch.id}
              disabled={!isUnlocked}
              className={`card text-left flex flex-col gap-1 active:scale-[0.98] transition-transform touch-manipulation
                ${!isUnlocked ? 'opacity-40' : ''}`}
              whileTap={isUnlocked ? { scale: 0.97 } : undefined}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: isUnlocked ? 1 : 0.4, y: 0, transition: { delay: idx * 0.06 } }}
              onClick={() => isUnlocked && startChapter(ch)}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-cellar-100 text-base">
                  {isUnlocked ? '' : '🔒 '}Ch {ch.id}: {ch.title}
                </span>
                <span className="text-[10px] bg-cellar-700 rounded-full px-2 py-0.5 text-cellar-400 uppercase tracking-wide">
                  {ch.mode}
                </span>
              </div>
              <p className="font-body text-cellar-400 text-xs">{ch.subtitle}</p>

              {score?.completed && (
                <div className="flex gap-3 mt-1 text-xs text-wine-300 font-body">
                  <span>⭐ Best: {(score.bestTime / 1000).toFixed(1)}s</span>
                  <span>🔥 Streak: {score.bestStreak}</span>
                </div>
              )}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

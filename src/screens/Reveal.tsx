import { motion } from 'framer-motion'
import { usePuzzle, useGameActions, useChapterScores } from '../store/gameStore'
import BinaryReadout from '../components/BinaryReadout'
import BottleGrid from '../components/BottleGrid'
import { CHAPTERS } from '../constants'

export default function Reveal() {
  const puzzle = usePuzzle()
  const actions = useGameActions()
  const scores = useChapterScores()

  if (!puzzle) return null

  const chapter = CHAPTERS.find(c => c.id === puzzle.chapterId)
  const score = scores[puzzle.chapterId]
  const isGotcha = chapter?.isGotcha && puzzle.poisonedBottle === 0

  function playAgain() {
    actions.clearPuzzle()
    actions.goTo('chapter-map')
  }

  return (
    <div className="flex flex-col h-full bg-cellar-950 p-4 gap-4 overflow-y-auto">
      <motion.h2
        className="font-display text-2xl text-cellar-100 text-center mt-4"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {isGotcha ? '🤫 The Silent Bottle' : '🎉 Feast Saved!'}
      </motion.h2>

      {isGotcha && (
        <motion.div
          className="card text-center"
          initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.3 } }}
        >
          <p className="font-body text-cellar-300 text-sm leading-relaxed">
            No mouse reacted because bottle #0's binary representation is 000…
            — every bit is 0, so no mouse ever drinks it. Silence IS the answer.
          </p>
        </motion.div>
      )}

      {/* Binary readout */}
      <BinaryReadout
        mice={puzzle.mice}
        reactions={puzzle.reactions}
        rounds={puzzle.rounds}
        poisonedBottle={puzzle.poisonedBottle}
      />

      {/* Bottle grid showing the culprit */}
      <BottleGrid
        bottles={puzzle.bottles}
        selected={puzzle.poisonedBottle}
        poisoned={puzzle.poisonedBottle}
        disabled
      />

      {/* Score */}
      {score && (
        <motion.div
          className="card flex flex-row gap-6 justify-center"
          initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 1 } }}
        >
          <div className="flex flex-col items-center">
            <span className="text-2xl">⭐</span>
            <span className="font-display text-cellar-100 text-base">{(score.bestTime / 1000).toFixed(1)}s</span>
            <span className="font-body text-cellar-500 text-xs">Best time</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-2xl">🔥</span>
            <span className="font-display text-cellar-100 text-base">{score.bestStreak}</span>
            <span className="font-body text-cellar-500 text-xs">Streak</span>
          </div>
        </motion.div>
      )}

      {/* Chapter unlocked notice */}
      {CHAPTERS.find(c => c.id === puzzle.chapterId + 1) && (
        <motion.p
          className="text-cellar-400 text-xs text-center font-body"
          initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 1.2 } }}
        >
          🔓 Chapter {puzzle.chapterId + 1} unlocked
        </motion.p>
      )}

      <div className="flex gap-3 pb-4">
        <button className="btn-secondary flex-1" onClick={playAgain}>Chapter Map</button>
        <button className="btn-primary flex-1" onClick={() => {
          // Replay same chapter with new random bottle
          actions.clearPuzzle()
          actions.goTo('chapter-map')
        }}>
          Play Again
        </button>
      </div>
    </div>
  )
}

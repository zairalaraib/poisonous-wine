import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { usePuzzle, useGameActions, useSettings } from '../store/gameStore'
import { simulateReactions } from '../engine/codec'
import BottleGrid from '../components/BottleGrid'
import MouseRow from '../components/MouseRow'
import CountdownTimer from '../components/CountdownTimer'
import VignetteCard from '../components/VignetteCard'
import { CHAPTERS } from '../constants'

type LocalPhase = 'vignette' | 'tutorial-hint' | 'drinking' | 'waiting' | 'guess' | 'done'

export default function DecodeMode() {
  const puzzle = usePuzzle()
  const actions = useGameActions()
  const settings = useSettings()
  const [localPhase, setLocalPhase] = useState<LocalPhase>('vignette')
  const [reactions, setReactions] = useState<Map<number, number>>(new Map())
  const [selected, setSelected] = useState<number | null>(null)
  const [correct, setCorrect] = useState<boolean | null>(null)
  const [elapsed, setElapsed] = useState(0)

  const chapter = puzzle ? CHAPTERS.find(c => c.id === puzzle.chapterId) : null

  useEffect(() => {
    if (!puzzle) return
    setReactions(new Map())
    setSelected(null)
    setCorrect(null)
  }, [puzzle])

  useEffect(() => {
    if (localPhase !== 'guess') return
    const start = Date.now()
    const id = setInterval(() => setElapsed(Date.now() - start), 100)
    return () => clearInterval(id)
  }, [localPhase])

  if (!puzzle || !chapter) return null

  function beginTest() {
    if (!puzzle) return
    setLocalPhase('drinking')
    const delay = settings.reducedMotion ? 200 : 1200
    setTimeout(() => setLocalPhase('waiting'), delay)
  }

  function onWaitComplete() {
    if (!puzzle) return
    const r = simulateReactions(puzzle.poisonedBottle, puzzle.assignment, puzzle.mice)
    setReactions(r)
    setLocalPhase('guess')
  }

  function handleTap(bottle: number) {
    if (localPhase !== 'guess' || !puzzle) return
    setSelected(bottle)
    const isCorrect = bottle === puzzle.poisonedBottle
    setCorrect(isCorrect)

    if (isCorrect) {
      const time = elapsed
      actions.saveScore(puzzle.chapterId, time, (puzzle.streak || 0) + 1)
      actions.unlockChapter(puzzle.chapterId + 1)
      actions.updatePuzzle({ reactions, phase: 'reveal', selectedBottle: bottle })
      setTimeout(() => actions.goTo('reveal'), 600)
    }
  }

  // Tutorial hint: show which mice drink which bottles
  const hintText = chapter.tutorialHints && localPhase === 'tutorial-hint'
    ? `Mouse 1 drinks odd-numbered bottles. Mouse 2 drinks bottles 2,3,6,7. Mouse 3 drinks bottles 4–7. The pattern is binary!`
    : null

  return (
    <div className="flex flex-col h-full bg-cellar-950">
      {localPhase === 'vignette' && (
        <VignetteCard
          title={chapter.title}
          text={chapter.vignette}
          onContinue={() => setLocalPhase(chapter.tutorialHints ? 'tutorial-hint' : 'drinking')}
          continueLabel="Proceed to cellar"
        />
      )}

      {localPhase === 'tutorial-hint' && (
        <div className="flex flex-col h-full p-6 gap-4">
          <h2 className="font-display text-xl text-cellar-100 text-center">The Assignment</h2>
          <div className="card flex-1 flex flex-col gap-3 overflow-y-auto">
            <p className="font-body text-cellar-300 text-sm leading-relaxed">
              Each mouse is assigned to specific bottles based on binary. Bottle #5 = 101 in binary — so Mouse 1 (bit 0) and Mouse 3 (bit 2) drink from it.
            </p>
            {Array.from({ length: puzzle.mice }, (_, m) => {
              const myBottles = Object.entries(puzzle.assignment)
                .filter(([, drinks]) => drinks.some((d: { mouse: number; round: number }) => d.mouse === m && d.round === 1))
                .map(([b]) => `#${b}`)
              return (
                <div key={m} className="flex items-start gap-2">
                  <span className="text-xl">🐭</span>
                  <div>
                    <p className="text-cellar-300 text-xs font-body font-bold">Mouse {m + 1}</p>
                    <p className="text-cellar-400 text-xs font-body">{myBottles.join(', ')}</p>
                  </div>
                </div>
              )
            })}
          </div>
          <button className="btn-primary" onClick={beginTest}>Run the test</button>
        </div>
      )}

      {(localPhase === 'drinking' || localPhase === 'waiting' || localPhase === 'guess') && (
        <div className="flex flex-col h-full p-4 gap-4">
          {/* Header */}
          <div className="flex items-center gap-2">
            <button className="text-cellar-500 text-sm" onClick={() => actions.goTo('chapter-map')}>← Back</button>
            <h2 className="font-display text-lg text-cellar-100 flex-1 text-center">Ch {chapter.id}: {chapter.title}</h2>
          </div>

          {/* Mice */}
          <div className="card">
            <MouseRow
              mice={puzzle.mice}
              reactions={reactions}
              phase={localPhase}
              rounds={puzzle.rounds}
            />
          </div>

          {/* Countdown */}
          {localPhase === 'waiting' && (
            <CountdownTimer
              durationMs={2000}
              onComplete={onWaitComplete}
              label="The mice are reacting…"
            />
          )}

          {/* Instruction */}
          {localPhase === 'guess' && (
            <motion.p
              className="font-body text-cellar-300 text-sm text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {chapter.isGotcha && reactions.size === 0
                ? '💡 No mouse reacted… think carefully!'
                : 'Tap the poisoned bottle!'}
            </motion.p>
          )}

          {/* Correct / wrong feedback */}
          {correct === false && (
            <motion.p
              className="text-wine-300 text-center font-body text-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            >
              Not quite — look at the mice that fainted. Try again!
            </motion.p>
          )}

          {/* Bottle grid */}
          <div className="flex-1 overflow-y-auto">
            <BottleGrid
              bottles={puzzle.bottles}
              selected={selected}
              onTap={handleTap}
              disabled={localPhase !== 'guess'}
            />
          </div>

          {/* Elapsed */}
          {localPhase === 'guess' && (
            <p className="text-cellar-600 text-xs text-center font-body">
              {(elapsed / 1000).toFixed(1)}s
            </p>
          )}
        </div>
      )}
    </div>
  )
}

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { usePuzzle, useGameActions, useSettings } from '../store/gameStore'
import {
  buildOptimalAssignment,
  simulateReactions,
  verifyAssignment,
  type DrinkAssignment,
} from '../engine/codec'
import BottleGrid from '../components/BottleGrid'
import MouseRow from '../components/MouseRow'
import CountdownTimer from '../components/CountdownTimer'
import VignetteCard from '../components/VignetteCard'
import { CHAPTERS } from '../constants'

type LocalPhase = 'vignette' | 'assign' | 'drinking' | 'waiting' | 'done'

function buildEmptyAssignment(bottles: number): DrinkAssignment {
  const a: DrinkAssignment = {}
  for (let i = 0; i < bottles; i++) a[i] = []
  return a
}

export default function StrategistMode() {
  const puzzle = usePuzzle()
  const actions = useGameActions()
  const settings = useSettings()
  const [localPhase, setLocalPhase] = useState<LocalPhase>('vignette')
  const [playerAssignment, setPlayerAssignment] = useState<DrinkAssignment>({})
  const [selectedMouse, setSelectedMouse] = useState<number | null>(null)
  const [selectedRound, setSelectedRound] = useState<number>(1)
  const [reactions, setReactions] = useState<Map<number, number>>(new Map())
  const [verifyResult, setVerifyResult] = useState<{ valid: boolean; msg: string } | null>(null)

  const chapter = puzzle ? CHAPTERS.find(c => c.id === puzzle.chapterId) : null

  if (!puzzle || !chapter) return null

  function initAssignment() {
    setPlayerAssignment(buildEmptyAssignment(puzzle!.bottles))
    setLocalPhase('assign')
  }

  function toggleBottle(bottleIndex: number) {
    if (selectedMouse === null) return
    const mouse = selectedMouse
    const round = selectedRound

    setPlayerAssignment(prev => {
      const current = [...(prev[bottleIndex] ?? [])]
      const existingIdx = current.findIndex(d => d.mouse === mouse)
      if (existingIdx >= 0) {
        // If same round → remove; if different → update
        if (current[existingIdx].round === round) {
          current.splice(existingIdx, 1)
        } else {
          current[existingIdx] = { mouse, round }
        }
      } else {
        current.push({ mouse, round })
      }
      return { ...prev, [bottleIndex]: current }
    })
  }

  function runTest() {
    const valid = verifyAssignment(playerAssignment, puzzle!.bottles, puzzle!.mice, puzzle!.rounds)
    if (!valid) {
      const optimal = buildOptimalAssignment(puzzle!.bottles, puzzle!.mice, puzzle!.rounds)
      setVerifyResult({
        valid: false,
        msg: `Your assignment can't uniquely identify all bottles — two or more bottles would produce the same pattern. Binary (base-${puzzle!.rounds + 1}) encoding assigns each bottle a unique digit signature. Try mimicking that pattern!`,
      })
      return
    }
    setVerifyResult({ valid: true, msg: 'Your assignment is correct! Running the test…' })
    setLocalPhase('drinking')
    const delay = settings.reducedMotion ? 200 : 1200
    setTimeout(() => setLocalPhase('waiting'), delay)
  }

  function onWaitComplete() {
    const r = simulateReactions(puzzle!.poisonedBottle, playerAssignment, puzzle!.mice)
    setReactions(r)
    actions.updatePuzzle({ reactions: r, phase: 'reveal', assignment: playerAssignment })
    actions.saveScore(puzzle!.chapterId, Date.now() - puzzle!.startTime, 1)
    actions.unlockChapter(puzzle!.chapterId + 1)
    setTimeout(() => actions.goTo('reveal'), 400)
  }

  // Which bottles does the selected mouse drink this round?
  const highlightedBottles: Set<number> = selectedMouse !== null
    ? new Set(
        Object.entries(playerAssignment)
          .filter(([, drinks]) => drinks.some((d: { mouse: number; round: number }) => d.mouse === selectedMouse && d.round === selectedRound))
          .map(([b]) => Number(b))
      )
    : new Set()

  return (
    <div className="flex flex-col h-full bg-cellar-950">
      {localPhase === 'vignette' && (
        <VignetteCard
          title={chapter.title}
          text={chapter.vignette}
          onContinue={initAssignment}
          continueLabel="Design the test"
        />
      )}

      {localPhase === 'assign' && (
        <div className="flex flex-col h-full p-4 gap-3">
          {/* Header */}
          <div className="flex items-center gap-2">
            <button className="text-cellar-500 text-sm" onClick={() => actions.goTo('chapter-map')}>← Back</button>
            <h2 className="font-display text-base text-cellar-100 flex-1 text-center">Assign the mice</h2>
          </div>

          {/* Mouse selector */}
          <div className="card flex flex-col gap-2">
            <p className="font-body text-cellar-400 text-xs text-center">
              Select a mouse (and round if multi-round), then tap bottles to assign
            </p>
            <div className="flex gap-2 justify-center flex-wrap">
              {Array.from({ length: puzzle.mice }, (_, m) => (
                <button
                  key={m}
                  className={`px-3 py-1.5 rounded-xl font-body text-sm border-2 transition-colors touch-manipulation
                    ${selectedMouse === m ? 'bg-wine-700 border-wine-300 text-parchment' : 'bg-cellar-800 border-cellar-600 text-cellar-300'}`}
                  onClick={() => setSelectedMouse(m === selectedMouse ? null : m)}
                >
                  🐭 {m + 1}
                </button>
              ))}
            </div>

            {puzzle.rounds > 1 && (
              <div className="flex gap-2 justify-center">
                {Array.from({ length: puzzle.rounds }, (_, r) => (
                  <button
                    key={r + 1}
                    className={`px-3 py-1 rounded-lg font-body text-xs border transition-colors touch-manipulation
                      ${selectedRound === r + 1 ? 'bg-cellar-500 border-cellar-300' : 'bg-cellar-800 border-cellar-600 text-cellar-400'}`}
                    onClick={() => setSelectedRound(r + 1)}
                  >
                    Round {r + 1}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Feedback */}
          <AnimatePresence>
            {verifyResult && (
              <motion.div
                className={`card text-sm font-body leading-relaxed ${verifyResult.valid ? 'text-cellar-200' : 'text-wine-300'}`}
                initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              >
                {verifyResult.msg}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottle grid */}
          <div className="flex-1 overflow-y-auto">
            <BottleGrid
              bottles={puzzle.bottles}
              selected={null}
              highlighted={highlightedBottles}
              onTap={toggleBottle}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button className="btn-secondary flex-1" onClick={() => {
              setPlayerAssignment(buildEmptyAssignment(puzzle.bottles))
              setVerifyResult(null)
            }}>
              Clear
            </button>
            <button className="btn-primary flex-1" onClick={runTest}>
              Run Test
            </button>
          </div>
        </div>
      )}

      {(localPhase === 'drinking' || localPhase === 'waiting') && (
        <div className="flex flex-col h-full p-4 gap-4 justify-center">
          <div className="card">
            <MouseRow
              mice={puzzle.mice}
              reactions={reactions}
              phase={localPhase}
              rounds={puzzle.rounds}
            />
          </div>
          {localPhase === 'waiting' && (
            <CountdownTimer
              durationMs={2000}
              onComplete={onWaitComplete}
              label="The test is running…"
            />
          )}
        </div>
      )}
    </div>
  )
}

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameActions, useSettings } from '../store/gameStore'

const STEPS = [
  {
    title: 'The Poisoned Wine',
    body: 'One of the king\'s bottles is poisoned. You must find it before the feast — using only tasting-mice.',
    visual: 'intro',
  },
  {
    title: 'Numbers Have Bits',
    body: 'Every bottle has a number. That number, written in binary, is made of 1s and 0s — called bits.',
    visual: 'bits',
  },
  {
    title: 'One Mouse, One Bit',
    body: 'Each mouse guards one bit. Mouse 1 → bit 0, Mouse 2 → bit 1, Mouse 3 → bit 2. A mouse drinks from every bottle whose bit is 1.',
    visual: 'mice',
  },
  {
    title: 'The Reveal',
    body: 'After the wait, the mice that fainted tell you which bits are 1. Read the pattern — that\'s the bottle number.',
    visual: 'reveal',
  },
]

function IntroVisual() {
  return (
    <div className="flex gap-3 justify-center text-4xl py-4">
      {'🍷🍷🍷🍷🍷🍷🍷🍷'.split('').map((e, i) => (
        <motion.span key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>{e}</motion.span>
      ))}
    </div>
  )
}

function BitsVisual() {
  const [lit, setLit] = useState<Set<number>>(new Set())
  const bottleNum = 5 // 101 in binary
  const bits = [1, 0, 1]

  return (
    <div className="flex flex-col items-center gap-4 py-2">
      <div className="flex items-center gap-3">
        <span className="text-4xl">🍷</span>
        <span className="font-display text-2xl text-parchment">#{bottleNum}</span>
        <span className="font-body text-cellar-400 text-lg">= 101₂</span>
      </div>
      <div className="flex gap-3">
        {bits.map((b, i) => (
          <motion.button
            key={i}
            className={`w-12 h-14 rounded-xl font-display text-2xl font-bold border-2 flex flex-col items-center justify-center gap-0.5
              ${lit.has(i) || b === 1 ? 'bg-wine-700 border-wine-300 text-parchment' : 'bg-cellar-800 border-cellar-600 text-cellar-500'}`}
            whileTap={{ scale: 0.9 }}
            onTap={() => setLit(s => { const n = new Set(s); n.has(i) ? n.delete(i) : n.add(i); return n })}
            animate={b === 1 ? { scale: [1, 1.1, 1] } : {}}
            transition={{ delay: i * 0.2 + 0.5, duration: 0.4 }}
          >
            {b}
            <span className="text-[9px] text-cellar-400">bit {2-i}</span>
          </motion.button>
        ))}
      </div>
      <p className="text-cellar-400 text-xs">4 + 0 + 1 = 5 ✓</p>
    </div>
  )
}

function MiceVisual() {
  return (
    <div className="flex flex-col gap-2 py-2">
      {[
        { mouse: 1, bit: 0, drinks: [1,3,5,7] },
        { mouse: 2, bit: 1, drinks: [2,3,6,7] },
        { mouse: 3, bit: 2, drinks: [4,5,6,7] },
      ].map(({ mouse, bit, drinks }) => (
        <div key={mouse} className="flex items-center gap-2">
          <span className="text-xl">🐭</span>
          <span className="text-cellar-300 text-xs font-body w-16">Mouse {mouse}</span>
          <div className="flex gap-1 flex-wrap">
            {drinks.map(b => (
              <span key={b} className="text-[10px] bg-cellar-700 rounded px-1 py-0.5 text-cellar-300">#{b}</span>
            ))}
          </div>
          <span className="text-[9px] text-wine-300 ml-auto">bit {bit}</span>
        </div>
      ))}
    </div>
  )
}

function RevealVisual() {
  const [shown, setShown] = useState(false)
  return (
    <div className="flex flex-col items-center gap-3 py-2">
      <div className="flex gap-4 text-3xl">
        <motion.span animate={shown ? { rotate: 15 } : {}} transition={{ type: 'spring' }}>🐭</motion.span>
        <span className="text-cellar-600 text-2xl self-center">💤</span>
        <span>🐭</span>
        <motion.span animate={shown ? { rotate: 15 } : {}} transition={{ type: 'spring', delay: 0.1 }}>🐭</motion.span>
      </div>
      <p className="text-cellar-400 text-xs">Mouse 1 & 3 fainted → bits 0 and 2 are 1</p>
      <motion.div
        className="flex gap-2"
        animate={shown ? { opacity: 1 } : { opacity: 0.3 }}
      >
        {[1,0,1].map((b,i) => (
          <div key={i} className={`w-10 h-12 rounded-xl flex items-center justify-center font-display text-xl font-bold border-2
            ${b ? 'bg-wine-700 border-wine-300 text-parchment' : 'bg-cellar-800 border-cellar-600 text-cellar-500'}`}>
            {b}
          </div>
        ))}
      </motion.div>
      <button className="text-cellar-400 text-xs underline" onClick={() => setShown(s => !s)}>
        {shown ? 'Reset' : 'Tap to reveal'}
      </button>
      {shown && <p className="text-wine-300 font-display">Bottle #5 🍷</p>}
    </div>
  )
}

export default function Onboarding() {
  const [step, setStep] = useState(0)
  const actions = useGameActions()
  const settings = useSettings()

  function finish() {
    actions.updateSettings({ onboardingDone: true })
    actions.goTo('chapter-map')
  }

  const isLast = step === STEPS.length - 1
  const s = STEPS[step]

  return (
    <div className="flex flex-col h-full bg-cellar-950">
      {/* Skip */}
      <div className="flex justify-end p-4">
        <button className="text-cellar-500 text-sm" onClick={finish}>Skip</button>
      </div>

      {/* Step indicator */}
      <div className="flex gap-2 justify-center">
        {STEPS.map((_, i) => (
          <div key={i} className={`w-2 h-2 rounded-full transition-colors ${i === step ? 'bg-wine-500' : 'bg-cellar-700'}`} />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          className="flex flex-col flex-1 px-6 pt-8 gap-4"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0, transition: { duration: 0.28 } }}
          exit={{ opacity: 0, x: -20, transition: { duration: 0.18 } }}
        >
          <h2 className="font-display text-2xl text-cellar-100 text-center">{s.title}</h2>
          <p className="font-body text-cellar-300 text-center leading-relaxed">{s.body}</p>

          <div className="card flex-1 flex items-center justify-center">
            {s.visual === 'intro' && <IntroVisual />}
            {s.visual === 'bits' && <BitsVisual />}
            {s.visual === 'mice' && <MiceVisual />}
            {s.visual === 'reveal' && <RevealVisual />}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="p-6 flex gap-3">
        {step > 0 && (
          <button className="btn-secondary flex-1" onClick={() => setStep(s => s - 1)}>Back</button>
        )}
        <button className="btn-primary flex-1" onClick={isLast ? finish : () => setStep(s => s + 1)}>
          {isLast ? 'Start Playing' : 'Next'}
        </button>
      </div>
    </div>
  )
}

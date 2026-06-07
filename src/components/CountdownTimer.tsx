import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useSettings } from '../store/gameStore'

interface Props {
  durationMs: number
  onComplete: () => void
  label?: string
}

export default function CountdownTimer({ durationMs, onComplete, label = 'Waiting…' }: Props) {
  const { reducedMotion } = useSettings()
  const [remaining, setRemaining] = useState(durationMs)

  useEffect(() => {
    if (reducedMotion) {
      const t = setTimeout(onComplete, 400)
      return () => clearTimeout(t)
    }
    const interval = setInterval(() => {
      setRemaining((r) => {
        if (r <= 100) {
          clearInterval(interval)
          onComplete()
          return 0
        }
        return r - 100
      })
    }, 100)
    return () => clearInterval(interval)
  }, [durationMs, onComplete, reducedMotion])

  const pct = remaining / durationMs

  return (
    <div className="flex flex-col items-center gap-3">
      <p className="font-body text-cellar-400 text-sm">{label}</p>
      <div className="w-full h-2 bg-cellar-800 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-wine-500 rounded-full"
          style={{ width: `${pct * 100}%` }}
          transition={{ duration: 0.1 }}
        />
      </div>
      <span className="font-display text-cellar-300 text-sm">
        {(remaining / 1000).toFixed(1)}s
      </span>
    </div>
  )
}

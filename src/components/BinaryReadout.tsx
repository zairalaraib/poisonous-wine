import { motion } from 'framer-motion'
import { useSettings } from '../store/gameStore'

interface Props {
  mice: number
  reactions: Map<number, number>
  rounds: number
  poisonedBottle: number
}

export default function BinaryReadout({ mice, reactions, rounds, poisonedBottle }: Props) {
  const { reducedMotion } = useSettings()
  const base = rounds + 1
  const label = base === 2 ? 'Binary decode' : `Base-${base} decode`

  // Build digit array (LSB first = mouse 0 is rightmost bit)
  const digits = Array.from({ length: mice }, (_, i) => reactions.get(i) ?? 0)

  // Build the sum expression e.g. "4 + 1 = 5" or "9 + 0 + 2 = 11"
  const terms: string[] = []
  for (let i = mice - 1; i >= 0; i--) {
    const d = digits[i]
    if (d > 0) {
      const place = Math.pow(base, i)
      terms.push(`${d}×${place}`)
    }
  }
  const sumExpr = terms.length ? terms.join(' + ') + ` = ${poisonedBottle}` : '0 (no reactions)'

  return (
    <div className="card flex flex-col gap-3">
      <p className="font-display text-cellar-300 text-sm text-center">{label}</p>

      {/* Digit cells — mouse 0 is rightmost */}
      <div className="flex flex-row-reverse gap-2 justify-center">
        {digits.map((d, i) => (
          <motion.div
            key={i}
            className="flex flex-col items-center gap-1"
            initial={reducedMotion ? {} : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reducedMotion ? 0 : i * 0.12 }}
          >
            <motion.div
              className={`w-10 h-12 rounded-xl flex items-center justify-center text-xl font-display font-bold border-2
                ${d > 0 ? 'bg-wine-700 border-wine-300 text-parchment' : 'bg-cellar-800 border-cellar-600 text-cellar-500'}`}
              animate={d > 0 && !reducedMotion ? { scale: [1, 1.15, 1] } : {}}
              transition={{ delay: i * 0.12 + 0.3, duration: 0.4 }}
            >
              {d}
            </motion.div>
            <span className="text-[9px] text-cellar-500">M{i + 1}</span>
          </motion.div>
        ))}
      </div>

      {/* Sum expression */}
      <motion.p
        className="text-center font-body text-cellar-200 text-sm"
        initial={reducedMotion ? {} : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reducedMotion ? 0 : mice * 0.12 + 0.5 }}
      >
        {sumExpr}
      </motion.p>

      <motion.p
        className="text-center font-display text-wine-300 text-lg font-bold"
        initial={reducedMotion ? {} : { opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: reducedMotion ? 0 : mice * 0.12 + 0.8, type: 'spring' }}
      >
        Bottle #{poisonedBottle} was poisoned
      </motion.p>
    </div>
  )
}

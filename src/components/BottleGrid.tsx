import { motion } from 'framer-motion'
import { useSettings } from '../store/gameStore'

interface Props {
  bottles: number
  selected: number | null
  highlighted?: Set<number>  // bottles that are "lit" during assignment or reveal
  poisoned?: number | null   // show after reveal
  onTap?: (index: number) => void
  disabled?: boolean
}

function bottleLabel(i: number) {
  return `#${i}`
}

export default function BottleGrid({
  bottles,
  selected,
  highlighted,
  poisoned,
  onTap,
  disabled,
}: Props) {
  const { reducedMotion } = useSettings()
  const cols = bottles <= 8 ? 4 : bottles <= 16 ? 4 : bottles <= 32 ? 6 : 9

  return (
    <div
      className="grid gap-2 w-full"
      style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
    >
      {Array.from({ length: bottles }, (_, i) => {
        const isSelected = selected === i
        const isHighlighted = highlighted?.has(i)
        const isPoisoned = poisoned === i

        let bg = 'bg-cellar-800 border-cellar-600'
        if (isPoisoned) bg = 'bg-wine-700 border-wine-300'
        else if (isSelected) bg = 'bg-cellar-500 border-cellar-300'
        else if (isHighlighted) bg = 'bg-cellar-600 border-cellar-400'

        return (
          <motion.button
            key={i}
            disabled={disabled}
            className={`${bg} border rounded-xl flex flex-col items-center justify-center aspect-square touch-manipulation active:scale-90 transition-colors`}
            whileTap={reducedMotion ? undefined : { scale: 0.88 }}
            animate={
              isPoisoned && !reducedMotion
                ? { scale: [1, 1.12, 1], transition: { duration: 0.5 } }
                : {}
            }
            onClick={() => onTap?.(i)}
          >
            <span className="text-base">🍷</span>
            <span className="text-[10px] text-cellar-400 font-body">{bottleLabel(i)}</span>
          </motion.button>
        )
      })}
    </div>
  )
}

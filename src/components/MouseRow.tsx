import { motion, AnimatePresence } from 'framer-motion'
import { useSettings } from '../store/gameStore'

interface Props {
  mice: number
  reactions: Map<number, number>  // mouseIndex → round reacted (1-based)
  phase: string
  rounds: number
}

const MOUSE_EMOJI = '🐭'

function ZzzBubble() {
  return (
    <motion.span
      className="absolute -top-4 -right-1 text-xs"
      initial={{ opacity: 0, y: 0 }}
      animate={{ opacity: [0, 1, 0], y: -16 }}
      transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 0.4 }}
    >
      💤
    </motion.span>
  )
}

export default function MouseRow({ mice, reactions, phase }: Props) {
  const { reducedMotion } = useSettings()
  const isDrinking = phase === 'drinking' || phase === 'waiting' || phase === 'reacting'

  return (
    <div className="flex flex-row gap-3 justify-center flex-wrap py-3">
      {Array.from({ length: mice }, (_, i) => {
        const reacted = reactions.has(i)
        const round = reactions.get(i)

        return (
          <motion.div
            key={i}
            className="relative flex flex-col items-center gap-1"
            animate={
              reacted && isDrinking && !reducedMotion
                ? { rotate: [0, -10, 5, 0] }
                : {}
            }
            transition={{ duration: 0.5 }}
          >
            <motion.span
              className="text-3xl"
              animate={
                reacted && !reducedMotion
                  ? { rotate: 15 }
                  : {}
              }
              transition={{ duration: 0.3 }}
            >
              {MOUSE_EMOJI}
            </motion.span>

            <AnimatePresence>
              {reacted && phase === 'reacting' && <ZzzBubble key="zzz" />}
            </AnimatePresence>

            <span className="text-[10px] font-body text-cellar-400">
              Mouse {i + 1}
            </span>

            {reacted && (
              <span className="text-[9px] text-wine-300 font-body">
                Rd {round}
              </span>
            )}
          </motion.div>
        )
      })}
    </div>
  )
}

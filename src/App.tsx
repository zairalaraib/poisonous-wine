import { AnimatePresence, motion } from 'framer-motion'
import { useScreen } from './store/gameStore'
import Onboarding from './screens/Onboarding'
import ChapterMap from './screens/ChapterMap'
import DecodeMode from './screens/DecodeMode'
import StrategistMode from './screens/StrategistMode'
import Reveal from './screens/Reveal'
import Settings from './screens/Settings'

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
}

export default function App() {
  const screen = useScreen()

  return (
    <div className="w-full h-full flex flex-col bg-cellar-950 overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={screen}
          className="flex-1 overflow-hidden flex flex-col"
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          {screen === 'onboarding' && <Onboarding />}
          {screen === 'chapter-map' && <ChapterMap />}
          {screen === 'decode' && <DecodeMode />}
          {screen === 'strategist' && <StrategistMode />}
          {screen === 'reveal' && <Reveal />}
          {screen === 'settings' && <Settings />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

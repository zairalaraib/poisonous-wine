import { motion } from 'framer-motion'
import { APP_NAME } from '../constants'
import { useSettings, useGameActions } from '../store/gameStore'

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-cellar-800">
      <span className="font-body text-cellar-200 text-sm">{label}</span>
      <button
        className={`w-12 h-7 rounded-full transition-colors touch-manipulation relative ${value ? 'bg-wine-500' : 'bg-cellar-700'}`}
        onClick={() => onChange(!value)}
        role="switch"
        aria-checked={value}
      >
        <motion.div
          className="absolute top-1 w-5 h-5 rounded-full bg-white shadow"
          animate={{ left: value ? '1.5rem' : '0.125rem' }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </button>
    </div>
  )
}

export default function Settings() {
  const settings = useSettings()
  const actions = useGameActions()

  return (
    <div className="flex flex-col h-full bg-cellar-950 p-6">
      <div className="flex items-center gap-2 mb-6">
        <button className="text-cellar-500 text-sm" onClick={() => actions.goTo('chapter-map')}>← Back</button>
        <h2 className="font-display text-xl text-cellar-100 flex-1 text-center">Settings</h2>
      </div>

      <div className="card flex flex-col gap-0 mb-4">
        <Toggle
          label="Sound effects"
          value={settings.sound}
          onChange={v => actions.updateSettings({ sound: v })}
        />
        <Toggle
          label="Reduce motion"
          value={settings.reducedMotion}
          onChange={v => actions.updateSettings({ reducedMotion: v })}
        />
      </div>

      <button
        className="btn-secondary w-full mb-6"
        onClick={() => {
          if (confirm('Reset all progress and scores?')) {
            actions.resetProgress()
          }
        }}
      >
        Reset Progress
      </button>

      <div className="mt-auto text-center">
        <p className="font-display text-cellar-600 text-sm">{APP_NAME}</p>
        <p className="font-body text-cellar-700 text-xs mt-1">
          No data collected · Fully offline
        </p>
        <p className="font-body text-cellar-700 text-xs mt-1">
          <a href="privacy.html" className="underline text-cellar-600">Privacy Policy</a>
        </p>
      </div>
    </div>
  )
}

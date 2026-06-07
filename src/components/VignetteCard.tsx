import { motion } from 'framer-motion'

interface Props {
  title: string
  text: string
  onContinue: () => void
  continueLabel?: string
}

export default function VignetteCard({ title, text, onContinue, continueLabel = 'Begin' }: Props) {
  return (
    <motion.div
      className="flex flex-col h-full bg-cellar-950 p-6 justify-between"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Decorative quill */}
      <div className="flex flex-col items-center gap-4 mt-10">
        <div className="text-5xl">🖋️</div>
        <h2 className="font-display text-2xl text-cellar-200 text-center leading-tight">{title}</h2>
        <div className="w-24 border-t border-cellar-600" />
        <p className="font-body text-cellar-300 text-center leading-relaxed max-w-xs">{text}</p>
      </div>

      <button className="btn-primary w-full mb-4" onClick={onContinue}>
        {continueLabel}
      </button>
    </motion.div>
  )
}

export const APP_NAME = 'Ten Mice'

export type GameMode = 'decode' | 'strategist'

export interface ChapterDef {
  id: number
  title: string
  subtitle: string
  vignette: string
  mice: number
  rounds: number
  bottles: number
  mode: GameMode
  isGotcha?: boolean // bottle #0 featured
  tutorialHints?: boolean
}

export const CHAPTERS: ChapterDef[] = [
  {
    id: 1,
    title: 'A Royal Warning',
    subtitle: 'Tutorial — 3 mice, 8 bottles',
    vignette:
      'An unsigned note slides under the cellar door: one of the eight bottles reserved for the king\'s feast is poisoned. You have three tasting-mice and one hour before the guests arrive. The head steward hands you the mice. "Figure it out," he says.',
    mice: 3,
    rounds: 1,
    bottles: 8,
    mode: 'decode',
    tutorialHints: true,
  },
  {
    id: 2,
    title: 'The Deeper Cellar',
    subtitle: '5 mice, 32 bottles',
    vignette:
      'Word spreads. A second cellar has been opened — thirty-two bottles, one tainted. Five mice are brought to you. The logic is the same, only grander. You\'ve done this before.',
    mice: 5,
    rounds: 1,
    bottles: 32,
    mode: 'decode',
  },
  {
    id: 3,
    title: 'The Empty Cup',
    subtitle: 'Bottle #0 — the silent answer',
    vignette:
      'A peculiar case: after every mouse drinks and every mouse rests peacefully, not a single Zzz is heard. The steward stares at you. You smile. "That one," you say, pointing to the very first bottle. Silence is also an answer.',
    mice: 4,
    rounds: 1,
    bottles: 16,
    mode: 'decode',
    isGotcha: true,
  },
  {
    id: 4,
    title: 'Prove Your Wisdom',
    subtitle: 'Strategist — you assign the mice',
    vignette:
      'The king\'s chief alchemist demands proof that you aren\'t guessing. "Assign the mice yourself," she says. "Show me your reasoning is sound — that no matter which bottle is poisoned, your plan finds it." This is the real test.',
    mice: 4,
    rounds: 1,
    bottles: 16,
    mode: 'strategist',
  },
  {
    id: 5,
    title: 'Two Hours of Time',
    subtitle: 'Base-3 — 3 mice, 27 bottles',
    vignette:
      'A second messenger arrives: there are twenty-seven bottles and you have two full hours — enough for two rounds of testing. Three mice. Your mind shifts. Two rounds means three possibilities per mouse: reacts now, reacts later, or never. That\'s not binary anymore.',
    mice: 3,
    rounds: 2,
    bottles: 27,
    mode: 'decode',
  },
  {
    id: 6,
    title: 'The Grand Feast',
    subtitle: 'Strategist base-3 — 4 mice, 81 bottles',
    vignette:
      'Eighty-one bottles. Four mice. Two rounds. The king himself has come to watch. Assign the mice, execute the plan, name the bottle. Your reputation — and the feast — depend on it.',
    mice: 4,
    rounds: 2,
    bottles: 81,
    mode: 'strategist',
  },
]

export const ENDLESS_CHAPTER_ID = 99

export const SCORE_DECAY_PER_SECOND = 10
export const SCORE_STREAK_BONUS = 50
export const BASE_SCORE = 1000

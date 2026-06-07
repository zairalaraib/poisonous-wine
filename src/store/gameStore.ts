import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DrinkAssignment } from '../engine/codec'
import type { GameMode } from '../constants'

// ── Types ────────────────────────────────────────────────────────────────────

export type Screen =
  | 'onboarding'
  | 'chapter-map'
  | 'decode'
  | 'strategist'
  | 'reveal'
  | 'settings'

export type PuzzlePhase =
  | 'idle'
  | 'assign'
  | 'drinking'
  | 'waiting'
  | 'reacting'
  | 'reveal'

export interface ChapterScore {
  bestTime: number
  bestStreak: number
  completed: boolean
}

export interface Settings {
  sound: boolean
  reducedMotion: boolean
  onboardingDone: boolean
}

export interface PuzzleState {
  chapterId: number
  mode: GameMode
  mice: number
  rounds: number
  bottles: number
  poisonedBottle: number
  assignment: DrinkAssignment
  reactions: Map<number, number>
  phase: PuzzlePhase
  selectedBottle: number | null
  startTime: number
  streak: number
}

// ── Store shape (single flat interface, no name collision) ────────────────────

interface GameStore {
  // persisted
  unlockedChapters: number[]
  chapterScores: Record<number, ChapterScore>
  settings: Settings
  // transient
  screen: Screen
  puzzle: PuzzleState | null
  // actions (all merged)
  unlockChapter: (id: number) => void
  saveScore: (chapterId: number, time: number, streak: number) => void
  updateSettings: (patch: Partial<Settings>) => void
  resetProgress: () => void
  goTo: (screen: Screen) => void
  startPuzzle: (puzzle: PuzzleState) => void
  updatePuzzle: (patch: Partial<PuzzleState>) => void
  clearPuzzle: () => void
}

// ── Default settings ──────────────────────────────────────────────────────────

const DEFAULT_SETTINGS: Settings = {
  sound: true,
  reducedMotion: false,
  onboardingDone: false,
}

// ── Store ─────────────────────────────────────────────────────────────────────

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      unlockedChapters: [1],
      chapterScores: {},
      settings: DEFAULT_SETTINGS,
      screen: 'onboarding' as Screen,
      puzzle: null,

      unlockChapter: (id: number) =>
        set((s) => ({
          unlockedChapters: s.unlockedChapters.includes(id)
            ? s.unlockedChapters
            : [...s.unlockedChapters, id],
        })),

      saveScore: (chapterId: number, time: number, streak: number) =>
        set((s) => {
          const prev = s.chapterScores[chapterId]
          return {
            chapterScores: {
              ...s.chapterScores,
              [chapterId]: {
                bestTime: prev ? Math.min(prev.bestTime, time) : time,
                bestStreak: prev ? Math.max(prev.bestStreak, streak) : streak,
                completed: true,
              },
            },
          }
        }),

      updateSettings: (patch: Partial<Settings>) =>
        set((s) => ({ settings: { ...s.settings, ...patch } })),

      resetProgress: () =>
        set({
          unlockedChapters: [1],
          chapterScores: {},
          settings: DEFAULT_SETTINGS,
          screen: 'chapter-map',
        }),

      goTo: (screen: Screen) => set({ screen }),

      startPuzzle: (puzzle: PuzzleState) =>
        set({ puzzle, screen: puzzle.mode === 'decode' ? 'decode' : 'strategist' }),

      updatePuzzle: (patch: Partial<PuzzleState>) =>
        set((s) => ({
          puzzle: s.puzzle ? { ...s.puzzle, ...patch } : null,
        })),

      clearPuzzle: () => set({ puzzle: null }),
    }),
    {
      name: 'ten-mice-storage',
      partialize: (s) => ({
        unlockedChapters: s.unlockedChapters,
        chapterScores: s.chapterScores,
        settings: s.settings,
      }),
    },
  ),
)

// ── Selectors ─────────────────────────────────────────────────────────────────

export const useScreen = () => useGameStore((s) => s.screen)
export const usePuzzle = () => useGameStore((s) => s.puzzle)
export const useSettings = () => useGameStore((s) => s.settings)
export const useChapterScores = () => useGameStore((s) => s.chapterScores)
export const useUnlockedChapters = () => useGameStore((s) => s.unlockedChapters)

// Returns all action functions bundled for convenience
export const useGameActions = () =>
  useGameStore((s) => ({
    unlockChapter: s.unlockChapter,
    saveScore: s.saveScore,
    updateSettings: s.updateSettings,
    resetProgress: s.resetProgress,
    goTo: s.goTo,
    startPuzzle: s.startPuzzle,
    updatePuzzle: s.updatePuzzle,
    clearPuzzle: s.clearPuzzle,
  }))

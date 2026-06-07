import { describe, it, expect } from 'vitest'
import {
  buildOptimalAssignment,
  decodeReactions,
  simulateReactions,
  verifyAssignment,
  maxBottles,
} from './codec'

// ── helpers ──────────────────────────────────────────────────────────────────

function roundTrip(mice: number, rounds: number) {
  const bottles = maxBottles(mice, rounds)
  const assignment = buildOptimalAssignment(bottles, mice, rounds)
  expect(verifyAssignment(assignment, bottles, mice, rounds)).toBe(true)

  for (let b = 0; b < bottles; b++) {
    const reactions = simulateReactions(b, assignment, mice)
    const decoded = decodeReactions(reactions, mice, rounds)
    expect(decoded).toBe(b)
  }
}

// ── base-2 (1 round) ─────────────────────────────────────────────────────────

describe('base-2 (1 round)', () => {
  for (let n = 3; n <= 8; n++) {
    it(`round-trips all bottles, N=${n}`, () => roundTrip(n, 1))
  }

  it('bottle #0: no mouse reacts, decodes to 0', () => {
    const mice = 5, rounds = 1
    const assignment = buildOptimalAssignment(maxBottles(mice, rounds), mice, rounds)
    const reactions = simulateReactions(0, assignment, mice)
    expect(reactions.size).toBe(0)
    expect(decodeReactions(reactions, mice, rounds)).toBe(0)
  })

  it('bottle with all mice reacting is maxBottles-1', () => {
    const mice = 4, rounds = 1
    const bottles = maxBottles(mice, rounds) // 16
    const assignment = buildOptimalAssignment(bottles, mice, rounds)
    const reactions = simulateReactions(bottles - 1, assignment, mice)
    expect(reactions.size).toBe(mice)
    expect(decodeReactions(reactions, mice, rounds)).toBe(bottles - 1)
  })

  it('maxBottles is 2^N', () => {
    expect(maxBottles(3, 1)).toBe(8)
    expect(maxBottles(8, 1)).toBe(256)
  })
})

// ── base-3 (2 rounds) ────────────────────────────────────────────────────────

describe('base-3 (2 rounds)', () => {
  for (let n = 3; n <= 8; n++) {
    it(`round-trips all bottles, N=${n}`, () => roundTrip(n, 2))
  }

  it('bottle #0: no mouse reacts, decodes to 0', () => {
    const mice = 4, rounds = 2
    const assignment = buildOptimalAssignment(maxBottles(mice, rounds), mice, rounds)
    const reactions = simulateReactions(0, assignment, mice)
    expect(reactions.size).toBe(0)
    expect(decodeReactions(reactions, mice, rounds)).toBe(0)
  })

  it('maxBottles is 3^N', () => {
    expect(maxBottles(3, 2)).toBe(27)
    expect(maxBottles(4, 2)).toBe(81)
  })

  it('a mouse reacting in round 2 encodes a higher digit than round 1', () => {
    // bottle index = base^0 * 2 = 2 for mouse-0 reacting round 2, others silent
    const mice = 3, rounds = 2
    const bottles = maxBottles(mice, rounds)
    const assignment = buildOptimalAssignment(bottles, mice, rounds)
    const reactions = new Map([[0, 2]])
    const decoded = decodeReactions(reactions, mice, rounds)
    expect(decoded).toBe(2) // digit-0 = 2, all others 0
  })
})

// ── verifyAssignment ─────────────────────────────────────────────────────────

describe('verifyAssignment', () => {
  it('accepts the optimal assignment', () => {
    const mice = 4, rounds = 1, bottles = maxBottles(mice, rounds)
    const assignment = buildOptimalAssignment(bottles, mice, rounds)
    expect(verifyAssignment(assignment, bottles, mice, rounds)).toBe(true)
  })

  it('rejects a broken assignment (duplicate signatures)', () => {
    // Give two bottles the exact same drink list → collision
    const mice = 3, rounds = 1, bottles = 8
    const assignment = buildOptimalAssignment(bottles, mice, rounds)
    // Make bottle 3 look like bottle 1 (copy its drinks)
    assignment[3] = [...assignment[1]]
    expect(verifyAssignment(assignment, bottles, mice, rounds)).toBe(false)
  })

  it('rejects an assignment with too few bottles covered', () => {
    // Only 4 bottles assigned but we claim 8
    const mice = 3, rounds = 1, bottles = 8
    const assignment = buildOptimalAssignment(4, mice, rounds)
    // assignment only has keys 0..3; bottles 4..7 are missing → empty sigs collide
    expect(verifyAssignment(assignment, bottles, mice, rounds)).toBe(false)
  })
})

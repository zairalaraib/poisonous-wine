/**
 * Core encode/decode engine for the "poisoned wine" puzzle.
 *
 * base = rounds + 1
 *   base-2 (rounds=1): classical binary — 2^N bottles, 1 test round
 *   base-3 (rounds=2): two-round — 3^N bottles, 2 test rounds
 *
 * Encoding: bottle index b in base-(k+1).
 *   digit i (0-indexed, LSB first) = Math.floor(b / base^i) % base
 *   Mouse i drinks from bottle b in round r  iff  digit i of b === r
 *   (round 0 = first round, round 1 = second round, …)
 *   Mouse i does NOT drink from bottle b in round 0 if digit i is 0
 *     (because "drink in round 0" means digit === 0 is NOT the signal;
 *      actually digit=0 means the mouse never drinks — see below)
 *
 * Wait — let's be precise:
 *   digit value 0 → mouse does NOT drink from this bottle at all
 *   digit value r (1 ≤ r ≤ rounds) → mouse drinks in round r
 *
 * Reaction: mouse i reacts in round r  iff  digit i of poisoned bottle === r
 *   If digit i === 0, mouse i never drinks the poisoned bottle → no reaction
 *
 * Bottle #0: all digits are 0 → no mouse ever drinks it → no reactions → all silent
 *   Reading: all mice silent → each digit = 0 → bottle #0. This is the "gotcha".
 */

export interface DrinkAssignment {
  /** bottleIndex → list of (mouseIndex, roundNumber 1-based) that drink it */
  [bottleIndex: number]: Array<{ mouse: number; round: number }>
}

/** Build the optimal drink assignment for the given parameters. */
export function buildOptimalAssignment(
  bottles: number,
  mice: number,
  rounds: number,
): DrinkAssignment {
  const base = rounds + 1
  const assignment: DrinkAssignment = {}

  for (let b = 0; b < bottles; b++) {
    assignment[b] = []
    for (let m = 0; m < mice; m++) {
      const digit = getDigit(b, m, base)
      if (digit > 0) {
        assignment[b].push({ mouse: m, round: digit })
      }
    }
  }
  return assignment
}

/**
 * Given which mice reacted and in which round, return the bottle index.
 * reactions: Map<mouseIndex, roundNumber (1-based)>
 *   — only mice that DID react appear in the map
 * Returns the bottle index (0 if map is empty = bottle #0).
 */
export function decodeReactions(
  reactions: Map<number, number>,
  mice: number,
  rounds: number,
): number {
  const base = rounds + 1
  let bottle = 0
  for (let m = 0; m < mice; m++) {
    const digit = reactions.get(m) ?? 0
    bottle += digit * Math.pow(base, m)
  }
  return bottle
}

/**
 * Verify that an assignment can uniquely identify any poisoned bottle.
 * Returns true only if every bottle maps to a DISTINCT reaction signature.
 */
export function verifyAssignment(
  assignment: DrinkAssignment,
  bottles: number,
  mice: number,
  rounds: number,
): boolean {
  const signatures = new Set<string>()
  for (let b = 0; b < bottles; b++) {
    const sig = reactionSignature(assignment[b] ?? [], mice)
    if (signatures.has(sig)) return false
    signatures.add(sig)
  }
  return true
}

/**
 * Simulate which reactions occur given the poisoned bottle and an assignment.
 * Returns Map<mouseIndex, roundReacted (1-based)> for mice that react.
 */
export function simulateReactions(
  poisonedBottle: number,
  assignment: DrinkAssignment,
  mice: number,
): Map<number, number> {
  const result = new Map<number, number>()
  const drinks = assignment[poisonedBottle] ?? []
  for (const { mouse, round } of drinks) {
    // Mouse reacts in the earliest round it drank the poisoned bottle
    if (!result.has(mouse) || result.get(mouse)! > round) {
      result.set(mouse, round)
    }
  }
  return result
}

/** Return which bottles mouse m drinks in round r under the given assignment. */
export function bottlesForMouseRound(
  assignment: DrinkAssignment,
  mouseIndex: number,
  round: number,
): number[] {
  return Object.entries(assignment)
    .filter(([, drinks]) => drinks.some((d: { mouse: number; round: number }) => d.mouse === mouseIndex && d.round === round))
    .map(([b]) => Number(b))
}

/** Maximum bottles solvable with the given mice and rounds using optimal encoding. */
export function maxBottles(mice: number, rounds: number): number {
  return Math.pow(rounds + 1, mice)
}

// ── internal helpers ──────────────────────────────────────────────────────────

function getDigit(value: number, position: number, base: number): number {
  return Math.floor(value / Math.pow(base, position)) % base
}

function reactionSignature(
  drinks: Array<{ mouse: number; round: number }>,
  mice: number,
): string {
  const digits = new Array<number>(mice).fill(0)
  for (const { mouse, round } of drinks) {
    digits[mouse] = round
  }
  return digits.join(',')
}

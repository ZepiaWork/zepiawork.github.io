export type GutterSymbol = '0' | '-'

export interface BowlingThrow {
    pins: number
    isFoul?: boolean
    isSplit?: boolean
}

export interface FrameRollSlot {
    throwIndex: number | null
    pins: number | null
    symbol: string
    isStrike: boolean
    isSpare: boolean
    isFoul: boolean
    isSplit: boolean
}

export interface ComputedFrame {
    frameNumber: number
    rolls: FrameRollSlot[]
    isStrikeFrame: boolean
    frameScore: number | null
    cumulativeScore: number | null
    isComplete: boolean
}

export interface BowlingStats {
    totalThrows: number
    strikes: number
    spares: number
    opens: number
    fouls: number
    splits: number
}

export interface ScoreboardSnapshot {
    throws: BowlingThrow[]
    frames: ComputedFrame[]
    currentScore: number
    maxPossibleScore: number
    isGameComplete: boolean
    nextFrameIndex: number
    nextRollIndex: number
    pinsRemaining: number
    canSplitNext: boolean
    stats: BowlingStats
}

export interface LiveUpdateStep {
    stepIndex: number
    filename: string
    frameNumber: number | null
    rollNumber: number | null
    markLabel: string
    snapshot: ScoreboardSnapshot
}

export interface SlotContext {
    maxPins: number
    canSplit: boolean
    existingThrow: BowlingThrow | null
}

export const REFERENCE_PLAYER_NAME = 'Zepia'

export const REFERENCE_SAMPLE_THROWS: BowlingThrow[] = [
    6, 2,
    7, 0,
    10,
    8, 2,
    8, 2,
    10,
    10,
    8, 2,
    7, 3,
    6, 2
].map((pins) => ({ pins }))

export const PERFECT_300_THROWS: BowlingThrow[] = Array.from({ length: 12 }, () => ({ pins: 10 }))

function createEmptySlot(): FrameRollSlot {
    return {
        throwIndex: null,
        pins: null,
        symbol: '',
        isStrike: false,
        isSpare: false,
        isFoul: false,
        isSplit: false
    }
}

function normalizeThrow(input: BowlingThrow, maxPins: number, canSplit: boolean): BowlingThrow {
    if (input.isFoul) {
        return { pins: 0, isFoul: true, isSplit: false }
    }
    const clampedPins = Math.max(0, Math.min(maxPins, Math.round(Number.isFinite(input.pins) ? input.pins : 0)))
    const validSplit = Boolean(input.isSplit) && canSplit && clampedPins >= 2 && clampedPins <= 8
    const out: BowlingThrow = { pins: clampedPins }
    if (validSplit) out.isSplit = true
    return out
}

function formatRollSymbol(
    pins: number,
    isFoul: boolean,
    isStrike: boolean,
    isSpare: boolean,
    gutterSymbol: GutterSymbol
): string {
    if (isFoul) return 'F'
    if (isStrike) return 'X'
    if (isSpare) return '/'
    if (pins === 0) return gutterSymbol
    return String(pins)
}

interface InternalEvaluation {
    frames: ComputedFrame[]
    currentScore: number
    isGameComplete: boolean
    nextFrameIndex: number
    nextRollIndex: number
    pinsRemaining: number
    canSplitNext: boolean
    stats: BowlingStats
    sanitizedThrows: BowlingThrow[]
}

function evaluateThrows(rawThrows: BowlingThrow[], gutterSymbol: GutterSymbol): InternalEvaluation {
    const frames: ComputedFrame[] = []
    const sanitizedThrows: BowlingThrow[] = []
    let cursor = 0
    let runningTotal = 0
    let latestScore = 0
    let isGameComplete = false
    let nextFrameIndex = 10
    let nextRollIndex = 0
    let pinsRemaining = 0
    let canSplitNext = false

    const stats: BowlingStats = {
        totalThrows: 0,
        strikes: 0,
        spares: 0,
        opens: 0,
        fouls: 0,
        splits: 0
    }

    const readThrow = (index: number): BowlingThrow | undefined => rawThrows[index]

    // Frames 1 - 9
    for (let f = 0; f < 9; f++) {
        const frameNumber = f + 1
        const slots: FrameRollSlot[] = [createEmptySlot(), createEmptySlot()]
        let isStrikeFrame = false
        let frameScore: number | null = null
        let cumulativeScore: number | null = null
        let isComplete = false

        const startIdx = cursor
        const t1Raw = readThrow(cursor)

        if (t1Raw !== undefined) {
            const t1 = normalizeThrow(t1Raw, 10, true)
            sanitizedThrows.push(t1)
            stats.totalThrows++
            if (t1.isFoul) stats.fouls++
            if (t1.isSplit) stats.splits++

            if (t1.pins === 10) {
                isStrikeFrame = true
                isComplete = true
                stats.strikes++
                slots[1] = {
                    throwIndex: startIdx,
                    pins: 10,
                    symbol: 'X',
                    isStrike: true,
                    isSpare: false,
                    isFoul: false,
                    isSplit: false
                }
                cursor++

                const b1 = readThrow(startIdx + 1)
                const b2 = readThrow(startIdx + 2)
                if (b1 !== undefined && b2 !== undefined) {
                    const b1Pins = b1.isFoul ? 0 : Math.max(0, Math.min(10, Math.round(b1.pins)))
                    const b2Max = b1Pins === 10 ? 10 : 10 - b1Pins
                    const b2Pins = b2.isFoul ? 0 : Math.max(0, Math.min(b2Max, Math.round(b2.pins)))
                    frameScore = 10 + b1Pins + b2Pins
                    runningTotal += frameScore
                    cumulativeScore = runningTotal
                    latestScore = runningTotal
                }
            } else {
                slots[0] = {
                    throwIndex: startIdx,
                    pins: t1.pins,
                    symbol: formatRollSymbol(t1.pins, Boolean(t1.isFoul), false, false, gutterSymbol),
                    isStrike: false,
                    isSpare: false,
                    isFoul: Boolean(t1.isFoul),
                    isSplit: Boolean(t1.isSplit)
                }
                cursor++

                const t2Raw = readThrow(cursor)
                if (t2Raw !== undefined) {
                    const maxPins2 = 10 - t1.pins
                    const t2 = normalizeThrow(t2Raw, maxPins2, false)
                    sanitizedThrows.push(t2)
                    stats.totalThrows++
                    if (t2.isFoul) stats.fouls++

                    const isSpare = !t2.isFoul && t1.pins + t2.pins === 10
                    if (isSpare) {
                        stats.spares++
                    } else {
                        stats.opens++
                    }

                    slots[1] = {
                        throwIndex: startIdx + 1,
                        pins: t2.pins,
                        symbol: formatRollSymbol(t2.pins, Boolean(t2.isFoul), false, isSpare, gutterSymbol),
                        isStrike: false,
                        isSpare,
                        isFoul: Boolean(t2.isFoul),
                        isSplit: false
                    }
                    cursor++
                    isComplete = true

                    if (isSpare) {
                        const b1 = readThrow(startIdx + 2)
                        if (b1 !== undefined) {
                            const b1Pins = b1.isFoul ? 0 : Math.max(0, Math.min(10, Math.round(b1.pins)))
                            frameScore = 10 + b1Pins
                            runningTotal += frameScore
                            cumulativeScore = runningTotal
                            latestScore = runningTotal
                        }
                    } else {
                        frameScore = t1.pins + t2.pins
                        runningTotal += frameScore
                        cumulativeScore = runningTotal
                        latestScore = runningTotal
                    }
                } else if (nextFrameIndex === 10) {
                    nextFrameIndex = f
                    nextRollIndex = 1
                    pinsRemaining = 10 - t1.pins
                    canSplitNext = false
                }
            }
        } else if (nextFrameIndex === 10) {
            nextFrameIndex = f
            nextRollIndex = 0
            pinsRemaining = 10
            canSplitNext = true
        }

        frames.push({
            frameNumber,
            rolls: slots,
            isStrikeFrame,
            frameScore,
            cumulativeScore,
            isComplete
        })
    }

    // Frame 10
    {
        const frameNumber = 10
        const slots: FrameRollSlot[] = [createEmptySlot(), createEmptySlot(), createEmptySlot()]
        let frameScore: number | null = null
        let cumulativeScore: number | null = null
        let isComplete = false

        const startIdx = cursor
        const t1Raw = readThrow(cursor)

        if (t1Raw !== undefined) {
            const t1 = normalizeThrow(t1Raw, 10, true)
            sanitizedThrows.push(t1)
            stats.totalThrows++
            if (t1.isFoul) stats.fouls++
            if (t1.isSplit) stats.splits++

            const r1Strike = t1.pins === 10
            if (r1Strike) stats.strikes++

            slots[0] = {
                throwIndex: startIdx,
                pins: t1.pins,
                symbol: formatRollSymbol(t1.pins, Boolean(t1.isFoul), r1Strike, false, gutterSymbol),
                isStrike: r1Strike,
                isSpare: false,
                isFoul: Boolean(t1.isFoul),
                isSplit: Boolean(t1.isSplit)
            }
            cursor++

            const t2Raw = readThrow(cursor)
            if (t2Raw !== undefined) {
                const maxPins2 = r1Strike ? 10 : 10 - t1.pins
                const canSplit2 = r1Strike
                const t2 = normalizeThrow(t2Raw, maxPins2, canSplit2)
                sanitizedThrows.push(t2)
                stats.totalThrows++
                if (t2.isFoul) stats.fouls++
                if (t2.isSplit) stats.splits++

                const r2Strike = r1Strike && t2.pins === 10
                const r2Spare = !r1Strike && !t2.isFoul && t1.pins + t2.pins === 10

                if (r2Strike) stats.strikes++
                if (r2Spare) stats.spares++
                if (!r1Strike && !r2Spare) stats.opens++

                slots[1] = {
                    throwIndex: startIdx + 1,
                    pins: t2.pins,
                    symbol: formatRollSymbol(t2.pins, Boolean(t2.isFoul), r2Strike, r2Spare, gutterSymbol),
                    isStrike: r2Strike,
                    isSpare: r2Spare,
                    isFoul: Boolean(t2.isFoul),
                    isSplit: Boolean(t2.isSplit)
                }
                cursor++

                const earnsBonus = r1Strike || r2Spare
                if (earnsBonus) {
                    const t3Raw = readThrow(cursor)
                    if (t3Raw !== undefined) {
                        const r3FreshRack = r2Spare || (r1Strike && r2Strike)
                        const maxPins3 = r3FreshRack ? 10 : 10 - t2.pins
                        const t3 = normalizeThrow(t3Raw, maxPins3, r3FreshRack)
                        sanitizedThrows.push(t3)
                        stats.totalThrows++
                        if (t3.isFoul) stats.fouls++
                        if (t3.isSplit) stats.splits++

                        const r3Strike = r3FreshRack && t3.pins === 10
                        const r3Spare = !r3FreshRack && !t3.isFoul && t2.pins + t3.pins === 10
                        if (r3Strike) stats.strikes++
                        if (r3Spare) stats.spares++

                        slots[2] = {
                            throwIndex: startIdx + 2,
                            pins: t3.pins,
                            symbol: formatRollSymbol(t3.pins, Boolean(t3.isFoul), r3Strike, r3Spare, gutterSymbol),
                            isStrike: r3Strike,
                            isSpare: r3Spare,
                            isFoul: Boolean(t3.isFoul),
                            isSplit: Boolean(t3.isSplit)
                        }
                        cursor++
                        isComplete = true
                        isGameComplete = true
                        frameScore = t1.pins + t2.pins + t3.pins
                        runningTotal += frameScore
                        cumulativeScore = runningTotal
                        latestScore = runningTotal
                    } else if (nextFrameIndex === 10) {
                        const r3FreshRack = r2Spare || (r1Strike && r2Strike)
                        nextFrameIndex = 9
                        nextRollIndex = 2
                        pinsRemaining = r3FreshRack ? 10 : 10 - t2.pins
                        canSplitNext = r3FreshRack
                    }
                } else {
                    isComplete = true
                    isGameComplete = true
                    frameScore = t1.pins + t2.pins
                    runningTotal += frameScore
                    cumulativeScore = runningTotal
                    latestScore = runningTotal
                }
            } else if (nextFrameIndex === 10) {
                nextFrameIndex = 9
                nextRollIndex = 1
                pinsRemaining = r1Strike ? 10 : 10 - t1.pins
                canSplitNext = r1Strike
            }
        } else if (nextFrameIndex === 10) {
            nextFrameIndex = 9
            nextRollIndex = 0
            pinsRemaining = 10
            canSplitNext = true
        }

        frames.push({
            frameNumber,
            rolls: slots,
            isStrikeFrame: false,
            frameScore,
            cumulativeScore,
            isComplete
        })
    }

    return {
        frames,
        currentScore: latestScore,
        isGameComplete,
        nextFrameIndex,
        nextRollIndex,
        pinsRemaining,
        canSplitNext,
        stats,
        sanitizedThrows
    }
}

export function computeMaxPossibleScore(throws: BowlingThrow[]): number {
    const sim = throws.map((t) => ({ ...t }))
    for (let guard = 0; guard < 21; guard++) {
        const state = evaluateThrows(sim, '0')
        if (state.isGameComplete) {
            return state.frames[9].cumulativeScore ?? state.currentScore
        }
        sim.push({ pins: state.pinsRemaining })
    }
    const finalState = evaluateThrows(sim, '0')
    return finalState.frames[9].cumulativeScore ?? finalState.currentScore
}

export function computeScoreboard(
    throws: BowlingThrow[],
    gutterSymbol: GutterSymbol = '0'
): ScoreboardSnapshot {
    const evaluation = evaluateThrows(throws, gutterSymbol)
    const maxPossibleScore = evaluation.isGameComplete
        ? (evaluation.frames[9].cumulativeScore ?? evaluation.currentScore)
        : computeMaxPossibleScore(evaluation.sanitizedThrows)

    return {
        throws: evaluation.sanitizedThrows,
        frames: evaluation.frames,
        currentScore: evaluation.currentScore,
        maxPossibleScore,
        isGameComplete: evaluation.isGameComplete,
        nextFrameIndex: evaluation.nextFrameIndex,
        nextRollIndex: evaluation.nextRollIndex,
        pinsRemaining: evaluation.pinsRemaining,
        canSplitNext: evaluation.canSplitNext,
        stats: evaluation.stats
    }
}

function sanitizeMarkForFilename(symbol: string): string {
    if (symbol === '/') return 'spare'
    if (symbol === 'X') return 'X'
    if (symbol === 'F') return 'F'
    if (symbol === '-') return '0'
    return symbol || '0'
}

export function buildLiveSnapshots(
    throws: BowlingThrow[],
    options: { gutterSymbol?: GutterSymbol; includeStart?: boolean } = {}
): LiveUpdateStep[] {
    const gutterSymbol = options.gutterSymbol ?? '0'
    const includeStart = options.includeStart ?? false
    const finalSnapshot = computeScoreboard(throws, gutterSymbol)
    const cleanThrows = finalSnapshot.throws
    const steps: LiveUpdateStep[] = []

    if (includeStart) {
        steps.push({
            stepIndex: 0,
            filename: '00_start_max300.png',
            frameNumber: null,
            rollNumber: null,
            markLabel: 'START',
            snapshot: computeScoreboard([], gutterSymbol)
        })
    }

    for (let i = 1; i <= cleanThrows.length; i++) {
        const snapshot = computeScoreboard(cleanThrows.slice(0, i), gutterSymbol)
        const targetIdx = i - 1
        let frameNumber = 1
        let rollNumber = 1
        let markSymbol = '0'

        for (const frame of snapshot.frames) {
            for (let r = 0; r < frame.rolls.length; r++) {
                const slot = frame.rolls[r]
                if (slot.throwIndex === targetIdx) {
                    frameNumber = frame.frameNumber
                    if (frame.frameNumber < 10 && frame.isStrikeFrame) {
                        rollNumber = 1
                    } else {
                        rollNumber = r + 1
                    }
                    markSymbol = slot.symbol
                    break
                }
            }
        }

        const markTag = sanitizeMarkForFilename(markSymbol)
        const filename = `${String(i).padStart(2, '0')}_f${String(frameNumber).padStart(2, '0')}_t${rollNumber}_${markTag}.png`

        steps.push({
            stepIndex: i,
            filename,
            frameNumber,
            rollNumber,
            markLabel: markSymbol,
            snapshot
        })
    }

    return steps
}

function splitThrowsIntoFrames(throws: BowlingThrow[]): BowlingThrow[][] {
    const clean = computeScoreboard(throws, '0').throws
    const frameLists: BowlingThrow[][] = Array.from({ length: 10 }, () => [])
    let cursor = 0

    for (let f = 0; f < 9 && cursor < clean.length; f++) {
        const t1 = clean[cursor++]
        if (t1.pins === 10) {
            frameLists[f].push({ ...t1 })
        } else {
            frameLists[f].push({ ...t1 })
            if (cursor < clean.length) {
                frameLists[f].push({ ...clean[cursor++] })
            }
        }
    }

    if (cursor < clean.length) {
        while (cursor < clean.length && frameLists[9].length < 3) {
            frameLists[9].push({ ...clean[cursor++] })
        }
    }

    return frameLists
}

export function getSlotContext(
    throws: BowlingThrow[],
    frameIndex: number,
    rollIndex: number
): SlotContext {
    const frameLists = splitThrowsIntoFrames(throws)
    const list = frameLists[frameIndex] ?? []

    if (frameIndex < 9) {
        if (list.length === 1 && list[0].pins === 10) {
            // Strike frame: both slot 0 and slot 1 map to editing roll 1 of this frame
            if (rollIndex === 1) {
                return { maxPins: 10, canSplit: true, existingThrow: { ...list[0] } }
            }
            return { maxPins: 10, canSplit: true, existingThrow: { ...list[0] } }
        }
        if (rollIndex === 0) {
            return { maxPins: 10, canSplit: true, existingThrow: list[0] ? { ...list[0] } : null }
        }
        const r1Pins = list[0]?.pins ?? 0
        return { maxPins: 10 - r1Pins, canSplit: false, existingThrow: list[1] ? { ...list[1] } : null }
    }

    // Frame 10
    if (rollIndex === 0) {
        return { maxPins: 10, canSplit: true, existingThrow: list[0] ? { ...list[0] } : null }
    }
    const r1Pins = list[0]?.pins ?? 0
    if (rollIndex === 1) {
        const isFresh = r1Pins === 10
        return {
            maxPins: isFresh ? 10 : 10 - r1Pins,
            canSplit: isFresh,
            existingThrow: list[1] ? { ...list[1] } : null
        }
    }
    // Roll 3
    const r2Pins = list[1]?.pins ?? 0
    const isFresh = (r1Pins < 10 && r1Pins + r2Pins === 10) || (r1Pins === 10 && r2Pins === 10)
    return {
        maxPins: isFresh ? 10 : 10 - r2Pins,
        canSplit: isFresh,
        existingThrow: list[2] ? { ...list[2] } : null
    }
}

export function editThrowAtSlot(
    throws: BowlingThrow[],
    frameIndex: number,
    rollIndex: number,
    newThrow: BowlingThrow
): BowlingThrow[] {
    if (frameIndex < 0 || frameIndex > 9) return throws

    const frameLists = splitThrowsIntoFrames(throws)
    const target = frameLists[frameIndex]
    const hasLaterFrames = frameLists.slice(frameIndex + 1).some((list) => list.length > 0)

    if (frameIndex < 9) {
        const wasStrike = target.length === 1 && target[0].pins === 10
        const effectiveRollIndex = wasStrike ? 0 : rollIndex

        if (effectiveRollIndex === 0) {
            const normalized = normalizeThrow(newThrow, 10, true)
            if (normalized.pins === 10) {
                frameLists[frameIndex] = [normalized]
            } else if (wasStrike) {
                frameLists[frameIndex] = hasLaterFrames
                    ? [normalized, { pins: 0 }]
                    : [normalized]
            } else {
                const oldR2 = target[1]
                if (oldR2) {
                    const maxR2 = 10 - normalized.pins
                    const clampedR2 = normalizeThrow(
                        oldR2.pins > maxR2 ? { pins: maxR2 } : oldR2,
                        maxR2,
                        false
                    )
                    frameLists[frameIndex] = [normalized, clampedR2]
                } else {
                    frameLists[frameIndex] = hasLaterFrames
                        ? [normalized, { pins: 0 }]
                        : [normalized]
                }
            }
        } else {
            // Roll 2 of frames 1-9
            const r1 = target[0] ?? { pins: 0 }
            const maxR2 = 10 - r1.pins
            const normalized = normalizeThrow(newThrow, maxR2, false)
            frameLists[frameIndex] = [r1, normalized]
        }
    } else {
        // Frame 10
        if (rollIndex === 0) {
            const normalized = normalizeThrow(newThrow, 10, true)
            const nextList: BowlingThrow[] = [normalized]
            if (target[1]) {
                const r2Fresh = normalized.pins === 10
                const maxR2 = r2Fresh ? 10 : 10 - normalized.pins
                const oldR2 = normalizeThrow(target[1], maxR2, r2Fresh)
                nextList.push(oldR2)

                const earnsBonus = normalized.pins === 10 || normalized.pins + oldR2.pins === 10
                if (earnsBonus && target[2]) {
                    const r3Fresh =
                        (normalized.pins < 10 && normalized.pins + oldR2.pins === 10) ||
                        (normalized.pins === 10 && oldR2.pins === 10)
                    const maxR3 = r3Fresh ? 10 : 10 - oldR2.pins
                    nextList.push(normalizeThrow(target[2], maxR3, r3Fresh))
                }
            }
            frameLists[9] = nextList
        } else if (rollIndex === 1) {
            const r1 = target[0] ?? { pins: 0 }
            const r2Fresh = r1.pins === 10
            const maxR2 = r2Fresh ? 10 : 10 - r1.pins
            const normalized = normalizeThrow(newThrow, maxR2, r2Fresh)
            const nextList: BowlingThrow[] = [r1, normalized]

            const earnsBonus = r1.pins === 10 || r1.pins + normalized.pins === 10
            if (earnsBonus && target[2]) {
                const r3Fresh =
                    (r1.pins < 10 && r1.pins + normalized.pins === 10) ||
                    (r1.pins === 10 && normalized.pins === 10)
                const maxR3 = r3Fresh ? 10 : 10 - normalized.pins
                nextList.push(normalizeThrow(target[2], maxR3, r3Fresh))
            }
            frameLists[9] = nextList
        } else {
            const r1 = target[0] ?? { pins: 10 }
            const r2 = target[1] ?? { pins: 0 }
            const earnsBonus = r1.pins === 10 || r1.pins + r2.pins === 10
            if (earnsBonus) {
                const r3Fresh =
                    (r1.pins < 10 && r1.pins + r2.pins === 10) ||
                    (r1.pins === 10 && r2.pins === 10)
                const maxR3 = r3Fresh ? 10 : 10 - r2.pins
                const normalized = normalizeThrow(newThrow, maxR3, r3Fresh)
                frameLists[9] = [r1, r2, normalized]
            }
        }
    }

    return frameLists.flat()
}

export function parseShorthand(input: string): BowlingThrow[] {
    const result: BowlingThrow[] = []
    let i = 0
    const len = input.length

    while (i < len) {
        const ch = input[i]
        if (/[\s,|;]/.test(ch)) {
            i++
            continue
        }

        const state = evaluateThrows(result, '0')
        if (state.isGameComplete) break

        // Split markers: (7) or S7
        if (ch === '(') {
            const closeIdx = input.indexOf(')', i + 1)
            if (closeIdx !== -1) {
                const inner = input.slice(i + 1, closeIdx).trim()
                const num = Number.parseInt(inner, 10)
                if (Number.isFinite(num) && num >= 0 && num <= state.pinsRemaining) {
                    result.push(normalizeThrow({ pins: num, isSplit: true }, state.pinsRemaining, state.canSplitNext))
                }
                i = closeIdx + 1
                continue
            }
        }

        if ((ch === 's' || ch === 'S') && i + 1 < len && /[0-9]/.test(input[i + 1])) {
            const num = Number.parseInt(input[i + 1], 10)
            if (num <= state.pinsRemaining) {
                result.push(normalizeThrow({ pins: num, isSplit: true }, state.pinsRemaining, state.canSplitNext))
            }
            i += 2
            continue
        }

        if (ch === 'x' || ch === 'X') {
            if (state.pinsRemaining === 10) {
                result.push({ pins: 10 })
            }
            i++
            continue
        }

        if (ch === '/') {
            result.push({ pins: state.pinsRemaining })
            i++
            continue
        }

        if (ch === 'f' || ch === 'F') {
            result.push({ pins: 0, isFoul: true })
            i++
            continue
        }

        if (ch === '-') {
            result.push({ pins: 0 })
            i++
            continue
        }

        if (ch === '1' && i + 1 < len && input[i + 1] === '0') {
            if (state.pinsRemaining === 10) {
                result.push({ pins: 10 })
                i += 2
                continue
            }
        }

        if (/[0-9]/.test(ch)) {
            const num = Number.parseInt(ch, 10)
            if (num <= state.pinsRemaining) {
                result.push({ pins: num })
            }
            i++
            continue
        }

        i++
    }

    return result
}

export function formatShorthand(throws: BowlingThrow[], gutterSymbol: GutterSymbol = '0'): string {
    const snapshot = computeScoreboard(throws, gutterSymbol)
    const tokens: string[] = []

    for (const frame of snapshot.frames) {
        if (frame.frameNumber < 10 && frame.isStrikeFrame) {
            tokens.push('X')
            continue
        }
        for (const slot of frame.rolls) {
            if (slot.throwIndex === null) continue
            if (slot.isSplit) {
                tokens.push(`(${slot.symbol})`)
            } else {
                tokens.push(slot.symbol)
            }
        }
    }

    return tokens.join(' ')
}

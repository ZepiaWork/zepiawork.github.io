import type { ScoreboardSnapshot } from './bowlingEngine'

export type BowlingThemeId =
    | 'reference'
    | 'obsidian'
    | 'championship'
    | 'crimson'
    | 'emerald'
    | 'frost'

export interface BowlingThemePreset {
    id: BowlingThemeId
    labelKey: string
    previewColor: string
    accentColor: string
    cardBg: string
    headerBg: string
    throwBg: string
    bodyBg: string
    maxBodyBg: string
    border: string
    headerDivider: string
    headerText: string
    playerText: string
    throwText: string
    scoreText: string
    foulText: string
    splitRing: string
    highlightRing: string
}

export const BOWLING_THEMES: BowlingThemePreset[] = [
    {
        id: 'reference',
        labelKey: 'bowling_theme_reference',
        previewColor: '#1E2737',
        accentColor: '#FDD47A',
        cardBg: '#1E2737',
        headerBg: '#364052',
        throwBg: '#262F3D',
        bodyBg: '#1F2A3A',
        maxBodyBg: '#131D2D',
        border: '#566474',
        headerDivider: '#4F5A6C',
        headerText: '#FDD47A',
        playerText: '#FFFFFF',
        throwText: '#FFFFFF',
        scoreText: '#FFFFFF',
        foulText: '#FF6B6B',
        splitRing: '#EF5350',
        highlightRing: '#FDD47A'
    },
    {
        id: 'obsidian',
        labelKey: 'bowling_theme_obsidian',
        previewColor: '#12151C',
        accentColor: '#64FFDA',
        cardBg: '#12151C',
        headerBg: '#1E2430',
        throwBg: '#181D27',
        bodyBg: '#141821',
        maxBodyBg: '#0D1017',
        border: '#384457',
        headerDivider: '#2F3A4B',
        headerText: '#64FFDA',
        playerText: '#F8FAFC',
        throwText: '#F8FAFC',
        scoreText: '#FFFFFF',
        foulText: '#FB7185',
        splitRing: '#F43F5E',
        highlightRing: '#64FFDA'
    },
    {
        id: 'championship',
        labelKey: 'bowling_theme_championship',
        previewColor: '#1C1917',
        accentColor: '#FBBF24',
        cardBg: '#1C1917',
        headerBg: '#292524',
        throwBg: '#231F1D',
        bodyBg: '#1A1715',
        maxBodyBg: '#110F0E',
        border: '#786238',
        headerDivider: '#57482B',
        headerText: '#FBBF24',
        playerText: '#FEF3C7',
        throwText: '#FFFBEB',
        scoreText: '#FFFFFF',
        foulText: '#F87171',
        splitRing: '#EF4444',
        highlightRing: '#FBBF24'
    },
    {
        id: 'crimson',
        labelKey: 'bowling_theme_crimson',
        previewColor: '#241620',
        accentColor: '#FDA4AF',
        cardBg: '#241620',
        headerBg: '#3A2233',
        throwBg: '#2D1B28',
        bodyBg: '#23151F',
        maxBodyBg: '#180E15',
        border: '#704963',
        headerDivider: '#5E3C53',
        headerText: '#FDA4AF',
        playerText: '#FFFFFF',
        throwText: '#FFFFFF',
        scoreText: '#FFFFFF',
        foulText: '#FCD34D',
        splitRing: '#FB7185',
        highlightRing: '#FDA4AF'
    },
    {
        id: 'emerald',
        labelKey: 'bowling_theme_emerald',
        previewColor: '#12231E',
        accentColor: '#A7F3D0',
        cardBg: '#12231E',
        headerBg: '#1E3A32',
        throwBg: '#172E27',
        bodyBg: '#132620',
        maxBodyBg: '#0C1A16',
        border: '#446B5F',
        headerDivider: '#38594F',
        headerText: '#A7F3D0',
        playerText: '#FFFFFF',
        throwText: '#FFFFFF',
        scoreText: '#FFFFFF',
        foulText: '#FCA5A5',
        splitRing: '#F87171',
        highlightRing: '#6EE7B7'
    },
    {
        id: 'frost',
        labelKey: 'bowling_theme_frost',
        previewColor: '#F1F5F9',
        accentColor: '#B45309',
        cardBg: '#F1F5F9',
        headerBg: '#E2E8F0',
        throwBg: '#F8FAFC',
        bodyBg: '#FFFFFF',
        maxBodyBg: '#E2E8F0',
        border: '#94A3B8',
        headerDivider: '#CBD5E1',
        headerText: '#B45309',
        playerText: '#0F172A',
        throwText: '#0F172A',
        scoreText: '#0F172A',
        foulText: '#DC2626',
        splitRing: '#DC2626',
        highlightRing: '#2563EB'
    }
]

export interface ScoreboardRenderOptions {
    playerName: string
    showPlayerName: boolean
    themeId: BowlingThemeId
    cardOpacity: number // 0.5 .. 1.0
    scale: 1 | 2 | 3
    highlightSlot?: { frameIndex: number; rollIndex: number } | null
}

// Exact 1x reference measurements
export const BASE_WIDTH = 700
export const TAB_HEIGHT = 52
export const CARD_HEIGHT = 230
export const OUTER_RADIUS = 14
export const GRID_PADDING = 8
export const CELL_W = 107
export const CELL_H = 103
export const COL_GAP = 8.4
export const ROW_GAP = 8
export const CELL_RADIUS = 8
export const HEADER_H = 30
export const THROW_H = 31
export const SCORE_H = 42

const FONT_FAMILY = '"InterVariable", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'

export function getThemePreset(themeId: BowlingThemeId): BowlingThemePreset {
    return BOWLING_THEMES.find((t) => t.id === themeId) ?? BOWLING_THEMES[0]
}

export function getCanvasDimensions(showPlayerName: boolean, scale: 1 | 2 | 3 = 1) {
    const baseHeight = showPlayerName ? TAB_HEIGHT + CARD_HEIGHT : CARD_HEIGHT
    return {
        baseWidth: BASE_WIDTH,
        baseHeight,
        width: BASE_WIDTH * scale,
        height: baseHeight * scale
    }
}

function getFrameBoxRect(frameIndex: number, showPlayerName: boolean) {
    const tabH = showPlayerName ? TAB_HEIGHT : 0
    const row = frameIndex < 5 ? 0 : 1
    const col = frameIndex < 5 ? frameIndex : frameIndex - 5
    const x = GRID_PADDING + col * (CELL_W + COL_GAP)
    const y = tabH + GRID_PADDING + row * (CELL_H + ROW_GAP)
    return { x, y, w: CELL_W, h: CELL_H }
}

function getMaxBoxRect(showPlayerName: boolean) {
    const tabH = showPlayerName ? TAB_HEIGHT : 0
    const x = GRID_PADDING + 5 * (CELL_W + COL_GAP)
    const y = tabH + GRID_PADDING + 1 * (CELL_H + ROW_GAP)
    return { x, y, w: CELL_W, h: CELL_H }
}

function traceRoundedRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
) {
    const radius = Math.min(r, w / 2, h / 2)
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.arcTo(x + w, y, x + w, y + h, radius)
    ctx.arcTo(x + w, y + h, x, y + h, radius)
    ctx.arcTo(x, y + h, x, y, radius)
    ctx.arcTo(x, y, x + w, y, radius)
    ctx.closePath()
}

function traceCardSilhouette(
    ctx: CanvasRenderingContext2D,
    showPlayerName: boolean,
    tabWidth: number
) {
    const totalH = showPlayerName ? TAB_HEIGHT + CARD_HEIGHT : CARD_HEIGHT
    if (!showPlayerName) {
        traceRoundedRect(ctx, 0, 0, BASE_WIDTH, CARD_HEIGHT, OUTER_RADIUS)
        return
    }

    const r = OUTER_RADIUS
    const tw = Math.min(BASE_WIDTH - r * 2, Math.max(110, tabWidth))
    const th = TAB_HEIGHT

    // Single continuous closed silhouette so variable opacity never shows a seam
    ctx.beginPath()
    ctx.moveTo(0, r)
    ctx.arcTo(0, 0, r, 0, r)
    ctx.lineTo(tw - r, 0)
    ctx.arcTo(tw, 0, tw, r, r)
    ctx.lineTo(tw, th)
    ctx.lineTo(BASE_WIDTH - r, th)
    ctx.arcTo(BASE_WIDTH, th, BASE_WIDTH, th + r, r)
    ctx.lineTo(BASE_WIDTH, totalH - r)
    ctx.arcTo(BASE_WIDTH, totalH, BASE_WIDTH - r, totalH, r)
    ctx.lineTo(r, totalH)
    ctx.arcTo(0, totalH, 0, totalH - r, r)
    ctx.closePath()
}

function hexToRgba(hex: string, alpha: number): string {
    const clean = hex.replace('#', '')
    const full = clean.length === 3
        ? clean.split('').map((c) => c + c).join('')
        : clean
    const num = Number.parseInt(full, 16)
    const r = (num >> 16) & 255
    const g = (num >> 8) & 255
    const b = num & 255
    const clampedAlpha = Math.max(0, Math.min(1, alpha))
    return `rgba(${r}, ${g}, ${b}, ${clampedAlpha})`
}

function drawSpareSlash(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    color: string
) {
    ctx.save()
    ctx.strokeStyle = color
    ctx.lineWidth = 2.4
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(centerX - 6.5, centerY + 8.2)
    ctx.lineTo(centerX + 6.5, centerY - 8.2)
    ctx.stroke()
    ctx.restore()
}

function drawThrowSymbol(
    ctx: CanvasRenderingContext2D,
    symbol: string,
    isSplit: boolean,
    isFoul: boolean,
    centerX: number,
    centerY: number,
    isTenthFrame: boolean,
    theme: BowlingThemePreset
) {
    if (!symbol) return

    if (isSplit) {
        ctx.save()
        ctx.strokeStyle = theme.splitRing
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(centerX, centerY, isTenthFrame ? 10 : 11, 0, Math.PI * 2)
        ctx.stroke()
        ctx.restore()
    }

    if (symbol === '/') {
        drawSpareSlash(ctx, centerX, centerY, theme.throwText)
        return
    }

    ctx.save()
    ctx.fillStyle = isFoul ? theme.foulText : theme.throwText
    ctx.font = `700 ${isTenthFrame ? 19 : 20}px ${FONT_FAMILY}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(symbol, centerX, centerY + 1)
    ctx.restore()
}

export function renderScoreboardToCanvas(
    canvas: HTMLCanvasElement,
    snapshot: ScoreboardSnapshot,
    options: ScoreboardRenderOptions
): void {
    const scale = options.scale
    const showPlayerName = options.showPlayerName
    const dims = getCanvasDimensions(showPlayerName, scale)
    const theme = getThemePreset(options.themeId)
    const opacity = Math.max(0.5, Math.min(1, options.cardOpacity))

    if (canvas.width !== dims.width || canvas.height !== dims.height) {
        canvas.width = dims.width
        canvas.height = dims.height
    }

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, dims.width, dims.height)
    ctx.setTransform(scale, 0, 0, scale, 0, 0)

    const displayName = (options.playerName || 'Player').trim() || 'Player'

    // Measure player tab width before drawing unified silhouette
    let tabWidth = 110
    if (showPlayerName) {
        ctx.font = `700 24px ${FONT_FAMILY}`
        const metrics = ctx.measureText(displayName)
        tabWidth = Math.max(110, Math.min(360, Math.ceil(metrics.width + 42)))
    }

    // 1. Unified tab + main card background
    traceCardSilhouette(ctx, showPlayerName, tabWidth)
    ctx.fillStyle = hexToRgba(theme.cardBg, opacity)
    ctx.fill()

    // 2. Player name label (always full opacity)
    if (showPlayerName) {
        ctx.save()
        ctx.font = `700 24px ${FONT_FAMILY}`
        ctx.fillStyle = theme.playerText
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(displayName, tabWidth / 2, TAB_HEIGHT / 2 + 2, tabWidth - 20)
        ctx.restore()
    }

    // 3. Draw Frames 1 - 10
    for (let i = 0; i < 10; i++) {
        const frame = snapshot.frames[i]
        const { x, y, w, h } = getFrameBoxRect(i, showPlayerName)
        const isTenth = frame.frameNumber === 10

        ctx.save()
        traceRoundedRect(ctx, x, y, w, h, CELL_RADIUS)
        ctx.clip()

        // Frame body background
        ctx.fillStyle = hexToRgba(theme.bodyBg, opacity)
        ctx.fillRect(x, y, w, h)

        // Header strip
        ctx.fillStyle = hexToRgba(theme.headerBg, opacity)
        ctx.fillRect(x, y, w, HEADER_H)

        // Throw sub-row
        const throwY = y + HEADER_H
        if (!isTenth && frame.isStrikeFrame) {
            // Authentic reference strike geometry: right half only
            const halfW = w / 2
            ctx.fillStyle = hexToRgba(theme.throwBg, opacity)
            ctx.fillRect(x + halfW, throwY, halfW, THROW_H)

            ctx.strokeStyle = theme.border
            ctx.lineWidth = 1.25
            ctx.beginPath()
            // Left border of right strike box
            ctx.moveTo(x + halfW, throwY)
            ctx.lineTo(x + halfW, throwY + THROW_H)
            // Bottom border of right strike box only
            ctx.lineTo(x + w, throwY + THROW_H)
            ctx.stroke()

            const strikeSlot = frame.rolls[1]
            drawThrowSymbol(
                ctx,
                strikeSlot.symbol,
                strikeSlot.isSplit,
                strikeSlot.isFoul,
                x + halfW + halfW / 2,
                throwY + THROW_H / 2,
                false,
                theme
            )
        } else if (!isTenth) {
            const halfW = w / 2
            ctx.fillStyle = hexToRgba(theme.throwBg, opacity)
            ctx.fillRect(x, throwY, w, THROW_H)

            ctx.strokeStyle = theme.border
            ctx.lineWidth = 1.25
            ctx.beginPath()
            // Center divider
            ctx.moveTo(x + halfW, throwY)
            ctx.lineTo(x + halfW, throwY + THROW_H)
            // Full bottom divider
            ctx.moveTo(x, throwY + THROW_H)
            ctx.lineTo(x + w, throwY + THROW_H)
            ctx.stroke()

            for (let r = 0; r < 2; r++) {
                const slot = frame.rolls[r]
                drawThrowSymbol(
                    ctx,
                    slot.symbol,
                    slot.isSplit,
                    slot.isFoul,
                    x + r * halfW + halfW / 2,
                    throwY + THROW_H / 2,
                    false,
                    theme
                )
            }
        } else {
            // Frame 10: 3 equal sub-cells
            const thirdW = w / 3
            ctx.fillStyle = hexToRgba(theme.throwBg, opacity)
            ctx.fillRect(x, throwY, w, THROW_H)

            ctx.strokeStyle = theme.border
            ctx.lineWidth = 1.25
            ctx.beginPath()
            ctx.moveTo(x + thirdW, throwY)
            ctx.lineTo(x + thirdW, throwY + THROW_H)
            ctx.moveTo(x + thirdW * 2, throwY)
            ctx.lineTo(x + thirdW * 2, throwY + THROW_H)
            ctx.moveTo(x, throwY + THROW_H)
            ctx.lineTo(x + w, throwY + THROW_H)
            ctx.stroke()

            for (let r = 0; r < 3; r++) {
                const slot = frame.rolls[r]
                drawThrowSymbol(
                    ctx,
                    slot.symbol,
                    slot.isSplit,
                    slot.isFoul,
                    x + r * thirdW + thirdW / 2,
                    throwY + THROW_H / 2,
                    true,
                    theme
                )
            }
        }

        // Header bottom divider
        ctx.strokeStyle = theme.headerDivider
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.moveTo(x, y + HEADER_H)
        ctx.lineTo(x + w, y + HEADER_H)
        ctx.stroke()

        // Header label (frame number)
        ctx.fillStyle = theme.headerText
        ctx.font = `700 17px ${FONT_FAMILY}`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(String(frame.frameNumber), x + w / 2, y + HEADER_H / 2 + 1)

        // Cumulative score
        if (frame.cumulativeScore !== null) {
            ctx.fillStyle = theme.scoreText
            ctx.font = `800 27px ${FONT_FAMILY}`
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText(String(frame.cumulativeScore), x + w / 2, throwY + THROW_H + SCORE_H / 2 + 1)
        }

        ctx.restore()

        // Outer frame border
        ctx.save()
        traceRoundedRect(ctx, x + 0.75, y + 0.75, w - 1.5, h - 1.5, CELL_RADIUS)
        ctx.strokeStyle = theme.border
        ctx.lineWidth = 1.5
        ctx.stroke()
        ctx.restore()

        // Optional interactive edit highlight (preview only — never passed during export)
        if (options.highlightSlot && options.highlightSlot.frameIndex === i) {
            const targetRoll = options.highlightSlot.rollIndex
            const cellCount = isTenth ? 3 : 2
            const subW = w / cellCount
            const clampedRoll = Math.max(0, Math.min(cellCount - 1, targetRoll))
            const sx = x + clampedRoll * subW

            ctx.save()
            ctx.strokeStyle = theme.highlightRing
            ctx.lineWidth = 2.5
            ctx.strokeRect(sx + 1.25, throwY + 1.25, subW - 2.5, THROW_H - 2.5)
            ctx.restore()
        }
    }

    // 4. Draw MAX Box (Row 2, Col 6)
    {
        const { x, y, w, h } = getMaxBoxRect(showPlayerName)
        ctx.save()
        traceRoundedRect(ctx, x, y, w, h, CELL_RADIUS)
        ctx.clip()

        // MAX body fill
        ctx.fillStyle = hexToRgba(theme.maxBodyBg, opacity)
        ctx.fillRect(x, y, w, h)

        // MAX header strip
        ctx.fillStyle = hexToRgba(theme.headerBg, opacity)
        ctx.fillRect(x, y, w, HEADER_H)

        // Header divider
        ctx.strokeStyle = theme.headerDivider
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.moveTo(x, y + HEADER_H)
        ctx.lineTo(x + w, y + HEADER_H)
        ctx.stroke()

        // Header label
        ctx.fillStyle = theme.headerText
        ctx.font = `700 17px ${FONT_FAMILY}`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('MAX', x + w / 2, y + HEADER_H / 2 + 1)

        // MAX value
        ctx.fillStyle = theme.scoreText
        ctx.font = `800 28px ${FONT_FAMILY}`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(String(snapshot.maxPossibleScore), x + w / 2, y + HEADER_H + (h - HEADER_H) / 2 + 1)

        ctx.restore()

        // Outer MAX box border
        ctx.save()
        traceRoundedRect(ctx, x + 0.75, y + 0.75, w - 1.5, h - 1.5, CELL_RADIUS)
        ctx.strokeStyle = theme.border
        ctx.lineWidth = 1.5
        ctx.stroke()
        ctx.restore()
    }
}

export async function renderScoreboardToPngBytes(
    snapshot: ScoreboardSnapshot,
    options: Omit<ScoreboardRenderOptions, 'highlightSlot'>
): Promise<Uint8Array> {
    if (typeof document !== 'undefined' && document.fonts?.ready) {
        await document.fonts.ready
    }

    const canvas = document.createElement('canvas')
    renderScoreboardToCanvas(canvas, snapshot, {
        ...options,
        highlightSlot: null
    })

    const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => {
            if (result) resolve(result)
            else reject(new Error('Failed to encode canvas as PNG'))
        }, 'image/png')
    })

    const buffer = await blob.arrayBuffer()
    return new Uint8Array(buffer)
}

export function hitTestScoreboard(
    canvasX: number,
    canvasY: number,
    renderedWidth: number,
    renderedHeight: number,
    showPlayerName: boolean
): { frameIndex: number; rollIndex: number } | null {
    if (renderedWidth <= 0 || renderedHeight <= 0) return null
    const baseHeight = showPlayerName ? TAB_HEIGHT + CARD_HEIGHT : CARD_HEIGHT
    const x = (canvasX / renderedWidth) * BASE_WIDTH
    const y = (canvasY / renderedHeight) * baseHeight

    for (let i = 0; i < 10; i++) {
        const rect = getFrameBoxRect(i, showPlayerName)
        if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) {
            const subCount = i === 9 ? 3 : 2
            const relX = x - rect.x
            const rollIndex = Math.max(0, Math.min(subCount - 1, Math.floor((relX / rect.w) * subCount)))
            return { frameIndex: i, rollIndex }
        }
    }

    return null
}

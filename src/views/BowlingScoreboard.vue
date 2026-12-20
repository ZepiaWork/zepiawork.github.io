<template>
    <v-container class="pa-4 pa-md-6">
        <PageHeader />
        <v-row justify="center">
            <v-col cols="12" lg="11" xl="10">
                <v-card class="elevation-3 rounded-xl overflow-hidden">
                    <!-- Hero Header -->
                    <div class="bowling-hero text-white py-6 px-6 text-center">
                        <h1 class="text-headline-large font-weight-bold mb-2">
                            <v-icon icon="mdi-bowling" class="mr-2" size="34" />
                            {{ t('bowling_scoreboard_title') }}
                        </h1>
                        <p class="text-title-medium opacity-85 mb-0 mx-auto" style="max-width: 720px;">
                            {{ t('bowling_scoreboard_subtitle') }}
                        </p>
                    </div>

                    <v-card-text class="pa-4 pa-md-6">
                        <!-- Live Preview Stage -->
                        <v-card variant="outlined" class="rounded-xl pa-4 mb-6 preview-section">
                            <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-3">
                                <h2 class="text-title-medium font-weight-bold d-flex align-center mb-0">
                                    <v-icon icon="mdi-monitor-eye" color="primary" class="mr-2" />
                                    {{ t('bowling_live_preview') }}
                                </h2>

                                <div class="d-flex flex-wrap align-center ga-2">
                                    <span class="text-body-small text-medium-emphasis">{{ t('bowling_backdrop') }}:</span>
                                    <v-btn-toggle
                                        v-model="previewBackdrop"
                                        mandatory
                                        density="compact"
                                        rounded="pill"
                                        color="primary"
                                        variant="outlined"
                                    >
                                        <v-btn value="checker" size="small" :aria-label="t('bowling_backdrop_checker')">
                                            <v-icon icon="mdi-checkerboard" size="16" class="mr-1" />
                                            {{ t('bowling_backdrop_checker') }}
                                        </v-btn>
                                        <v-btn value="dark" size="small" :aria-label="t('bowling_backdrop_dark')">
                                            <v-icon icon="mdi-weather-night" size="16" class="mr-1" />
                                            {{ t('bowling_backdrop_dark') }}
                                        </v-btn>
                                        <v-btn value="light" size="small" :aria-label="t('bowling_backdrop_light')">
                                            <v-icon icon="mdi-white-balance-sunny" size="16" class="mr-1" />
                                            {{ t('bowling_backdrop_light') }}
                                        </v-btn>
                                    </v-btn-toggle>
                                </div>
                            </div>

                            <!-- Active Slot Edit Banner -->
                            <v-alert
                                v-if="editingSlot"
                                type="warning"
                                variant="tonal"
                                density="compact"
                                rounded="lg"
                                class="mb-3"
                            >
                                <div class="d-flex flex-wrap align-center justify-space-between ga-2">
                                    <span>
                                        {{ t('bowling_editing_slot', { frame: editingSlot.frameIndex + 1, roll: editingSlot.rollIndex + 1 }) }}
                                    </span>
                                    <v-btn
                                        size="small"
                                        variant="flat"
                                        color="warning"
                                        rounded="pill"
                                        @click="exitEditMode"
                                    >
                                        {{ t('bowling_done_editing') }}
                                    </v-btn>
                                </div>
                            </v-alert>

                            <!-- Canvas Stage -->
                            <figure class="mb-0">
                                <div
                                    class="preview-stage d-flex align-center justify-center rounded-lg pa-4 pa-md-6"
                                    :class="`backdrop-${previewBackdrop}`"
                                >
                                    <canvas
                                        ref="previewCanvasRef"
                                        class="scoreboard-canvas"
                                        role="img"
                                        :aria-label="canvasAriaLabel"
                                        @click="onCanvasClick"
                                    />
                                </div>

                                <figcaption class="d-flex flex-wrap align-center justify-space-between ga-2 mt-3 text-body-small text-medium-emphasis">
                                    <span>
                                        <v-icon icon="mdi-gesture-tap" size="15" class="mr-1" />
                                        {{ t('bowling_click_frame_hint') }}
                                    </span>
                                    <span class="font-weight-medium text-high-emphasis">
                                        {{ outputDimensionsLabel }} &bull; PNG ({{ t('bowling_transparent_bg') }})
                                    </span>
                                </figcaption>
                            </figure>

                            <!-- Throw Scrubber & Replay Controls -->
                            <v-divider class="my-4" />
                            <div class="d-flex flex-column ga-2">
                                <div class="d-flex flex-wrap align-center justify-space-between ga-2">
                                    <div class="text-body-small font-weight-bold d-flex align-center">
                                        <v-icon icon="mdi-timeline-clock-outline" size="18" color="primary" class="mr-1" />
                                        {{ t('bowling_throw_scrubber') }}
                                    </div>
                                    <v-chip size="small" color="primary" variant="tonal" class="font-weight-medium">
                                        {{ scrubberSummary }}
                                    </v-chip>
                                </div>

                                <div class="d-flex align-center ga-2">
                                    <v-btn
                                        icon="mdi-skip-previous"
                                        variant="tonal"
                                        size="small"
                                        :disabled="previewStep <= 0"
                                        :aria-label="t('bowling_prev_throw')"
                                        @click="stepScrubber(-1)"
                                    />
                                    <v-btn
                                        :icon="isPlaying ? 'mdi-pause' : 'mdi-play'"
                                        variant="flat"
                                        color="primary"
                                        size="small"
                                        :disabled="throws.length === 0"
                                        :aria-label="isPlaying ? t('bowling_pause_replay') : t('bowling_play_replay')"
                                        @click="toggleReplay"
                                    />
                                    <v-btn
                                        icon="mdi-skip-next"
                                        variant="tonal"
                                        size="small"
                                        :disabled="previewStep >= throws.length"
                                        :aria-label="t('bowling_next_throw')"
                                        @click="stepScrubber(1)"
                                    />
                                    <v-slider
                                        v-model="previewStep"
                                        :min="0"
                                        :max="Math.max(0, throws.length)"
                                        :step="1"
                                        :disabled="throws.length === 0"
                                        hide-details
                                        color="primary"
                                        density="compact"
                                        :aria-label="t('bowling_throw_scrubber')"
                                        class="flex-grow-1 mx-2"
                                        @update:model-value="onScrubberManualChange"
                                    />
                                    <span class="text-body-small font-weight-bold text-no-wrap" style="min-width: 54px; text-align: right;">
                                        {{ previewStep }} / {{ throws.length }}
                                    </span>
                                </div>
                            </div>
                        </v-card>

                        <v-row>
                            <!-- Left Column: Score Entry & Controls -->
                            <v-col cols="12" md="7">
                                <v-card variant="outlined" class="rounded-xl pa-4 mb-4">
                                    <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-3">
                                        <h2 class="text-title-medium font-weight-bold d-flex align-center mb-0">
                                            <v-icon icon="mdi-numeric" color="primary" class="mr-2" />
                                            {{ t('bowling_score_entry') }}
                                        </h2>

                                        <div class="d-flex flex-wrap ga-1">
                                            <v-btn size="small" variant="tonal" color="primary" rounded="pill" @click="loadReferenceSample">
                                                {{ t('bowling_load_sample') }}
                                            </v-btn>
                                            <v-btn size="small" variant="tonal" rounded="pill" @click="loadPerfectGame">
                                                {{ t('bowling_load_300') }}
                                            </v-btn>
                                            <v-btn
                                                size="small"
                                                variant="outlined"
                                                rounded="pill"
                                                prepend-icon="mdi-undo"
                                                :disabled="throws.length === 0"
                                                @click="undoLastThrow"
                                            >
                                                {{ t('bowling_undo') }}
                                            </v-btn>
                                            <v-btn
                                                size="small"
                                                variant="outlined"
                                                color="error"
                                                rounded="pill"
                                                prepend-icon="mdi-trash-can-outline"
                                                :disabled="throws.length === 0"
                                                @click="clearGame"
                                            >
                                                {{ t('bowling_clear') }}
                                            </v-btn>
                                        </div>
                                    </div>

                                    <!-- Player Name -->
                                    <v-text-field
                                        v-model="playerName"
                                        :label="t('bowling_player_name')"
                                        variant="outlined"
                                        density="comfortable"
                                        maxlength="24"
                                        prepend-inner-icon="mdi-account-outline"
                                        class="mb-3"
                                        hide-details
                                    />

                                    <!-- Current Turn Prompt -->
                                    <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-3 px-1">
                                        <div class="text-body-medium font-weight-medium">
                                            <template v-if="editingSlot">
                                                <v-icon icon="mdi-pencil-outline" size="18" color="warning" class="mr-1" />
                                                {{ t('bowling_editing_slot', { frame: editingSlot.frameIndex + 1, roll: editingSlot.rollIndex + 1 }) }}
                                            </template>
                                            <template v-else-if="fullSnapshot.isGameComplete">
                                                <v-icon icon="mdi-check-circle" size="18" color="success" class="mr-1" />
                                                {{ t('bowling_game_complete', { score: fullSnapshot.currentScore }) }}
                                            </template>
                                            <template v-else>
                                                <v-icon icon="mdi-target" size="18" color="primary" class="mr-1" />
                                                {{ t('bowling_next_throw_prompt', {
                                                    frame: fullSnapshot.nextFrameIndex + 1,
                                                    roll: fullSnapshot.nextRollIndex + 1,
                                                    pins: activeMaxPins
                                                }) }}
                                            </template>
                                        </div>

                                        <v-btn
                                            :color="splitMode ? 'error' : undefined"
                                            :variant="splitMode ? 'flat' : 'outlined'"
                                            size="small"
                                            rounded="pill"
                                            :disabled="!canToggleSplit"
                                            :aria-pressed="splitMode"
                                            prepend-icon="mdi-circle-outline"
                                            @click="splitMode = !splitMode"
                                        >
                                            {{ t('bowling_split_toggle') }}
                                        </v-btn>
                                    </div>

                                    <!-- Pin Keypad -->
                                    <div class="keypad-grid mb-3" role="group" :aria-label="t('bowling_pin_keypad')">
                                        <v-btn
                                            v-for="pin in [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]"
                                            :key="pin"
                                            variant="tonal"
                                            class="keypad-btn font-weight-bold text-title-medium"
                                            :disabled="isPinDisabled(pin)"
                                            @click="submitPin(pin)"
                                        >
                                            {{ pin === 0 ? gutterSymbol : pin }}
                                        </v-btn>
                                        <v-btn
                                            variant="flat"
                                            color="warning"
                                            class="keypad-btn font-weight-bold text-title-medium"
                                            :disabled="isSpareDisabled"
                                            @click="submitSpare"
                                        >
                                            /
                                            <span class="text-body-small opacity-85 ml-1">({{ activeMaxPins }})</span>
                                        </v-btn>
                                        <v-btn
                                            variant="flat"
                                            color="primary"
                                            class="keypad-btn font-weight-bold text-title-medium"
                                            :disabled="isStrikeDisabled"
                                            @click="submitStrike"
                                        >
                                            X
                                        </v-btn>
                                        <v-btn
                                            variant="tonal"
                                            color="error"
                                            class="keypad-btn font-weight-bold text-title-medium"
                                            :disabled="!canEnterThrow"
                                            @click="submitFoul"
                                        >
                                            F
                                        </v-btn>
                                    </div>
                                    <p class="text-body-small text-medium-emphasis mb-4">
                                        {{ t('bowling_keyboard_hint') }}
                                    </p>

                                    <!-- Shorthand Paste / Copy -->
                                    <v-divider class="mb-4" />
                                    <label for="bowling-shorthand-input" class="text-body-small font-weight-bold d-block mb-1">
                                        {{ t('bowling_shorthand_label') }}
                                    </label>
                                    <div class="d-flex flex-wrap ga-2 align-start">
                                        <v-text-field
                                            id="bowling-shorthand-input"
                                            v-model="shorthandInput"
                                            :placeholder="t('bowling_shorthand_placeholder')"
                                            variant="outlined"
                                            density="compact"
                                            hide-details
                                            class="flex-grow-1"
                                            style="min-width: 200px;"
                                            @keydown.enter="applyShorthand"
                                        />
                                        <v-btn color="primary" variant="flat" height="40" @click="applyShorthand">
                                            {{ t('bowling_apply') }}
                                        </v-btn>
                                        <v-btn variant="outlined" height="40" prepend-icon="mdi-content-copy" @click="copyShorthand">
                                            {{ t('copy') }}
                                        </v-btn>
                                    </div>
                                </v-card>

                                <!-- Game Statistics -->
                                <v-card variant="outlined" class="rounded-xl pa-4">
                                    <h2 class="text-title-medium font-weight-bold mb-3 d-flex align-center">
                                        <v-icon icon="mdi-chart-bar" color="primary" class="mr-2" />
                                        {{ t('bowling_stats_title') }}
                                    </h2>
                                    <div class="stats-grid">
                                        <div class="stat-tile rounded-lg pa-3 text-center">
                                            <div class="text-body-small text-medium-emphasis">{{ t('bowling_stat_score') }}</div>
                                            <div class="text-headline-small font-weight-bold text-primary">{{ previewSnapshot.currentScore }}</div>
                                        </div>
                                        <div class="stat-tile rounded-lg pa-3 text-center">
                                            <div class="text-body-small text-medium-emphasis">{{ t('bowling_stat_max') }}</div>
                                            <div class="text-headline-small font-weight-bold">{{ previewSnapshot.maxPossibleScore }}</div>
                                        </div>
                                        <div class="stat-tile rounded-lg pa-3 text-center">
                                            <div class="text-body-small text-medium-emphasis">{{ t('bowling_stat_strikes') }}</div>
                                            <div class="text-headline-small font-weight-bold">{{ previewSnapshot.stats.strikes }}</div>
                                        </div>
                                        <div class="stat-tile rounded-lg pa-3 text-center">
                                            <div class="text-body-small text-medium-emphasis">{{ t('bowling_stat_spares') }}</div>
                                            <div class="text-headline-small font-weight-bold">{{ previewSnapshot.stats.spares }}</div>
                                        </div>
                                        <div class="stat-tile rounded-lg pa-3 text-center">
                                            <div class="text-body-small text-medium-emphasis">{{ t('bowling_stat_opens') }}</div>
                                            <div class="text-headline-small font-weight-bold">{{ previewSnapshot.stats.opens }}</div>
                                        </div>
                                        <div class="stat-tile rounded-lg pa-3 text-center">
                                            <div class="text-body-small text-medium-emphasis">{{ t('bowling_stat_throws') }}</div>
                                            <div class="text-headline-small font-weight-bold">{{ previewSnapshot.stats.totalThrows }}</div>
                                        </div>
                                    </div>
                                </v-card>
                            </v-col>

                            <!-- Right Column: Style & Export -->
                            <v-col cols="12" md="5">
                                <v-card variant="outlined" class="rounded-xl pa-4 mb-4">
                                    <h2 class="text-title-medium font-weight-bold mb-3 d-flex align-center">
                                        <v-icon icon="mdi-palette-outline" color="primary" class="mr-2" />
                                        {{ t('bowling_template_style') }}
                                    </h2>

                                    <!-- Color Presets -->
                                    <div class="text-body-small font-weight-medium text-medium-emphasis mb-2">
                                        {{ t('bowling_color_preset') }}
                                    </div>
                                    <div class="d-flex flex-wrap ga-2 mb-4">
                                        <v-chip
                                            v-for="preset in BOWLING_THEMES"
                                            :key="preset.id"
                                            :variant="themeId === preset.id ? 'flat' : 'outlined'"
                                            :color="themeId === preset.id ? 'primary' : undefined"
                                            rounded="pill"
                                            size="small"
                                            class="px-3"
                                            @click="themeId = preset.id"
                                        >
                                            <span
                                                class="theme-swatch mr-2"
                                                :style="{ backgroundColor: preset.previewColor, borderColor: preset.accentColor }"
                                            />
                                            {{ t(preset.labelKey) }}
                                        </v-chip>
                                    </div>

                                    <!-- Toggles -->
                                    <v-switch
                                        v-model="showPlayerName"
                                        :label="t('bowling_show_player_tab')"
                                        color="primary"
                                        density="compact"
                                        hide-details
                                        class="mb-2"
                                    />

                                    <div class="d-flex align-center justify-space-between mb-4 mt-2">
                                        <span class="text-body-medium">{{ t('bowling_gutter_style') }}</span>
                                        <v-btn-toggle
                                            v-model="gutterSymbol"
                                            mandatory
                                            density="compact"
                                            rounded="pill"
                                            color="primary"
                                            variant="outlined"
                                        >
                                            <v-btn value="0" size="small" class="font-weight-bold">0</v-btn>
                                            <v-btn value="-" size="small" class="font-weight-bold">-</v-btn>
                                        </v-btn-toggle>
                                    </div>

                                    <!-- Card Opacity Slider -->
                                    <div class="d-flex justify-space-between text-body-small font-weight-medium mb-1">
                                        <span>{{ t('bowling_card_opacity') }}</span>
                                        <span>{{ Math.round(cardOpacity * 100) }}%</span>
                                    </div>
                                    <v-slider
                                        v-model="cardOpacity"
                                        :min="0.5"
                                        :max="1"
                                        :step="0.05"
                                        color="primary"
                                        density="compact"
                                        hide-details
                                        :aria-label="t('bowling_card_opacity')"
                                        class="mb-4"
                                    />

                                    <!-- Export Scale -->
                                    <div class="text-body-small font-weight-medium text-medium-emphasis mb-2">
                                        {{ t('bowling_export_scale') }}
                                    </div>
                                    <v-btn-toggle
                                        v-model="exportScale"
                                        mandatory
                                        density="comfortable"
                                        rounded="lg"
                                        color="primary"
                                        variant="outlined"
                                        class="w-100"
                                    >
                                        <v-btn :value="1" class="flex-grow-1">1×</v-btn>
                                        <v-btn :value="2" class="flex-grow-1">2×</v-btn>
                                        <v-btn :value="3" class="flex-grow-1">3×</v-btn>
                                    </v-btn-toggle>
                                    <div class="text-body-small text-medium-emphasis mt-1">
                                        {{ t('bowling_output_size') }}: <strong>{{ outputDimensionsLabel }}</strong>
                                    </div>
                                </v-card>

                                <!-- Export Panel -->
                                <v-card variant="outlined" class="rounded-xl pa-4">
                                    <h2 class="text-title-medium font-weight-bold mb-3 d-flex align-center">
                                        <v-icon icon="mdi-download-outline" color="primary" class="mr-2" />
                                        {{ t('bowling_export_title') }}
                                    </h2>

                                    <v-switch
                                        v-model="includeStartBoard"
                                        :label="t('bowling_include_start')"
                                        color="primary"
                                        density="compact"
                                        hide-details
                                        class="mb-4"
                                    />

                                    <v-btn
                                        block
                                        size="large"
                                        variant="outlined"
                                        color="primary"
                                        rounded="lg"
                                        prepend-icon="mdi-image-outline"
                                        class="mb-3 font-weight-bold text-none export-btn"
                                        :loading="isExportingSingle"
                                        @click="exportCurrentPng"
                                    >
                                        {{ t('bowling_export_current_png') }}
                                    </v-btn>

                                    <v-btn
                                        block
                                        size="large"
                                        variant="flat"
                                        color="primary"
                                        rounded="lg"
                                        prepend-icon="mdi-folder-zip-outline"
                                        class="font-weight-bold text-none export-btn"
                                        :loading="isExportingZip"
                                        :disabled="zipExportCount === 0"
                                        @click="exportLiveUpdateZip"
                                    >
                                        {{ t('bowling_export_zip', { count: zipExportCount }) }}
                                    </v-btn>

                                    <v-progress-linear
                                        v-if="isExportingZip"
                                        :model-value="exportProgress"
                                        color="primary"
                                        height="8"
                                        rounded
                                        class="mt-3"
                                    />

                                    <p class="text-body-small text-medium-emphasis mt-3 mb-0">
                                        {{ t('bowling_export_hint') }}
                                    </p>
                                </v-card>
                            </v-col>
                        </v-row>
                    </v-card-text>
                </v-card>
            </v-col>
        </v-row>

        <!-- Accessible polite live region -->
        <div role="status" aria-live="polite" class="visually-hidden">
            {{ statusAnnouncement }}
        </div>

        <v-snackbar v-model="snackbarOpen" :timeout="2500" color="primary" location="bottom">
            {{ snackbarText }}
        </v-snackbar>
    </v-container>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import {
    REFERENCE_PLAYER_NAME,
    REFERENCE_SAMPLE_THROWS,
    PERFECT_300_THROWS,
    computeScoreboard,
    buildLiveSnapshots,
    editThrowAtSlot,
    getSlotContext,
    parseShorthand,
    formatShorthand,
    type BowlingThrow,
    type GutterSymbol
} from '@/utils/bowlingEngine'
import {
    BOWLING_THEMES,
    getCanvasDimensions,
    renderScoreboardToCanvas,
    renderScoreboardToPngBytes,
    hitTestScoreboard,
    type BowlingThemeId
} from '@/utils/bowlingRenderer'
import { createZipBlob } from '@/utils/zipBuilder'

const STORAGE_KEY = 'zepia_bowling_scoreboard_v1'

interface PersistedState {
    playerName: string
    throws: BowlingThrow[]
    themeId: BowlingThemeId
    showPlayerName: boolean
    gutterSymbol: GutterSymbol
    cardOpacity: number
    exportScale: 1 | 2 | 3
    includeStartBoard: boolean
}

const { t } = useI18n()

// Reactive State
const playerName = ref(REFERENCE_PLAYER_NAME)
const throws = ref<BowlingThrow[]>(REFERENCE_SAMPLE_THROWS.map((item) => ({ ...item })))
const themeId = ref<BowlingThemeId>('reference')
const showPlayerName = ref(true)
const gutterSymbol = ref<GutterSymbol>('0')
const cardOpacity = ref(1)
const exportScale = ref<1 | 2 | 3>(2)
const includeStartBoard = ref(false)
const previewBackdrop = ref<'checker' | 'dark' | 'light'>('checker')

const previewStep = ref(throws.value.length)
const editingSlot = ref<{ frameIndex: number; rollIndex: number } | null>(null)
const splitMode = ref(false)
const shorthandInput = ref(formatShorthand(throws.value, gutterSymbol.value))

const isPlaying = ref(false)
let replayTimer: number | null = null

const isExportingSingle = ref(false)
const isExportingZip = ref(false)
const exportProgress = ref(0)

const snackbarOpen = ref(false)
const snackbarText = ref('')
const statusAnnouncement = ref('')

const previewCanvasRef = ref<HTMLCanvasElement | null>(null)

function notify(message: string) {
    snackbarText.value = message
    snackbarOpen.value = true
    statusAnnouncement.value = message
}

// Computed Snapshots
const fullSnapshot = computed(() => computeScoreboard(throws.value, gutterSymbol.value))

const previewThrows = computed(() => {
    const clamped = Math.max(0, Math.min(throws.value.length, previewStep.value))
    return throws.value.slice(0, clamped)
})

const previewSnapshot = computed(() => computeScoreboard(previewThrows.value, gutterSymbol.value))

const liveStepList = computed(() =>
    buildLiveSnapshots(throws.value, {
        gutterSymbol: gutterSymbol.value,
        includeStart: includeStartBoard.value
    })
)

const zipExportCount = computed(() => liveStepList.value.length)

const activeSlotContext = computed(() => {
    if (editingSlot.value) {
        return getSlotContext(throws.value, editingSlot.value.frameIndex, editingSlot.value.rollIndex)
    }
    return {
        maxPins: fullSnapshot.value.pinsRemaining,
        canSplit: fullSnapshot.value.canSplitNext,
        existingThrow: null
    }
})

const canEnterThrow = computed(() => {
    if (editingSlot.value) return true
    return !fullSnapshot.value.isGameComplete
})

const activeMaxPins = computed(() => (canEnterThrow.value ? activeSlotContext.value.maxPins : 0))

const canToggleSplit = computed(() => canEnterThrow.value && activeSlotContext.value.canSplit)

const isStrikeDisabled = computed(() => {
    if (!canEnterThrow.value) return true
    return activeSlotContext.value.maxPins < 10
})

const isSpareDisabled = computed(() => {
    if (!canEnterThrow.value) return true
    // Spare only makes sense when not on a fresh 10-pin rack (or when completing a 10-pin remainder)
    return activeSlotContext.value.canSplit || activeSlotContext.value.maxPins <= 0
})

function isPinDisabled(pin: number): boolean {
    if (!canEnterThrow.value) return true
    if (pin > activeSlotContext.value.maxPins) return true
    if (splitMode.value && (pin < 2 || pin > 8)) return true
    return false
}

const outputDimensionsLabel = computed(() => {
    const dims = getCanvasDimensions(showPlayerName.value, exportScale.value)
    return `${dims.width} × ${dims.height} px`
})

const scrubberSummary = computed(() => {
    if (previewStep.value === 0) {
        return `${t('bowling_start_board')} · ${t('bowling_stat_max')}: ${previewSnapshot.value.maxPossibleScore}`
    }
    const targetIdx = previewStep.value - 1
    let frameNum = 1
    let rollNum = 1
    let mark = ''
    for (const frame of previewSnapshot.value.frames) {
        for (let r = 0; r < frame.rolls.length; r++) {
            const slot = frame.rolls[r]
            if (slot.throwIndex === targetIdx) {
                frameNum = frame.frameNumber
                rollNum = frame.frameNumber < 10 && frame.isStrikeFrame ? 1 : r + 1
                mark = slot.symbol
            }
        }
    }
    return `F${frameNum} T${rollNum} (${mark}) · ${t('bowling_stat_score')}: ${previewSnapshot.value.currentScore} · ${t('bowling_stat_max')}: ${previewSnapshot.value.maxPossibleScore}`
})

const canvasAriaLabel = computed(() => {
    const name = playerName.value.trim() || 'Player'
    return `${name} bowling scoreboard, throw ${previewStep.value} of ${throws.value.length}, score ${previewSnapshot.value.currentScore}, max possible ${previewSnapshot.value.maxPossibleScore}`
})

// Rendering
function drawPreview() {
    const canvas = previewCanvasRef.value
    if (!canvas) return
    renderScoreboardToCanvas(canvas, previewSnapshot.value, {
        playerName: playerName.value,
        showPlayerName: showPlayerName.value,
        themeId: themeId.value,
        cardOpacity: cardOpacity.value,
        scale: 2,
        highlightSlot: editingSlot.value
    })
}

watch(
    [playerName, previewSnapshot, themeId, showPlayerName, cardOpacity, editingSlot],
    () => {
        nextTick(drawPreview)
    },
    { deep: true }
)

// Keep shorthand synced when throws change via keypad/presets
watch(
    [throws, gutterSymbol],
    () => {
        shorthandInput.value = formatShorthand(throws.value, gutterSymbol.value)
        if (!canToggleSplit.value) splitMode.value = false
    },
    { deep: true }
)

// Auto-save to localStorage
watch(
    [playerName, throws, themeId, showPlayerName, gutterSymbol, cardOpacity, exportScale, includeStartBoard],
    () => {
        try {
            const payload: PersistedState = {
                playerName: playerName.value,
                throws: throws.value,
                themeId: themeId.value,
                showPlayerName: showPlayerName.value,
                gutterSymbol: gutterSymbol.value,
                cardOpacity: cardOpacity.value,
                exportScale: exportScale.value,
                includeStartBoard: includeStartBoard.value
            }
            localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
        } catch {
            // Ignore storage quota errors
        }
    },
    { deep: true }
)

function restoreState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return
        const parsed = JSON.parse(raw) as Partial<PersistedState>
        if (typeof parsed.playerName === 'string') playerName.value = parsed.playerName
        if (Array.isArray(parsed.throws)) {
            const clean = computeScoreboard(parsed.throws, '0').throws
            throws.value = clean
            previewStep.value = clean.length
        }
        if (parsed.themeId && BOWLING_THEMES.some((th) => th.id === parsed.themeId)) {
            themeId.value = parsed.themeId
        }
        if (typeof parsed.showPlayerName === 'boolean') showPlayerName.value = parsed.showPlayerName
        if (parsed.gutterSymbol === '0' || parsed.gutterSymbol === '-') gutterSymbol.value = parsed.gutterSymbol
        if (typeof parsed.cardOpacity === 'number') {
            cardOpacity.value = Math.max(0.5, Math.min(1, parsed.cardOpacity))
        }
        if (parsed.exportScale === 1 || parsed.exportScale === 2 || parsed.exportScale === 3) {
            exportScale.value = parsed.exportScale
        }
        if (typeof parsed.includeStartBoard === 'boolean') includeStartBoard.value = parsed.includeStartBoard
    } catch {
        // Fallback to default sample game
    }
}

// Throw Mutations
function applyThrow(entry: BowlingThrow) {
    stopReplay()
    if (editingSlot.value) {
        const updated = editThrowAtSlot(
            throws.value,
            editingSlot.value.frameIndex,
            editingSlot.value.rollIndex,
            entry
        )
        throws.value = computeScoreboard(updated, gutterSymbol.value).throws
        previewStep.value = throws.value.length
        editingSlot.value = null
        splitMode.value = false
        return
    }

    if (fullSnapshot.value.isGameComplete) return
    const next = [...throws.value, entry]
    throws.value = computeScoreboard(next, gutterSymbol.value).throws
    previewStep.value = throws.value.length
    splitMode.value = false
}

function submitPin(pin: number) {
    if (isPinDisabled(pin)) return
    applyThrow({
        pins: pin,
        isSplit: splitMode.value && canToggleSplit.value && pin >= 2 && pin <= 8
    })
}

function submitSpare() {
    if (isSpareDisabled.value) return
    applyThrow({ pins: activeSlotContext.value.maxPins })
}

function submitStrike() {
    if (isStrikeDisabled.value) return
    applyThrow({ pins: 10 })
}

function submitFoul() {
    if (!canEnterThrow.value) return
    applyThrow({ pins: 0, isFoul: true })
}

function undoLastThrow() {
    stopReplay()
    editingSlot.value = null
    if (throws.value.length === 0) return
    throws.value = throws.value.slice(0, -1)
    previewStep.value = throws.value.length
}

function clearGame() {
    stopReplay()
    editingSlot.value = null
    throws.value = []
    previewStep.value = 0
    splitMode.value = false
    notify(t('bowling_cleared_msg'))
}

function loadReferenceSample() {
    stopReplay()
    editingSlot.value = null
    playerName.value = REFERENCE_PLAYER_NAME
    throws.value = REFERENCE_SAMPLE_THROWS.map((item) => ({ ...item }))
    previewStep.value = throws.value.length
    splitMode.value = false
    notify(t('bowling_loaded_sample_msg'))
}

function loadPerfectGame() {
    stopReplay()
    editingSlot.value = null
    throws.value = PERFECT_300_THROWS.map((item) => ({ ...item }))
    previewStep.value = throws.value.length
    splitMode.value = false
    notify(t('bowling_loaded_300_msg'))
}

function applyShorthand() {
    stopReplay()
    editingSlot.value = null
    const parsed = parseShorthand(shorthandInput.value)
    throws.value = computeScoreboard(parsed, gutterSymbol.value).throws
    previewStep.value = throws.value.length
    notify(t('bowling_shorthand_applied', { count: throws.value.length }))
}

async function copyShorthand() {
    try {
        await navigator.clipboard.writeText(formatShorthand(throws.value, gutterSymbol.value))
        notify(t('copied_to_clipboard'))
    } catch {
        notify(t('bowling_copy_failed'))
    }
}

// Canvas Click-to-Edit
function onCanvasClick(event: MouseEvent) {
    const canvas = previewCanvasRef.value
    if (!canvas) return
    stopReplay()
    const rect = canvas.getBoundingClientRect()
    const hit = hitTestScoreboard(
        event.clientX - rect.left,
        event.clientY - rect.top,
        rect.width,
        rect.height,
        showPlayerName.value
    )
    if (!hit) return

    // Jump to full game view when editing so downstream impact is visible immediately
    previewStep.value = throws.value.length
    const frame = fullSnapshot.value.frames[hit.frameIndex]
    if (!frame) return

    // On strike frames (1-9), always target rollIndex 0 for clean editing
    const normalizedRollIndex = hit.frameIndex < 9 && frame.isStrikeFrame ? 0 : hit.rollIndex
    editingSlot.value = { frameIndex: hit.frameIndex, rollIndex: normalizedRollIndex }
    splitMode.value = false
}

function exitEditMode() {
    editingSlot.value = null
    splitMode.value = false
}

// Scrubber & Replay Controls
function stopReplay() {
    if (replayTimer !== null) {
        window.clearInterval(replayTimer)
        replayTimer = null
    }
    isPlaying.value = false
}

function onScrubberManualChange() {
    stopReplay()
    editingSlot.value = null
}

function stepScrubber(delta: number) {
    stopReplay()
    editingSlot.value = null
    previewStep.value = Math.max(0, Math.min(throws.value.length, previewStep.value + delta))
}

function toggleReplay() {
    if (isPlaying.value) {
        stopReplay()
        return
    }
    if (throws.value.length === 0) return
    editingSlot.value = null
    if (previewStep.value >= throws.value.length) {
        previewStep.value = 0
    }
    isPlaying.value = true
    replayTimer = window.setInterval(() => {
        if (previewStep.value < throws.value.length) {
            previewStep.value++
        } else {
            stopReplay()
        }
    }, 650)
}

// Keyboard Shortcuts
function onGlobalKeyDown(event: KeyboardEvent) {
    const target = event.target as HTMLElement | null
    if (
        target &&
        (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable)
    ) {
        return
    }
    if (event.ctrlKey || event.metaKey || event.altKey) return

    const key = event.key
    if (/^[0-9]$/.test(key)) {
        const pin = Number.parseInt(key, 10)
        if (!isPinDisabled(pin)) {
            event.preventDefault()
            submitPin(pin)
        }
    } else if (key === 'x' || key === 'X') {
        if (!isStrikeDisabled.value) {
            event.preventDefault()
            submitStrike()
        }
    } else if (key === '/') {
        if (!isSpareDisabled.value) {
            event.preventDefault()
            submitSpare()
        }
    } else if (key === 'f' || key === 'F') {
        if (canEnterThrow.value) {
            event.preventDefault()
            submitFoul()
        }
    } else if (key === 's' || key === 'S') {
        if (canToggleSplit.value) {
            event.preventDefault()
            splitMode.value = !splitMode.value
        }
    } else if (key === 'Backspace') {
        event.preventDefault()
        undoLastThrow()
    } else if (key === 'Escape' && editingSlot.value) {
        event.preventDefault()
        exitEditMode()
    }
}

// Export Helpers
function sanitizeSlug(value: string): string {
    const slug = value
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
    return slug || 'player'
}

function triggerBlobDownload(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

async function exportCurrentPng() {
    isExportingSingle.value = true
    try {
        const bytes = await renderScoreboardToPngBytes(previewSnapshot.value, {
            playerName: playerName.value,
            showPlayerName: showPlayerName.value,
            themeId: themeId.value,
            cardOpacity: cardOpacity.value,
            scale: exportScale.value
        })
        const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'image/png' })
        const slug = sanitizeSlug(playerName.value)
        const filename = `bowling-${slug}-t${String(previewStep.value).padStart(2, '0')}-${previewSnapshot.value.currentScore}.png`
        triggerBlobDownload(blob, filename)
        notify(t('bowling_exported_single_msg', { filename }))
    } finally {
        isExportingSingle.value = false
    }
}

async function exportLiveUpdateZip() {
    const steps = liveStepList.value
    if (steps.length === 0) return

    isExportingZip.value = true
    exportProgress.value = 0
    try {
        const entries: Array<{ name: string; data: Uint8Array }> = []
        const renderOptions = {
            playerName: playerName.value,
            showPlayerName: showPlayerName.value,
            themeId: themeId.value,
            cardOpacity: cardOpacity.value,
            scale: exportScale.value
        }

        for (let i = 0; i < steps.length; i++) {
            const step = steps[i]
            const data = await renderScoreboardToPngBytes(step.snapshot, renderOptions)
            entries.push({ name: step.filename, data })
            exportProgress.value = Math.round(((i + 1) / steps.length) * 100)
        }

        const zipBlob = createZipBlob(entries)
        const slug = sanitizeSlug(playerName.value)
        const filename = `bowling-${slug}-live-updates-${steps.length}imgs.zip`
        triggerBlobDownload(zipBlob, filename)
        notify(t('bowling_exported_zip_msg', { count: steps.length, filename }))
    } finally {
        isExportingZip.value = false
        exportProgress.value = 0
    }
}

// Lifecycle
onMounted(async () => {
    restoreState()
    if (typeof document !== 'undefined' && document.fonts?.ready) {
        await document.fonts.ready
    }
    drawPreview()
    window.addEventListener('keydown', onGlobalKeyDown)
})

onBeforeUnmount(() => {
    stopReplay()
    window.removeEventListener('keydown', onGlobalKeyDown)
})
</script>

<style scoped>
.bowling-hero {
    background: linear-gradient(135deg, #1e2737 0%, #364052 60%, #4f5a6c 100%);
}

.preview-stage {
    min-height: 180px;
    overflow: hidden;
    border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.backdrop-checker {
    background-color: #f4f4f5;
    background-image: repeating-conic-gradient(#e4e4e7 0% 25%, #f4f4f5 0% 50%);
    background-size: 20px 20px;
}

.export-btn {
    height: auto !important;
    min-height: 46px !important;
    padding-top: 10px !important;
    padding-bottom: 10px !important;
    white-space: normal !important;
    line-height: 1.25 !important;
}

.export-btn :deep(.v-btn__content) {
    white-space: normal !important;
    text-align: center;
}

.backdrop-dark {
    background: radial-gradient(circle at top, #1f2937 0%, #090d14 100%);
}

.backdrop-light {
    background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
}

.scoreboard-canvas {
    display: block;
    max-width: 100%;
    height: auto;
    cursor: pointer;
}

.scoreboard-canvas:focus-visible {
    outline: 3px solid rgb(var(--v-theme-primary));
    outline-offset: 4px;
}

.keypad-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(64px, 1fr));
    gap: 8px;
}

.keypad-btn {
    min-height: 48px !important;
    min-width: 48px !important;
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
}

@media (max-width: 480px) {
    .stats-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

.stat-tile {
    border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
    background-color: rgba(var(--v-theme-surface-variant), 0.25);
}

.theme-swatch {
    display: inline-block;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 2px solid;
}

.visually-hidden {
    position: absolute !important;
    clip-path: inset(50%) !important;
    overflow: hidden !important;
    width: 1px !important;
    height: 1px !important;
    margin: -1px !important;
    padding: 0 !important;
    border: 0 !important;
    white-space: nowrap !important;
}
</style>

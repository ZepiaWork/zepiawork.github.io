<template>
    <v-container class="pa-4 pa-md-6">
        <PageHeader />
        <v-row justify="center">
            <v-col cols="12" md="10" lg="8">
                <v-card class="elevation-3 rounded-xl overflow-hidden">
                    <v-card-title class="text-headline-medium text-md-headline-large text-center py-6 font-weight-bold">
                        {{ t('timestamp_converter_title') }}
                    </v-card-title>

                    <!-- LIVE BANNER -->
                    <div class="pa-4 bg-primary text-white text-center">
                        <div class="text-caption text-uppercase font-weight-medium opacity-80 mb-1">
                            {{ t('current_timestamp') }}
                        </div>
                        <div class="d-flex justify-center align-center flex-wrap ga-2">
                            <span class="text-h4 text-md-h3 font-weight-bold font-mono">
                                {{ isPaused ? liveSnapshotSeconds : currentLiveSeconds }}
                            </span>
                            <span class="text-body-medium opacity-80 font-mono">
                                .{{ isPaused ? liveSnapshotMs : currentLiveMs }}
                            </span>
                            <v-btn
                                icon="mdi-content-copy"
                                size="small"
                                variant="text"
                                color="white"
                                @click="copyText(String(isPaused ? liveSnapshotSeconds : currentLiveSeconds))"
                            />
                            <v-btn
                                :icon="isPaused ? 'mdi-play' : 'mdi-pause'"
                                size="small"
                                variant="text"
                                color="white"
                                @click="togglePauseLive"
                            />
                        </div>
                        <div class="text-caption mt-1 opacity-90">
                            {{ formatDateTimeLocal(new Date(isPaused ? liveSnapshotDate : Date.now())) }} &bull; UTC: {{ new Date(isPaused ? liveSnapshotDate : Date.now()).toISOString() }}
                        </div>
                    </div>

                    <v-card-text class="pa-4 pa-md-6">
                        <v-tabs
                            v-model="activeTab"
                            color="primary"
                            class="mb-6"
                            density="comfortable"
                            show-arrows
                        >
                            <v-tab value="converter" prepend-icon="mdi-swap-horizontal">{{ t('tab_converter') }}</v-tab>
                            <v-tab value="timezones" prepend-icon="mdi-earth">{{ t('tab_timezones') }}</v-tab>
                            <v-tab value="duration" prepend-icon="mdi-timer-outline">{{ t('tab_duration') }}</v-tab>
                        </v-tabs>

                        <v-tabs-window v-model="activeTab">
                            <!-- TAB 1: EPOCH CONVERTER -->
                            <v-tabs-window-item value="converter">
                                <v-row>
                                    <!-- Timestamp to Date -->
                                    <v-col cols="12" md="6">
                                        <v-card variant="outlined" class="pa-4 rounded-lg h-100">
                                            <v-card-subtitle class="text-title-medium font-weight-bold mb-3 px-0">
                                                Timestamp &rarr; Human Date
                                            </v-card-subtitle>

                                            <div class="d-flex ga-2 mb-3">
                                                <v-text-field
                                                    v-model="inputTimestamp"
                                                    :label="t('enter_timestamp')"
                                                    type="number"
                                                    variant="outlined"
                                                    density="comfortable"
                                                    hide-details
                                                    class="font-mono"
                                                />
                                                <v-btn-toggle
                                                    v-model="timestampUnit"
                                                    mandatory
                                                    density="compact"
                                                    variant="outlined"
                                                    color="primary"
                                                >
                                                    <v-btn value="s">s</v-btn>
                                                    <v-btn value="ms">ms</v-btn>
                                                </v-btn-toggle>
                                            </div>

                                            <!-- Quick Adjust Offsets -->
                                            <div class="d-flex flex-wrap ga-1 mb-4">
                                                <v-btn size="x-small" variant="tonal" @click="setTimestampNow">Now</v-btn>
                                                <v-btn size="x-small" variant="tonal" @click="adjustTimestamp(-3600)">-1h</v-btn>
                                                <v-btn size="x-small" variant="tonal" @click="adjustTimestamp(3600)">+1h</v-btn>
                                                <v-btn size="x-small" variant="tonal" @click="adjustTimestamp(-86400)">-1d</v-btn>
                                                <v-btn size="x-small" variant="tonal" @click="adjustTimestamp(86400)">+1d</v-btn>
                                            </div>

                                            <!-- Formatted Output Items -->
                                            <div class="d-flex flex-column ga-2">
                                                <div class="pa-2 bg-surface-variant rounded">
                                                    <div class="text-caption text-medium-emphasis">{{ t('format_local') }}</div>
                                                    <div class="text-body-medium font-weight-medium text-break">{{ outputDateLocal }}</div>
                                                </div>
                                                <div class="pa-2 bg-surface-variant rounded">
                                                    <div class="text-caption text-medium-emphasis">{{ t('format_utc') }}</div>
                                                    <div class="text-body-medium font-mono text-break">{{ outputDateUtc }}</div>
                                                </div>
                                                <div class="pa-2 bg-surface-variant rounded">
                                                    <div class="text-caption text-medium-emphasis">{{ t('format_relative') }}</div>
                                                    <div class="text-body-medium text-break">{{ outputDateRelative }}</div>
                                                </div>
                                            </div>
                                        </v-card>
                                    </v-col>

                                    <!-- Date to Timestamp -->
                                    <v-col cols="12" md="6">
                                        <v-card variant="outlined" class="pa-4 rounded-lg h-100">
                                            <v-card-subtitle class="text-title-medium font-weight-bold mb-3 px-0">
                                                Human Date &rarr; Timestamp
                                            </v-card-subtitle>

                                            <v-text-field
                                                v-model="inputDatetime"
                                                :label="t('enter_datetime')"
                                                type="datetime-local"
                                                variant="outlined"
                                                density="comfortable"
                                                class="mb-4"
                                                hide-details
                                            />

                                            <div class="d-flex flex-column ga-3">
                                                <v-text-field
                                                    :model-value="dateToTimestampSeconds"
                                                    label="Seconds"
                                                    readonly
                                                    variant="outlined"
                                                    density="comfortable"
                                                    append-inner-icon="mdi-content-copy"
                                                    class="font-mono"
                                                    hide-details
                                                    @click:append-inner="copyText(String(dateToTimestampSeconds))"
                                                />
                                                <v-text-field
                                                    :model-value="dateToTimestampMs"
                                                    label="Milliseconds"
                                                    readonly
                                                    variant="outlined"
                                                    density="comfortable"
                                                    append-inner-icon="mdi-content-copy"
                                                    class="font-mono"
                                                    hide-details
                                                    @click:append-inner="copyText(String(dateToTimestampMs))"
                                                />
                                            </div>
                                        </v-card>
                                    </v-col>
                                </v-row>
                            </v-tabs-window-item>

                            <!-- TAB 2: TIMEZONE PLANNER -->
                            <v-tabs-window-item value="timezones">
                                <v-card variant="outlined" class="pa-4 rounded-lg mb-6">
                                    <div class="d-flex justify-space-between align-center mb-1">
                                        <span class="text-title-medium font-weight-bold">{{ t('scrub_hour') }}</span>
                                        <span class="font-mono font-weight-bold text-primary text-h6">
                                            {{ formatMinutesToHour(scrubMinutes) }}
                                        </span>
                                    </div>
                                    <v-slider
                                        v-model="scrubMinutes"
                                        min="0"
                                        max="1440"
                                        step="15"
                                        color="primary"
                                        track-color="surface-variant"
                                        hide-details
                                        class="my-2"
                                    />
                                    <div class="d-flex justify-space-between text-caption text-medium-emphasis">
                                        <span>00:00 (Midnight)</span>
                                        <span>06:00</span>
                                        <span>12:00 (Noon)</span>
                                        <span>18:00</span>
                                        <span>24:00</span>
                                    </div>
                                </v-card>

                                <!-- City Timezone Cards List -->
                                <div class="d-flex flex-column ga-2">
                                    <v-card
                                        v-for="city in cityList"
                                        :key="city.zone"
                                        variant="outlined"
                                        class="pa-3 rounded-lg"
                                    >
                                        <div class="d-flex justify-space-between align-center flex-wrap ga-2">
                                            <div class="d-flex align-center ga-2">
                                                <v-avatar size="32" color="primary" variant="tonal" class="font-weight-bold text-caption">
                                                    {{ city.flag }}
                                                </v-avatar>
                                                <div>
                                                    <div class="text-title-medium font-weight-bold leading-tight">{{ city.name }}</div>
                                                    <div class="text-caption text-medium-emphasis">{{ city.zone }} ({{ city.offset }})</div>
                                                </div>
                                            </div>

                                            <div class="d-flex align-center ga-3">
                                                <!-- Working Hour Badge -->
                                                <v-chip
                                                    :color="getWorkStatus(city.zone).color"
                                                    size="small"
                                                    variant="flat"
                                                >
                                                    {{ getWorkStatus(city.zone).label }}
                                                </v-chip>
                                                <div class="text-right">
                                                    <div class="text-h6 font-mono font-weight-bold leading-tight">
                                                        {{ getScrubbedCityTime(city.zone).time }}
                                                    </div>
                                                    <div class="text-caption text-medium-emphasis">
                                                        {{ getScrubbedCityTime(city.zone).date }}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </v-card>
                                </div>
                            </v-tabs-window-item>

                            <!-- TAB 3: DURATION CALCULATOR -->
                            <v-tabs-window-item value="duration">
                                <v-card variant="outlined" class="pa-4 rounded-lg mb-6">
                                    <v-row>
                                        <v-col cols="12" sm="6">
                                            <v-text-field
                                                v-model="durationStart"
                                                :label="t('start_date')"
                                                type="datetime-local"
                                                variant="outlined"
                                                density="comfortable"
                                            />
                                        </v-col>
                                        <v-col cols="12" sm="6">
                                            <v-text-field
                                                v-model="durationEnd"
                                                :label="t('end_date')"
                                                type="datetime-local"
                                                variant="outlined"
                                                density="comfortable"
                                            />
                                        </v-col>
                                    </v-row>

                                    <!-- Duration Breakdown Grid -->
                                    <v-row class="text-center">
                                        <v-col cols="6" sm="3">
                                            <v-card variant="tonal" color="primary" class="pa-3 rounded-lg">
                                                <div class="text-h5 font-weight-bold font-mono">{{ durationDiff.days }}</div>
                                                <div class="text-caption">{{ t('total_days') }}</div>
                                            </v-card>
                                        </v-col>
                                        <v-col cols="6" sm="3">
                                            <v-card variant="tonal" color="primary" class="pa-3 rounded-lg">
                                                <div class="text-h5 font-weight-bold font-mono">{{ durationDiff.hours }}</div>
                                                <div class="text-caption">{{ t('total_hours') }}</div>
                                            </v-card>
                                        </v-col>
                                        <v-col cols="6" sm="3">
                                            <v-card variant="tonal" color="primary" class="pa-3 rounded-lg">
                                                <div class="text-h5 font-weight-bold font-mono">{{ durationDiff.minutes }}</div>
                                                <div class="text-caption">{{ t('total_minutes') }}</div>
                                            </v-card>
                                        </v-col>
                                        <v-col cols="6" sm="3">
                                            <v-card variant="tonal" color="success" class="pa-3 rounded-lg">
                                                <div class="text-h5 font-weight-bold font-mono">{{ durationDiff.businessDays }}</div>
                                                <div class="text-caption">{{ t('business_days') }}</div>
                                            </v-card>
                                        </v-col>
                                    </v-row>
                                </v-card>
                            </v-tabs-window-item>
                        </v-tabs-window>
                    </v-card-text>
                </v-card>
            </v-col>
        </v-row>

        <v-snackbar v-model="snackbar" :timeout="2000" color="success">
            {{ t('copied_to_clipboard') }}
        </v-snackbar>
    </v-container>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/Core/PageHeader.vue'

const { t } = useI18n()

const activeTab = ref('converter')
const snackbar = ref(false)

// Live Ticker State
const currentLiveSeconds = ref(Math.floor(Date.now() / 1000))
const currentLiveMs = ref(String(Date.now() % 1000).padStart(3, '0'))
const isPaused = ref(false)
const liveSnapshotSeconds = ref(currentLiveSeconds.value)
const liveSnapshotMs = ref(currentLiveMs.value)
const liveSnapshotDate = ref(Date.now())
let tickerInterval: number | null = null

// Tab 1: Epoch Converter
const inputTimestamp = ref<string>(String(Math.floor(Date.now() / 1000)))
const timestampUnit = ref<'s' | 'ms'>('s')
const inputDatetime = ref<string>(new Date().toISOString().slice(0, 16))

// Tab 2: Timezone Planner
const scrubMinutes = ref<number>(new Date().getHours() * 60 + new Date().getMinutes())
const cityList = [
    { name: 'Bangkok', zone: 'Asia/Bangkok', offset: 'UTC+7', flag: 'TH' },
    { name: 'Tokyo', zone: 'Asia/Tokyo', offset: 'UTC+9', flag: 'JP' },
    { name: 'Berlin', zone: 'Europe/Berlin', offset: 'UTC+1', flag: 'DE' },
    { name: 'London', zone: 'Europe/London', offset: 'UTC+0', flag: 'GB' },
    { name: 'New York', zone: 'America/New_York', offset: 'UTC-5', flag: 'US' },
    { name: 'San Francisco', zone: 'America/Los_Angeles', offset: 'UTC-8', flag: 'US' },
    { name: 'Sydney', zone: 'Australia/Sydney', offset: 'UTC+10', flag: 'AU' },
]

// Tab 3: Duration Calculator
const now = new Date()
const nextWeek = new Date(now.getTime() + 7 * 86400 * 1000)
const durationStart = ref<string>(now.toISOString().slice(0, 16))
const durationEnd = ref<string>(nextWeek.toISOString().slice(0, 16))

function formatDateTimeLocal(d: Date): string {
    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'full',
        timeStyle: 'medium',
    }).format(d)
}

function togglePauseLive() {
    isPaused.value = !isPaused.value
    if (isPaused.value) {
        liveSnapshotSeconds.value = currentLiveSeconds.value
        liveSnapshotMs.value = currentLiveMs.value
        liveSnapshotDate.value = Date.now()
    }
}

// Convert input timestamp to Date
const parsedInputDate = computed(() => {
    const num = Number(inputTimestamp.value)
    if (isNaN(num)) return new Date(NaN)
    return new Date(timestampUnit.value === 's' ? num * 1000 : num)
})

const outputDateLocal = computed(() => {
    if (isNaN(parsedInputDate.value.getTime())) return 'Invalid Date'
    return formatDateTimeLocal(parsedInputDate.value)
})

const outputDateUtc = computed(() => {
    if (isNaN(parsedInputDate.value.getTime())) return 'Invalid Date'
    return parsedInputDate.value.toISOString()
})

const outputDateRelative = computed(() => {
    if (isNaN(parsedInputDate.value.getTime())) return 'Invalid Date'
    const diffSec = Math.round((parsedInputDate.value.getTime() - Date.now()) / 1000)
    const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

    if (Math.abs(diffSec) < 60) return rtf.format(diffSec, 'second')
    if (Math.abs(diffSec) < 3600) return rtf.format(Math.round(diffSec / 60), 'minute')
    if (Math.abs(diffSec) < 86400) return rtf.format(Math.round(diffSec / 3600), 'hour')
    return rtf.format(Math.round(diffSec / 86400), 'day')
})

function setTimestampNow() {
    inputTimestamp.value = String(Math.floor(Date.now() / (timestampUnit.value === 's' ? 1000 : 1)))
}

function adjustTimestamp(deltaSeconds: number) {
    const num = Number(inputTimestamp.value) || 0
    const add = timestampUnit.value === 's' ? deltaSeconds : deltaSeconds * 1000
    inputTimestamp.value = String(num + add)
}

// Date to Timestamp conversion
const dateToTimestampSeconds = computed(() => {
    const d = new Date(inputDatetime.value)
    return isNaN(d.getTime()) ? 0 : Math.floor(d.getTime() / 1000)
})

const dateToTimestampMs = computed(() => {
    const d = new Date(inputDatetime.value)
    return isNaN(d.getTime()) ? 0 : d.getTime()
})

// Timezone Scrubber Helpers
function formatMinutesToHour(minutes: number): string {
    const h = Math.floor(minutes / 60) % 24
    const m = Math.floor(minutes % 60)
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

const baseScrubDate = computed(() => {
    const d = new Date()
    d.setHours(0, scrubMinutes.value, 0, 0)
    return d
})

function getScrubbedCityTime(timeZone: string): { time: string; date: string } {
    try {
        const timeStr = new Intl.DateTimeFormat('en-US', {
            timeZone,
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        }).format(baseScrubDate.value)

        const dateStr = new Intl.DateTimeFormat('en-US', {
            timeZone,
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        }).format(baseScrubDate.value)

        return { time: timeStr, date: dateStr }
    } catch {
        return { time: '--:--', date: '---' }
    }
}

function getWorkStatus(timeZone: string): { label: string; color: string } {
    try {
        const hourStr = new Intl.DateTimeFormat('en-US', {
            timeZone,
            hour: 'numeric',
            hour12: false
        }).format(baseScrubDate.value)
        const hour = parseInt(hourStr, 10)

        if (hour >= 9 && hour < 18) {
            return { label: 'Work 09:00-18:00', color: 'success' }
        } else if (hour >= 18 && hour < 22) {
            return { label: 'Evening', color: 'warning' }
        } else {
            return { label: 'Night', color: 'secondary' }
        }
    } catch {
        return { label: 'Unknown', color: 'secondary' }
    }
}

// Duration Calculator
const durationDiff = computed(() => {
    const start = new Date(durationStart.value).getTime()
    const end = new Date(durationEnd.value).getTime()
    if (isNaN(start) || isNaN(end) || end < start) {
        return { days: 0, hours: 0, minutes: 0, businessDays: 0 }
    }

    const diffMs = end - start
    const days = Math.floor(diffMs / (86400 * 1000))
    const hours = Math.floor(diffMs / (3600 * 1000))
    const minutes = Math.floor(diffMs / (60 * 1000))

    // Calculate business days
    let bDays = 0
    const cur = new Date(start)
    while (cur.getTime() <= end) {
        const dayOfWeek = cur.getDay()
        if (dayOfWeek !== 0 && dayOfWeek !== 6) {
            bDays++
        }
        cur.setDate(cur.getDate() + 1)
    }

    return { days, hours, minutes, businessDays: bDays }
})

function copyText(str: string) {
    if (!str) return
    navigator.clipboard.writeText(str)
    snackbar.value = true
}

onMounted(() => {
    tickerInterval = window.setInterval(() => {
        const nowMs = Date.now()
        currentLiveSeconds.value = Math.floor(nowMs / 1000)
        currentLiveMs.value = String(nowMs % 1000).padStart(3, '0')
    }, 1000)
})

onUnmounted(() => {
    if (tickerInterval) clearInterval(tickerInterval)
})
</script>

<style scoped>
.font-mono {
    font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
}
</style>

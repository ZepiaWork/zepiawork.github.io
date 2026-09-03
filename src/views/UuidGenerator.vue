<template>
    <v-container class="pa-4 pa-md-6">
        <PageHeader />
        <v-row justify="center">
            <v-col cols="12" md="10" lg="8">
                <v-card class="elevation-3 rounded-xl overflow-hidden">
                    <v-card-title class="text-headline-medium text-md-headline-large text-center py-6 font-weight-bold">
                        {{ t('uuid_generator_title') }}
                    </v-card-title>

                    <v-card-text class="pa-4 pa-md-6">
                        <v-tabs
                            v-model="activeTab"
                            color="primary"
                            class="mb-6"
                            density="comfortable"
                            show-arrows
                        >
                            <v-tab value="uuid" prepend-icon="mdi-identifier">{{ t('tab_uuid') }}</v-tab>
                            <v-tab value="password" prepend-icon="mdi-shield-key-outline">{{ t('tab_password') }}</v-tab>
                        </v-tabs>

                        <v-tabs-window v-model="activeTab">
                            <!-- TAB 1: UUID / GUID -->
                            <v-tabs-window-item value="uuid">
                                <v-card variant="outlined" class="pa-4 rounded-lg mb-6">
                                    <v-row>
                                        <v-col cols="12" sm="6">
                                            <v-select
                                                v-model="uuidVersion"
                                                :label="t('uuid_version')"
                                                :items="[
                                                    { title: 'UUID v4 (Random)', value: 'v4' },
                                                    { title: 'UUID v7 (Time-Ordered)', value: 'v7' }
                                                ]"
                                                item-title="title"
                                                item-value="value"
                                                variant="outlined"
                                                density="comfortable"
                                            />
                                        </v-col>
                                        <v-col cols="12" sm="6">
                                            <div class="d-flex justify-space-between align-center mb-1">
                                                <span class="text-body-medium font-weight-medium">{{ t('uuid_quantity') }}</span>
                                                <span class="font-weight-bold text-primary">{{ uuidQuantity }}</span>
                                            </div>
                                            <v-slider
                                                v-model="uuidQuantity"
                                                min="1"
                                                max="100"
                                                step="1"
                                                color="primary"
                                                hide-details
                                            />
                                        </v-col>
                                    </v-row>

                                    <!-- Formatting Options -->
                                    <div class="d-flex flex-wrap ga-4 mt-2">
                                        <v-checkbox
                                            v-model="uuidHyphens"
                                            :label="t('uuid_hyphens')"
                                            density="compact"
                                            hide-details
                                        />
                                        <v-checkbox
                                            v-model="uuidUppercase"
                                            :label="t('uuid_uppercase')"
                                            density="compact"
                                            hide-details
                                        />
                                        <v-checkbox
                                            v-model="uuidBraces"
                                            :label="t('uuid_braces')"
                                            density="compact"
                                            hide-details
                                        />
                                        <v-checkbox
                                            v-model="uuidQuotes"
                                            :label="t('uuid_quotes')"
                                            density="compact"
                                            hide-details
                                        />
                                    </div>

                                    <v-btn
                                        color="primary"
                                        size="large"
                                        block
                                        rounded="lg"
                                        prepend-icon="mdi-refresh"
                                        class="mt-4"
                                        @click="generateUuids"
                                    >
                                        {{ t('generate_uuids') }}
                                    </v-btn>
                                </v-card>

                                <!-- Generated UUIDs Display -->
                                <v-card variant="outlined" class="pa-4 rounded-lg">
                                    <div class="d-flex justify-space-between align-center mb-3 flex-wrap ga-2">
                                        <span class="text-title-medium font-weight-bold">
                                            Generated ({{ generatedUuids.length }})
                                        </span>
                                        <div class="d-flex ga-1">
                                            <v-btn
                                                size="small"
                                                variant="text"
                                                color="primary"
                                                prepend-icon="mdi-content-copy"
                                                @click="copyAllUuids"
                                            >
                                                {{ t('copy_all') }}
                                            </v-btn>
                                            <v-btn
                                                size="small"
                                                variant="text"
                                                color="primary"
                                                prepend-icon="mdi-file-delimited-outline"
                                                @click="exportUuidCsv"
                                            >
                                                CSV
                                            </v-btn>
                                            <v-btn
                                                size="small"
                                                variant="text"
                                                color="primary"
                                                prepend-icon="mdi-file-document-outline"
                                                @click="exportUuidTxt"
                                            >
                                                TXT
                                            </v-btn>
                                        </div>
                                    </div>

                                    <div style="max-height: 320px; overflow-y: auto;" class="d-flex flex-column ga-2">
                                        <v-text-field
                                            v-for="(id, idx) in generatedUuids"
                                            :key="idx"
                                            :model-value="id"
                                            variant="outlined"
                                            density="compact"
                                            readonly
                                            hide-details
                                            append-inner-icon="mdi-content-copy"
                                            class="font-mono"
                                            @click:append-inner="copyText(id)"
                                        />
                                    </div>
                                </v-card>
                            </v-tabs-window-item>

                            <!-- TAB 2: PASSWORD & PASSPHRASE -->
                            <v-tabs-window-item value="password">
                                <v-card variant="outlined" class="pa-4 rounded-lg mb-6">
                                    <!-- Mode Toggle -->
                                    <div class="d-flex justify-center mb-4">
                                        <v-btn-toggle
                                            v-model="pwdMode"
                                            mandatory
                                            color="primary"
                                            variant="outlined"
                                            rounded="pill"
                                            density="comfortable"
                                        >
                                            <v-btn value="random">{{ t('password_mode_random') }}</v-btn>
                                            <v-btn value="passphrase">{{ t('password_mode_passphrase') }}</v-btn>
                                        </v-btn-toggle>
                                    </div>

                                    <!-- Random Characters Mode Controls -->
                                    <div v-if="pwdMode === 'random'">
                                        <div class="d-flex justify-space-between align-center mb-1">
                                            <span class="text-body-medium font-weight-medium">{{ t('password_length') }}</span>
                                            <span class="font-weight-bold text-primary">{{ pwdLength }}</span>
                                        </div>
                                        <v-slider
                                            v-model="pwdLength"
                                            min="6"
                                            max="64"
                                            step="1"
                                            color="primary"
                                            class="mb-4"
                                            hide-details
                                        />

                                        <v-row class="mb-2">
                                            <v-col cols="12" sm="6" class="py-1">
                                                <v-checkbox v-model="pwdUpper" :label="t('password_uppercase')" density="compact" hide-details />
                                            </v-col>
                                            <v-col cols="12" sm="6" class="py-1">
                                                <v-checkbox v-model="pwdLower" :label="t('password_lowercase')" density="compact" hide-details />
                                            </v-col>
                                            <v-col cols="12" sm="6" class="py-1">
                                                <v-checkbox v-model="pwdNumbers" :label="t('password_numbers')" density="compact" hide-details />
                                            </v-col>
                                            <v-col cols="12" sm="6" class="py-1">
                                                <v-checkbox v-model="pwdSymbols" :label="t('password_symbols')" density="compact" hide-details />
                                            </v-col>
                                            <v-col cols="12" class="py-1">
                                                <v-checkbox v-model="pwdExcludeAmbiguous" :label="t('password_exclude_ambiguous')" density="compact" hide-details />
                                            </v-col>
                                        </v-row>
                                    </div>

                                    <!-- Memorable Passphrase Mode Controls -->
                                    <div v-else>
                                        <div class="d-flex justify-space-between align-center mb-1">
                                            <span class="text-body-medium font-weight-medium">{{ t('passphrase_words') }}</span>
                                            <span class="font-weight-bold text-primary">{{ phraseWordCount }}</span>
                                        </div>
                                        <v-slider
                                            v-model="phraseWordCount"
                                            min="3"
                                            max="8"
                                            step="1"
                                            color="primary"
                                            class="mb-4"
                                            hide-details
                                        />

                                        <v-row class="mb-2">
                                            <v-col cols="12" sm="6">
                                                <v-text-field
                                                    v-model="phraseSeparator"
                                                    :label="t('passphrase_separator')"
                                                    variant="outlined"
                                                    density="compact"
                                                    hide-details
                                                />
                                            </v-col>
                                            <v-col cols="12" sm="6">
                                                <v-checkbox
                                                    v-model="phraseCapitalize"
                                                    label="Capitalize Words"
                                                    density="compact"
                                                    hide-details
                                                />
                                                <v-checkbox
                                                    v-model="phraseIncludeNumber"
                                                    label="Append Random Number"
                                                    density="compact"
                                                    hide-details
                                                />
                                            </v-col>
                                        </v-row>
                                    </div>

                                    <v-btn
                                        color="primary"
                                        size="large"
                                        block
                                        rounded="lg"
                                        prepend-icon="mdi-refresh"
                                        class="mt-4"
                                        @click="generatePasswords"
                                    >
                                        {{ t('generate_passwords') }}
                                    </v-btn>
                                </v-card>

                                <!-- Password Results & Strength Bar -->
                                <v-card variant="outlined" class="pa-4 rounded-lg">
                                    <div class="mb-4">
                                        <div class="d-flex justify-space-between align-center text-body-small font-weight-bold mb-1">
                                            <span>{{ t('password_strength') }}: {{ strengthLabel }} ({{ entropyBits }} bits)</span>
                                        </div>
                                        <v-progress-linear
                                            :model-value="strengthProgress"
                                            :color="strengthColor"
                                            height="10"
                                            rounded
                                        />
                                    </div>

                                    <div class="d-flex flex-column ga-2">
                                        <v-text-field
                                            v-for="(pwd, idx) in generatedPasswords"
                                            :key="idx"
                                            :model-value="pwd"
                                            variant="outlined"
                                            density="comfortable"
                                            readonly
                                            hide-details
                                            append-inner-icon="mdi-content-copy"
                                            class="font-mono text-body-large"
                                            @click:append-inner="copyText(pwd)"
                                        />
                                    </div>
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
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/Core/PageHeader.vue'

const { t } = useI18n()

const activeTab = ref('uuid')
const snackbar = ref(false)

// UUID State
const uuidVersion = ref<'v4' | 'v7'>('v4')
const uuidQuantity = ref(5)
const uuidHyphens = ref(true)
const uuidUppercase = ref(false)
const uuidBraces = ref(false)
const uuidQuotes = ref(false)
const generatedUuids = ref<string[]>([])

// Password State
const pwdMode = ref<'random' | 'passphrase'>('random')
const pwdLength = ref(16)
const pwdUpper = ref(true)
const pwdLower = ref(true)
const pwdNumbers = ref(true)
const pwdSymbols = ref(true)
const pwdExcludeAmbiguous = ref(true)

// Passphrase State
const phraseWordCount = ref(4)
const phraseSeparator = ref('-')
const phraseCapitalize = ref(true)
const phraseIncludeNumber = ref(true)

const generatedPasswords = ref<string[]>([])

// Memorable words dictionary for passphrase
const wordList = [
    'autumn', 'banana', 'breeze', 'bridge', 'candle', 'carpet', 'castle', 'cherry', 'clover',
    'comet', 'coral', 'cradle', 'crater', 'crystal', 'desert', 'dolphin', 'dragon', 'eagle',
    'echo', 'emerald', 'falcon', 'feather', 'forest', 'galaxy', 'garden', 'geyser', 'glacier',
    'harbor', 'island', 'jungle', 'lagoon', 'lantern', 'meadow', 'meteor', 'miracle', 'monarch',
    'morning', 'mountain', 'nebula', 'ocean', 'orbit', 'orchid', 'pebble', 'phoenix', 'planet',
    'prairie', 'quartz', 'rainbow', 'ravine', 'river', 'rocket', 'safari', 'shadow', 'silver',
    'summit', 'sunburst', 'thunder', 'timber', 'tornado', 'valley', 'velvet', 'volcano', 'voyage',
    'whisper', 'willow', 'winter', 'wizard', 'zenith', 'zephyr'
]

// UUID v7 Generator (RFC 9562)
function generateUuidV7(): string {
    const timestamp = Date.now()
    const bytes = new Uint8Array(16)
    crypto.getRandomValues(bytes)

    // Timestamp 48 bits (big endian)
    bytes[0] = (timestamp / 0x10000000000) & 0xff
    bytes[1] = (timestamp / 0x100000000) & 0xff
    bytes[2] = (timestamp / 0x1000000) & 0xff
    bytes[3] = (timestamp / 0x10000) & 0xff
    bytes[4] = (timestamp / 0x100) & 0xff
    bytes[5] = timestamp & 0xff

    // Version 7 (0111) in bytes[6] high nibble
    bytes[6] = (bytes[6] & 0x0f) | 0x70

    // Variant 10 in bytes[8] high bits
    bytes[8] = (bytes[8] & 0x3f) | 0x80

    let hex = ''
    for (let i = 0; i < 16; i++) {
        hex += bytes[i].toString(16).padStart(2, '0')
    }
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`
}

function formatSingleUuid(raw: string): string {
    let result = raw
    if (!uuidHyphens.value) {
        result = result.replace(/-/g, '')
    }
    if (uuidUppercase.value) {
        result = result.toUpperCase()
    } else {
        result = result.toLowerCase()
    }
    if (uuidBraces.value) {
        result = `{${result}}`
    }
    if (uuidQuotes.value) {
        result = `"${result}"`
    }
    return result
}

function generateUuids() {
    const list: string[] = []
    for (let i = 0; i < uuidQuantity.value; i++) {
        const raw = uuidVersion.value === 'v7' ? generateUuidV7() : crypto.randomUUID()
        list.push(formatSingleUuid(raw))
    }
    generatedUuids.value = list
}

function generateSinglePassword(): string {
    if (pwdMode.value === 'passphrase') {
        const selectedWords: string[] = []
        for (let i = 0; i < phraseWordCount.value; i++) {
            const randIndex = Math.floor(Math.random() * wordList.length)
            let word = wordList[randIndex]
            if (phraseCapitalize.value) {
                word = word.charAt(0).toUpperCase() + word.slice(1)
            }
            selectedWords.push(word)
        }
        let result = selectedWords.join(phraseSeparator.value)
        if (phraseIncludeNumber.value) {
            const randNum = Math.floor(Math.random() * 90 + 10)
            result += `${phraseSeparator.value}${randNum}`
        }
        return result
    }

    let chars = ''
    if (pwdUpper.value) chars += pwdExcludeAmbiguous.value ? 'ABCDEFGHJKLMNPQRSTUVWXYZ' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    if (pwdLower.value) chars += pwdExcludeAmbiguous.value ? 'abcdefghijkmnopqrstuvwxyz' : 'abcdefghijklmnopqrstuvwxyz'
    if (pwdNumbers.value) chars += pwdExcludeAmbiguous.value ? '23456789' : '0123456789'
    if (pwdSymbols.value) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?'

    if (!chars) chars = 'abcdefghijklmnopqrstuvwxyz'

    const array = new Uint32Array(pwdLength.value)
    crypto.getRandomValues(array)
    let password = ''
    for (let i = 0; i < pwdLength.value; i++) {
        password += chars[array[i] % chars.length]
    }
    return password
}

function generatePasswords() {
    const list: string[] = []
    for (let i = 0; i < 5; i++) {
        list.push(generateSinglePassword())
    }
    generatedPasswords.value = list
}

// Entropy calculation
const entropyBits = computed(() => {
    if (pwdMode.value === 'passphrase') {
        // approx log2(wordList.length) per word + number
        const bitsPerWord = Math.log2(wordList.length)
        let bits = phraseWordCount.value * bitsPerWord
        if (phraseIncludeNumber.value) bits += Math.log2(90)
        return Math.round(bits)
    }

    let pool = 0
    if (pwdUpper.value) pool += 26
    if (pwdLower.value) pool += 26
    if (pwdNumbers.value) pool += 10
    if (pwdSymbols.value) pool += 30
    if (pool === 0) pool = 26

    return Math.round(pwdLength.value * Math.log2(pool))
})

const strengthLabel = computed(() => {
    const b = entropyBits.value
    if (b < 40) return t('strength_weak')
    if (b < 60) return t('strength_fair')
    if (b < 80) return t('strength_strong')
    return t('strength_very_strong')
})

const strengthColor = computed(() => {
    const b = entropyBits.value
    if (b < 40) return 'error'
    if (b < 60) return 'warning'
    if (b < 80) return 'primary'
    return 'success'
})

const strengthProgress = computed(() => {
    return Math.min(Math.max((entropyBits.value / 100) * 100, 10), 100)
})

function copyText(str: string) {
    if (!str) return
    navigator.clipboard.writeText(str)
    snackbar.value = true
}

function copyAllUuids() {
    if (generatedUuids.value.length === 0) return
    navigator.clipboard.writeText(generatedUuids.value.join('\n'))
    snackbar.value = true
}

function exportUuidCsv() {
    const content = 'data:text/csv;charset=utf-8,UUID\n' + generatedUuids.value.map(id => `"${id}"`).join('\n')
    const encoded = encodeURI(content)
    const link = document.createElement('a')
    link.setAttribute('href', encoded)
    link.setAttribute('download', `uuids_${Date.now()}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
}

function exportUuidTxt() {
    const content = 'data:text/plain;charset=utf-8,' + encodeURIComponent(generatedUuids.value.join('\n'))
    const link = document.createElement('a')
    link.setAttribute('href', content)
    link.setAttribute('download', `uuids_${Date.now()}.txt`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
}

onMounted(() => {
    generateUuids()
    generatePasswords()
})
</script>

<style scoped>
.font-mono {
    font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
}
</style>

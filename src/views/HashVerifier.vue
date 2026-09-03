<template>
    <v-container class="pa-4 pa-md-6">
        <PageHeader />
        <v-row justify="center">
            <v-col cols="12" md="10" lg="8">
                <v-card class="elevation-3 rounded-xl overflow-hidden">
                    <v-card-title class="text-headline-medium text-md-headline-large text-center py-6 font-weight-bold">
                        {{ t('hash_verifier_title') }}
                    </v-card-title>

                    <v-card-text class="pa-4 pa-md-6">
                        <!-- Navigation Tabs -->
                        <v-tabs
                            v-model="activeTab"
                            color="primary"
                            class="mb-6"
                            density="comfortable"
                            show-arrows
                        >
                            <v-tab value="text" prepend-icon="mdi-format-text">{{ t('hash_text_tab') }}</v-tab>
                            <v-tab value="file" prepend-icon="mdi-file-check-outline">{{ t('hash_file_tab') }}</v-tab>
                            <v-tab value="hmac" prepend-icon="mdi-key-variant">{{ t('hash_hmac_tab') }}</v-tab>
                        </v-tabs>

                        <!-- Format & Case Options -->
                        <div class="d-flex justify-end align-center mb-4 flex-wrap ga-2">
                            <span class="text-body-small text-medium-emphasis mr-2">Format:</span>
                            <v-btn-toggle
                                v-model="hashFormat"
                                mandatory
                                density="compact"
                                variant="outlined"
                                color="primary"
                                rounded="pill"
                            >
                                <v-btn value="lower">{{ t('lowercase') }}</v-btn>
                                <v-btn value="upper">{{ t('uppercase') }}</v-btn>
                                <v-btn value="base64">Base64</v-btn>
                            </v-btn-toggle>
                        </div>

                        <v-tabs-window v-model="activeTab">
                            <!-- TAB 1: TEXT HASH -->
                            <v-tabs-window-item value="text">
                                <v-card variant="outlined" class="pa-4 rounded-lg mb-6">
                                    <v-textarea
                                        v-model="inputText"
                                        :label="t('hash_input_text')"
                                        :placeholder="t('hash_input_placeholder')"
                                        variant="outlined"
                                        density="comfortable"
                                        rows="3"
                                        auto-grow
                                        clearable
                                        hide-details
                                    />
                                </v-card>

                                <!-- Text Hashes Results List -->
                                <div class="d-flex flex-column ga-3 mb-6">
                                    <v-card
                                        v-for="h in textHashes"
                                        :key="h.algo"
                                        variant="outlined"
                                        class="pa-3 rounded-lg"
                                    >
                                        <div class="d-flex justify-space-between align-center mb-1">
                                            <div class="d-flex align-center ga-2">
                                                <v-chip size="x-small" color="primary" variant="flat" class="font-weight-bold">
                                                    {{ h.algo }}
                                                </v-chip>
                                                <span class="text-caption text-medium-emphasis">{{ h.bits }} bits</span>
                                            </div>
                                            <v-btn
                                                icon="mdi-content-copy"
                                                size="x-small"
                                                variant="text"
                                                color="primary"
                                                @click="copyText(formatHash(h.value))"
                                            />
                                        </div>
                                        <div class="font-mono text-body-medium text-break select-all bg-surface-variant pa-2 rounded">
                                            {{ formatHash(h.value) || '—' }}
                                        </div>
                                    </v-card>
                                </div>
                            </v-tabs-window-item>

                            <!-- TAB 2: FILE CHECKSUM -->
                            <v-tabs-window-item value="file">
                                <div
                                    class="drop-zone pa-8 text-center rounded-xl mb-6 border-dashed"
                                    :class="{ 'drop-active': isDragging }"
                                    @dragover.prevent="isDragging = true"
                                    @dragleave.prevent="isDragging = false"
                                    @drop.prevent="handleFileDrop"
                                    @click="triggerFileInput"
                                >
                                    <input
                                        ref="fileInputRef"
                                        type="file"
                                        class="d-none"
                                        @change="handleFileSelect"
                                    />
                                    <v-icon icon="mdi-cloud-upload-outline" size="48" color="primary" class="mb-2" />
                                    <p class="text-body-large font-weight-bold mb-1">
                                        {{ t('hash_drag_drop_file') }}
                                    </p>
                                    <p class="text-caption text-medium-emphasis mb-0">
                                        All processing happens offline directly in your browser.
                                    </p>
                                </div>

                                <!-- File Metadata & Progress -->
                                <v-card v-if="selectedFile" variant="outlined" class="pa-4 rounded-lg mb-6">
                                    <div class="d-flex justify-space-between align-center flex-wrap ga-2 mb-2">
                                        <div>
                                            <div class="text-title-medium font-weight-bold">{{ selectedFile.name }}</div>
                                            <div class="text-caption text-medium-emphasis">
                                                {{ formatBytes(selectedFile.size) }} &bull; {{ selectedFile.type || 'application/octet-stream' }}
                                            </div>
                                        </div>
                                        <v-chip v-if="isHashingFile" color="warning" size="small" variant="tonal">
                                            <v-progress-circular indeterminate size="16" width="2" class="mr-2" />
                                            {{ t('hash_file_calculating') }}
                                        </v-chip>
                                    </div>
                                    <v-progress-linear
                                        v-if="isHashingFile"
                                        indeterminate
                                        color="primary"
                                        height="6"
                                        rounded
                                        class="my-2"
                                    />
                                </v-card>

                                <!-- File Hashes List -->
                                <div v-if="fileHashes.length > 0" class="d-flex flex-column ga-3 mb-6">
                                    <v-card
                                        v-for="h in fileHashes"
                                        :key="h.algo"
                                        variant="outlined"
                                        class="pa-3 rounded-lg"
                                    >
                                        <div class="d-flex justify-space-between align-center mb-1">
                                            <v-chip size="x-small" color="primary" variant="flat" class="font-weight-bold">
                                                {{ h.algo }}
                                            </v-chip>
                                            <v-btn
                                                icon="mdi-content-copy"
                                                size="x-small"
                                                variant="text"
                                                color="primary"
                                                @click="copyText(formatHash(h.value))"
                                            />
                                        </div>
                                        <div class="font-mono text-body-medium text-break select-all bg-surface-variant pa-2 rounded">
                                            {{ formatHash(h.value) || '—' }}
                                        </div>
                                    </v-card>
                                </div>
                            </v-tabs-window-item>

                            <!-- TAB 3: HMAC GENERATOR -->
                            <v-tabs-window-item value="hmac">
                                <v-card variant="outlined" class="pa-4 rounded-lg mb-6">
                                    <v-row>
                                        <v-col cols="12" md="8">
                                            <v-text-field
                                                v-model="hmacKey"
                                                :label="t('hash_secret_key')"
                                                variant="outlined"
                                                density="comfortable"
                                                placeholder="Enter secret key..."
                                                hide-details
                                            />
                                        </v-col>
                                        <v-col cols="12" md="4">
                                            <v-select
                                                v-model="hmacAlgo"
                                                :label="t('hash_algorithm')"
                                                :items="['SHA-256', 'SHA-512', 'SHA-384', 'SHA-1']"
                                                variant="outlined"
                                                density="comfortable"
                                                hide-details
                                            />
                                        </v-col>
                                    </v-row>
                                    <v-textarea
                                        v-model="hmacText"
                                        :label="t('hash_input_text')"
                                        :placeholder="t('hash_input_placeholder')"
                                        variant="outlined"
                                        density="comfortable"
                                        rows="3"
                                        auto-grow
                                        class="mt-4"
                                        hide-details
                                    />
                                </v-card>

                                <!-- HMAC Result -->
                                <v-card variant="outlined" class="pa-4 rounded-lg mb-6">
                                    <div class="d-flex justify-space-between align-center mb-2">
                                        <v-chip size="small" color="primary" variant="flat">
                                            HMAC ({{ hmacAlgo }})
                                        </v-chip>
                                        <v-btn
                                            icon="mdi-content-copy"
                                            size="small"
                                            variant="text"
                                            color="primary"
                                            @click="copyText(formatHash(hmacResult))"
                                        />
                                    </div>
                                    <div class="font-mono text-body-medium text-break select-all bg-surface-variant pa-3 rounded">
                                        {{ formatHash(hmacResult) || '—' }}
                                    </div>
                                </v-card>
                            </v-tabs-window-item>
                        </v-tabs-window>

                        <!-- CHECK / COMPARE CHECKSUM SECTION -->
                        <v-divider class="my-6" />

                        <v-card variant="tonal" color="surface-variant" class="pa-4 rounded-lg">
                            <v-card-subtitle class="text-title-medium font-weight-bold px-0 mb-2">
                                {{ t('hash_compare_title') }}
                            </v-card-subtitle>
                            <v-text-field
                                v-model="compareHash"
                                :placeholder="t('hash_compare_placeholder')"
                                variant="outlined"
                                density="comfortable"
                                clearable
                                hide-details
                                class="mb-3"
                            />

                            <!-- Match / Mismatch Alert -->
                            <div v-if="compareHash.trim()">
                                <v-alert
                                    v-if="matchedAlgorithm"
                                    type="success"
                                    variant="tonal"
                                    density="comfortable"
                                    class="mb-0"
                                >
                                    <strong>{{ t('hash_match') }}</strong>
                                    Matches <strong>{{ matchedAlgorithm }}</strong>
                                </v-alert>
                                <v-alert
                                    v-else
                                    type="error"
                                    variant="tonal"
                                    density="comfortable"
                                    class="mb-0"
                                >
                                    {{ t('hash_mismatch') }}
                                </v-alert>
                            </div>
                        </v-card>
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
import { ref, watch, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/Core/PageHeader.vue'

const { t } = useI18n()

const activeTab = ref('text')
const hashFormat = ref<'lower' | 'upper' | 'base64'>('lower')
const snackbar = ref(false)

// Text Hashing
const inputText = ref('Hello, Zepia Playground!')
interface HashItem {
    algo: string
    bits: number
    value: string
    rawBytes?: Uint8Array
}
const textHashes = ref<HashItem[]>([])

// File Checksum
const isDragging = ref(false)
const selectedFile = ref<File | null>(null)
const isHashingFile = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)
const fileHashes = ref<HashItem[]>([])

// HMAC
const hmacKey = ref('secret-key-123')
const hmacAlgo = ref('SHA-256')
const hmacText = ref('Hello, Zepia Playground!')
const hmacResult = ref('')

// Checksum Matcher
const compareHash = ref('')

// Utility: Pure JS MD5 implementation
function md5(string: string): string {
    function rotateLeft(lValue: number, iShiftBits: number) {
        return (lValue << iShiftBits) | (lValue >>> (32 - iShiftBits))
    }
    function addUnsigned(lX: number, lY: number) {
        const lX8 = lX & 0x80000000
        const lY8 = lY & 0x80000000
        const lX4 = lX & 0x40000000
        const lY4 = lY & 0x40000000
        const lResult = (lX & 0x3fffffff) + (lY & 0x3fffffff)
        if (lX4 & lY4) return lResult ^ 0x80000000 ^ lX8 ^ lY8
        if (lX4 | lY4) {
            if (lResult & 0x40000000) return lResult ^ 0xc0000000 ^ lX8 ^ lY8
            return lResult ^ 0x40000000 ^ lX8 ^ lY8
        }
        return lResult ^ lX8 ^ lY8
    }
    function F(x: number, y: number, z: number) { return (x & y) | (~x & z) }
    function G(x: number, y: number, z: number) { return (x & z) | (y & ~z) }
    function H(x: number, y: number, z: number) { return x ^ y ^ z }
    function I(x: number, y: number, z: number) { return y ^ (x | ~z) }
    function FF(a: number, b: number, c: number, d: number, x: number, s: number, ac: number) {
        a = addUnsigned(a, addUnsigned(addUnsigned(F(b, c, d), x), ac))
        return addUnsigned(rotateLeft(a, s), b)
    }
    function GG(a: number, b: number, c: number, d: number, x: number, s: number, ac: number) {
        a = addUnsigned(a, addUnsigned(addUnsigned(G(b, c, d), x), ac))
        return addUnsigned(rotateLeft(a, s), b)
    }
    function HH(a: number, b: number, c: number, d: number, x: number, s: number, ac: number) {
        a = addUnsigned(a, addUnsigned(addUnsigned(H(b, c, d), x), ac))
        return addUnsigned(rotateLeft(a, s), b)
    }
    function II(a: number, b: number, c: number, d: number, x: number, s: number, ac: number) {
        a = addUnsigned(a, addUnsigned(addUnsigned(I(b, c, d), x), ac))
        return addUnsigned(rotateLeft(a, s), b)
    }

    const utf8 = new TextEncoder().encode(string)
    const nWords = (((utf8.length + 8) >> 6) + 1) * 16
    const x = new Array(nWords).fill(0)
    for (let i = 0; i < utf8.length; i++) {
        x[i >> 2] |= utf8[i] << ((i % 4) * 8)
    }
    x[utf8.length >> 2] |= 0x80 << ((utf8.length % 4) * 8)
    x[nWords - 2] = utf8.length * 8

    let a = 0x67452301, b = 0xefcdab89, c = 0x98badcfe, d = 0x10325476

    for (let k = 0; k < nWords; k += 16) {
        const AA = a, BB = b, CC = c, DD = d
        a = FF(a, b, c, d, x[k], 7, 0xd76aa478); d = FF(d, a, b, c, x[k+1], 12, 0xe8c7b756)
        c = FF(c, d, a, b, x[k+2], 17, 0x242070db); b = FF(b, c, d, a, x[k+3], 22, 0xc1bdceee)
        a = FF(a, b, c, d, x[k+4], 7, 0xf57c0faf); d = FF(d, a, b, c, x[k+5], 12, 0x4787c62a)
        c = FF(c, d, a, b, x[k+6], 17, 0xa8304613); b = FF(b, c, d, a, x[k+7], 22, 0xfd469501)
        a = FF(a, b, c, d, x[k+8], 7, 0x698098d8); d = FF(d, a, b, c, x[k+9], 12, 0x8b44f7af)
        c = FF(c, d, a, b, x[k+10], 17, 0xffff5bb1); b = FF(b, c, d, a, x[k+11], 22, 0x895cd7be)
        a = FF(a, b, c, d, x[k+12], 7, 0x6b901122); d = FF(d, a, b, c, x[k+13], 12, 0xfd987193)
        c = FF(c, d, a, b, x[k+14], 17, 0xa679438e); b = FF(b, c, d, a, x[k+15], 22, 0x49b40821)

        a = GG(a, b, c, d, x[k+1], 5, 0xf61e2562); d = GG(d, a, b, c, x[k+6], 9, 0xc040b340)
        c = GG(c, d, a, b, x[k+11], 14, 0x265e5a51); b = GG(b, c, d, a, x[k], 20, 0xe9b6c7aa)
        a = GG(a, b, c, d, x[k+5], 5, 0xd62f105d); d = GG(d, a, b, c, x[k+10], 9, 0x02441453)
        c = GG(c, d, a, b, x[k+15], 14, 0xd8a1e681); b = GG(b, c, d, a, x[k+4], 20, 0xe7d3fbc8)
        a = GG(a, b, c, d, x[k+9], 5, 0x21e1cde6); d = GG(d, a, b, c, x[k+14], 9, 0xc33707d6)
        c = GG(c, d, a, b, x[k+3], 14, 0xf4d50d87); b = GG(b, c, d, a, x[k+8], 20, 0x455a14ed)
        a = GG(a, b, c, d, x[k+13], 5, 0xa9e3e905); d = GG(d, a, b, c, x[k+2], 9, 0xfcefa3f8)
        c = GG(c, d, a, b, x[k+7], 14, 0x676f02d9); b = GG(b, c, d, a, x[k+12], 20, 0x8d2a4c8a)

        a = HH(a, b, c, d, x[k+5], 4, 0xfffa3942); d = HH(d, a, b, c, x[k+8], 11, 0x8771f681)
        c = HH(c, d, a, b, x[k+11], 16, 0x6d9d6122); b = HH(b, c, d, a, x[k+14], 23, 0xfde5380c)
        a = HH(a, b, c, d, x[k+1], 4, 0xa4beea44); d = HH(d, a, b, c, x[k+4], 11, 0x4bdecfa9)
        c = HH(c, d, a, b, x[k+7], 16, 0xf6bb4b60); b = HH(b, c, d, a, x[k+10], 23, 0xbebfbc70)
        a = HH(a, b, c, d, x[k+13], 4, 0x289b7ec6); d = HH(d, a, b, c, x[k], 11, 0xeaa127fa)
        c = HH(c, d, a, b, x[k+3], 16, 0xd4ef3085); b = HH(b, c, d, a, x[k+6], 23, 0x04881d05)
        a = HH(a, b, c, d, x[k+9], 4, 0xd9d4d039); d = HH(d, a, b, c, x[k+12], 11, 0xe6db99e5)
        c = HH(c, d, a, b, x[k+15], 16, 0x1fa27cf8); b = HH(b, c, d, a, x[k+2], 23, 0xc4ac5665)

        a = II(a, b, c, d, x[k], 6, 0xf4292244); d = II(d, a, b, c, x[k+7], 10, 0x432aff97)
        c = II(c, d, a, b, x[k+14], 15, 0xab9423a7); b = II(b, c, d, a, x[k+5], 21, 0xfc93a039)
        a = II(a, b, c, d, x[k+12], 6, 0x655b59c3); d = II(d, a, b, c, x[k+3], 10, 0x8f0ccc92)
        c = II(c, d, a, b, x[k+10], 15, 0xffeff47d); b = II(b, c, d, a, x[k+1], 21, 0x85845dd1)
        a = II(a, b, c, d, x[k+8], 6, 0x6fa87e4f); d = II(d, a, b, c, x[k+15], 10, 0xfe2ce6e0)
        c = II(c, d, a, b, x[k+6], 15, 0xa3014314); b = II(b, c, d, a, x[k+13], 21, 0x4e0811a1)
        a = II(a, b, c, d, x[k+4], 6, 0xf7537e82); d = II(d, a, b, c, x[k+11], 10, 0xbd3af235)
        c = II(c, d, a, b, x[k+2], 15, 0x2ad7d2bb); b = II(b, c, d, a, x[k+9], 21, 0xeb86d391)

        a = addUnsigned(a, AA); b = addUnsigned(b, BB); c = addUnsigned(c, CC); d = addUnsigned(d, DD)
    }

    const hex = (n: number) => {
        let s = '', j = 0
        for (; j <= 3; j++) s += ((n >> (j * 8)) & 255).toString(16).padStart(2, '0')
        return s
    }
    return hex(a) + hex(b) + hex(c) + hex(d)
}

function bufferToHex(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer)
    return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
}

function hexToBase64(hexString: string): string {
    if (!hexString) return ''
    const match = hexString.match(/.{1,2}/g)
    if (!match) return ''
    const bytes = new Uint8Array(match.map(byte => parseInt(byte, 16)))
    let binary = ''
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i])
    }
    return btoa(binary)
}

function formatHash(hexValue: string): string {
    if (!hexValue) return ''
    if (hashFormat.value === 'upper') return hexValue.toUpperCase()
    if (hashFormat.value === 'base64') return hexToBase64(hexValue)
    return hexValue.toLowerCase()
}

function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

async function computeTextHashes() {
    const text = inputText.value || ''
    const encoder = new TextEncoder()
    const data = encoder.encode(text)

    const algos: { name: string; standard: string; bits: number }[] = [
        { name: 'SHA-256', standard: 'SHA-256', bits: 256 },
        { name: 'SHA-512', standard: 'SHA-512', bits: 512 },
        { name: 'SHA-1', standard: 'SHA-1', bits: 160 },
        { name: 'SHA-384', standard: 'SHA-384', bits: 384 },
    ]

    const results: HashItem[] = [
        { algo: 'MD5', bits: 128, value: md5(text) }
    ]

    for (const a of algos) {
        try {
            const hashBuffer = await crypto.subtle.digest(a.standard, data)
            results.push({
                algo: a.name,
                bits: a.bits,
                value: bufferToHex(hashBuffer)
            })
        } catch {
            results.push({ algo: a.name, bits: a.bits, value: 'Error' })
        }
    }
    textHashes.value = results
}

async function computeHmac() {
    if (!hmacKey.value || !hmacText.value) {
        hmacResult.value = ''
        return
    }
    try {
        const encoder = new TextEncoder()
        const keyData = encoder.encode(hmacKey.value)
        const cryptoKey = await crypto.subtle.importKey(
            'raw',
            keyData,
            { name: 'HMAC', hash: { name: hmacAlgo.value } },
            false,
            ['sign']
        )
        const signature = await crypto.subtle.sign(
            'HMAC',
            cryptoKey,
            encoder.encode(hmacText.value)
        )
        hmacResult.value = bufferToHex(signature)
    } catch {
        hmacResult.value = 'Error generating HMAC'
    }
}

function triggerFileInput() {
    fileInputRef.value?.click()
}

function handleFileSelect(event: Event) {
    const input = event.target as HTMLInputElement
    if (input.files && input.files[0]) {
        processFile(input.files[0])
    }
}

function handleFileDrop(event: DragEvent) {
    isDragging.value = false
    if (event.dataTransfer?.files && event.dataTransfer.files[0]) {
        processFile(event.dataTransfer.files[0])
    }
}

async function processFile(file: File) {
    selectedFile.value = file
    isHashingFile.value = true
    fileHashes.value = []

    try {
        const buffer = await file.arrayBuffer()
        const sha256 = await crypto.subtle.digest('SHA-256', buffer)
        const sha512 = await crypto.subtle.digest('SHA-512', buffer)
        const sha1 = await crypto.subtle.digest('SHA-1', buffer)

        fileHashes.value = [
            { algo: 'SHA-256', bits: 256, value: bufferToHex(sha256) },
            { algo: 'SHA-512', bits: 512, value: bufferToHex(sha512) },
            { algo: 'SHA-1', bits: 160, value: bufferToHex(sha1) },
        ]
    } catch {
        fileHashes.value = [
            { algo: 'SHA-256', bits: 256, value: 'Error reading file' }
        ]
    } finally {
        isHashingFile.value = false
    }
}

const matchedAlgorithm = computed(() => {
    const query = compareHash.value.trim().toLowerCase()
    if (!query) return null

    // Check active tab hashes
    const listToCheck = activeTab.value === 'file' ? fileHashes.value : textHashes.value
    for (const item of listToCheck) {
        const lowerHex = item.value.toLowerCase()
        const b64 = hexToBase64(lowerHex).toLowerCase()
        if (lowerHex === query || b64 === query) {
            return `${item.algo} (${activeTab.value === 'file' ? 'File' : 'Text'})`
        }
    }
    if (activeTab.value === 'hmac') {
        const lowerHex = hmacResult.value.toLowerCase()
        const b64 = hexToBase64(lowerHex).toLowerCase()
        if (lowerHex === query || b64 === query) {
            return `HMAC (${hmacAlgo.value})`
        }
    }
    return null
})

function copyText(text: string) {
    if (!text) return
    navigator.clipboard.writeText(text)
    snackbar.value = true
}

watch(inputText, () => {
    computeTextHashes()
}, { immediate: true })

watch([hmacKey, hmacAlgo, hmacText], () => {
    computeHmac()
}, { immediate: true })

onMounted(() => {
    computeTextHashes()
    computeHmac()
})
</script>

<style scoped>
.drop-zone {
    border: 2px dashed rgba(var(--v-border-color), 0.5);
    background: rgba(var(--v-theme-surface-variant), 0.2);
    cursor: pointer;
    transition: background-color 0.2s ease, border-color 0.2s ease;
}

.drop-zone:hover,
.drop-active {
    background: rgba(var(--v-theme-primary), 0.08);
    border-color: rgb(var(--v-theme-primary));
}

.font-mono {
    font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
    word-break: break-all;
}

.select-all {
    user-select: all;
}
</style>

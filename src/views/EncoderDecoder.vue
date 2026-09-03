<template>
    <v-container class="pa-4 pa-md-6">
        <PageHeader />
        <v-row justify="center">
            <v-col cols="12" md="10" lg="8">
                <v-card class="elevation-3 rounded-xl overflow-hidden">
                    <v-card-title class="text-headline-medium text-md-headline-large text-center py-6 font-weight-bold">
                        {{ t('encoder_decoder_title') }}
                    </v-card-title>

                    <v-card-text class="pa-4 pa-md-6">
                        <v-tabs
                            v-model="activeTab"
                            color="primary"
                            class="mb-6"
                            density="comfortable"
                            show-arrows
                        >
                            <v-tab value="b64text" prepend-icon="mdi-format-letter-case">{{ t('tab_base64_text') }}</v-tab>
                            <v-tab value="b64file" prepend-icon="mdi-image-outline">{{ t('tab_base64_file') }}</v-tab>
                            <v-tab value="url" prepend-icon="mdi-link-variant">{{ t('tab_url_codec') }}</v-tab>
                            <v-tab value="jwt" prepend-icon="mdi-shield-check-outline">{{ t('tab_jwt') }}</v-tab>
                        </v-tabs>

                        <v-tabs-window v-model="activeTab">
                            <!-- TAB 1: BASE64 TEXT -->
                            <v-tabs-window-item value="b64text">
                                <div class="d-flex justify-space-between align-center mb-4 flex-wrap ga-2">
                                    <v-btn-toggle
                                        v-model="b64Mode"
                                        mandatory
                                        color="primary"
                                        variant="outlined"
                                        rounded="pill"
                                        density="comfortable"
                                    >
                                        <v-btn value="encode">{{ t('encode') }}</v-btn>
                                        <v-btn value="decode">{{ t('decode') }}</v-btn>
                                    </v-btn-toggle>

                                    <v-checkbox
                                        v-model="b64UrlSafe"
                                        :label="t('url_safe')"
                                        density="compact"
                                        hide-details
                                    />
                                </div>

                                <v-card variant="outlined" class="pa-4 rounded-lg mb-4">
                                    <div class="d-flex justify-space-between align-center mb-1">
                                        <span class="text-caption font-weight-bold text-medium-emphasis">{{ t('input_text') }}</span>
                                        <span class="text-caption text-medium-emphasis">{{ b64Input.length }} chars</span>
                                    </div>
                                    <v-textarea
                                        v-model="b64Input"
                                        variant="outlined"
                                        density="comfortable"
                                        rows="4"
                                        auto-grow
                                        hide-details
                                        class="font-mono mb-2"
                                    />
                                </v-card>

                                <v-card variant="outlined" class="pa-4 rounded-lg">
                                    <div class="d-flex justify-space-between align-center mb-1">
                                        <span class="text-caption font-weight-bold text-medium-emphasis">{{ t('output_text') }}</span>
                                        <v-btn
                                            icon="mdi-content-copy"
                                            size="small"
                                            variant="text"
                                            color="primary"
                                            @click="copyText(b64Output)"
                                        />
                                    </div>
                                    <v-textarea
                                        :model-value="b64Output"
                                        variant="outlined"
                                        density="comfortable"
                                        rows="4"
                                        auto-grow
                                        readonly
                                        hide-details
                                        class="font-mono"
                                    />
                                </v-card>
                            </v-tabs-window-item>

                            <!-- TAB 2: IMAGE / FILE DATA URI -->
                            <v-tabs-window-item value="b64file">
                                <div
                                    class="drop-zone pa-8 text-center rounded-xl mb-6 border-dashed"
                                    :class="{ 'drop-active': isDraggingFile }"
                                    @dragover.prevent="isDraggingFile = true"
                                    @dragleave.prevent="isDraggingFile = false"
                                    @drop.prevent="handleFileDrop"
                                    @click="fileInputRef?.click()"
                                >
                                    <input
                                        ref="fileInputRef"
                                        type="file"
                                        class="d-none"
                                        @change="handleFileSelect"
                                    />
                                    <v-icon icon="mdi-image-plus-outline" size="48" color="primary" class="mb-2" />
                                    <p class="text-body-large font-weight-bold mb-1">
                                        {{ t('drop_file_data_uri') }}
                                    </p>
                                    <p class="text-caption text-medium-emphasis mb-0">
                                        Supports PNG, JPG, SVG, WebP, GIF, or any binary document
                                    </p>
                                </div>

                                <div v-if="fileDataUri" class="d-flex flex-column ga-4">
                                    <!-- Image Preview Thumbnail & Stats -->
                                    <v-card variant="outlined" class="pa-4 rounded-lg">
                                        <div class="d-flex align-center flex-wrap ga-4">
                                            <div v-if="isImageFile" class="image-thumb-box rounded-lg overflow-hidden border">
                                                <img :src="fileDataUri" alt="Preview" class="thumb-img" />
                                            </div>
                                            <div class="flex-grow-1">
                                                <div class="text-title-medium font-weight-bold">{{ uploadedFileName }}</div>
                                                <div class="text-caption text-medium-emphasis">
                                                    {{ t('original_size') }}: {{ formatBytes(uploadedFileSize) }} &bull;
                                                    {{ t('base64_size') }}: {{ formatBytes(fileDataUri.length) }}
                                                </div>
                                            </div>
                                        </div>
                                    </v-card>

                                    <!-- Code Formats Output -->
                                    <v-card variant="outlined" class="pa-4 rounded-lg">
                                        <v-text-field
                                            :model-value="fileDataUri"
                                            :label="t('data_uri_output')"
                                            readonly
                                            variant="outlined"
                                            density="comfortable"
                                            append-inner-icon="mdi-content-copy"
                                            class="font-mono mb-3"
                                            @click:append-inner="copyText(fileDataUri)"
                                        />
                                        <v-text-field
                                            :model-value="`<img src=&quot;${fileDataUri.slice(0, 40)}...&quot; alt=&quot;${uploadedFileName}&quot; />`"
                                            :label="t('html_img_tag')"
                                            readonly
                                            variant="outlined"
                                            density="comfortable"
                                            append-inner-icon="mdi-content-copy"
                                            class="font-mono mb-3"
                                            @click:append-inner="copyText(`<img src=&quot;${fileDataUri}&quot; alt=&quot;${uploadedFileName}&quot; />`)"
                                        />
                                        <v-text-field
                                            :model-value="`background-image: url('${fileDataUri.slice(0, 40)}...');`"
                                            :label="t('css_bg_property')"
                                            readonly
                                            variant="outlined"
                                            density="comfortable"
                                            append-inner-icon="mdi-content-copy"
                                            class="font-mono"
                                            @click:append-inner="copyText(`background-image: url('${fileDataUri}');`)"
                                        />
                                    </v-card>
                                </div>
                            </v-tabs-window-item>

                            <!-- TAB 3: URL CODEC & PARAMS -->
                            <v-tabs-window-item value="url">
                                <div class="d-flex justify-space-between align-center mb-4">
                                    <v-btn-toggle
                                        v-model="urlMode"
                                        mandatory
                                        color="primary"
                                        variant="outlined"
                                        rounded="pill"
                                        density="comfortable"
                                    >
                                        <v-btn value="encode">{{ t('encode') }}</v-btn>
                                        <v-btn value="decode">{{ t('decode') }}</v-btn>
                                    </v-btn-toggle>
                                </div>

                                <v-card variant="outlined" class="pa-4 rounded-lg mb-4">
                                    <v-textarea
                                        v-model="urlInput"
                                        :label="t('url_input')"
                                        variant="outlined"
                                        density="comfortable"
                                        rows="3"
                                        auto-grow
                                        hide-details
                                        class="font-mono mb-2"
                                    />
                                    <v-text-field
                                        :model-value="urlOutput"
                                        :label="t('output_text')"
                                        readonly
                                        variant="outlined"
                                        density="comfortable"
                                        append-inner-icon="mdi-content-copy"
                                        class="font-mono"
                                        hide-details
                                        @click:append-inner="copyText(urlOutput)"
                                    />
                                </v-card>

                                <!-- Query Parameters Table Breakdown -->
                                <v-card v-if="parsedQueryParams.length > 0" variant="outlined" class="pa-4 rounded-lg">
                                    <v-card-subtitle class="text-title-medium font-weight-bold px-0 mb-3">
                                        {{ t('query_params_table') }} ({{ parsedQueryParams.length }})
                                    </v-card-subtitle>
                                    <v-table density="compact" class="rounded-lg border">
                                        <thead>
                                            <tr>
                                                <th class="font-weight-bold">{{ t('param_key') }}</th>
                                                <th class="font-weight-bold">{{ t('param_value') }}</th>
                                                <th class="text-right font-weight-bold">Copy</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr v-for="(p, idx) in parsedQueryParams" :key="idx">
                                                <td class="font-mono font-weight-bold text-primary">{{ p.key }}</td>
                                                <td class="font-mono text-break">{{ p.value }}</td>
                                                <td class="text-right">
                                                    <v-btn
                                                        icon="mdi-content-copy"
                                                        size="x-small"
                                                        variant="text"
                                                        @click="copyText(p.value)"
                                                    />
                                                </td>
                                            </tr>
                                        </tbody>
                                    </v-table>
                                </v-card>
                            </v-tabs-window-item>

                            <!-- TAB 4: JWT INSPECTOR -->
                            <v-tabs-window-item value="jwt">
                                <v-card variant="outlined" class="pa-4 rounded-lg mb-4">
                                    <v-textarea
                                        v-model="jwtInput"
                                        :label="t('jwt_token')"
                                        placeholder="Paste your JWT token (e.g. eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...)"
                                        variant="outlined"
                                        density="comfortable"
                                        rows="3"
                                        auto-grow
                                        hide-details
                                        class="font-mono"
                                    />
                                </v-card>

                                <!-- Decoded JWT Status Banner -->
                                <div v-if="jwtParsed" class="d-flex flex-column ga-4">
                                    <v-alert
                                        :type="jwtExpirationStatus.color"
                                        variant="tonal"
                                        density="comfortable"
                                        class="mb-0"
                                    >
                                        <strong>{{ t('token_status') }}:</strong> {{ jwtExpirationStatus.label }}
                                        <span v-if="jwtExpirationStatus.detail" class="ml-1">
                                            ({{ jwtExpirationStatus.detail }})
                                        </span>
                                    </v-alert>

                                    <!-- Header & Payload Side by Side / Stacked -->
                                    <v-row>
                                        <v-col cols="12" md="6">
                                            <v-card variant="outlined" class="pa-3 rounded-lg h-100">
                                                <div class="d-flex justify-space-between align-center mb-2">
                                                    <span class="text-subtitle-2 font-weight-bold text-error">
                                                        {{ t('jwt_header') }} (Algorithm & Token Type)
                                                    </span>
                                                    <v-btn icon="mdi-content-copy" size="x-small" variant="text" @click="copyText(jwtParsed.headerFormatted)" />
                                                </div>
                                                <pre class="font-mono text-caption bg-surface-variant pa-3 rounded-lg overflow-auto" style="max-height: 200px;">{{ jwtParsed.headerFormatted }}</pre>
                                            </v-card>
                                        </v-col>

                                        <v-col cols="12" md="6">
                                            <v-card variant="outlined" class="pa-3 rounded-lg h-100">
                                                <div class="d-flex justify-space-between align-center mb-2">
                                                    <span class="text-subtitle-2 font-weight-bold text-primary">
                                                        {{ t('jwt_payload') }} (Data & Claims)
                                                    </span>
                                                    <v-btn icon="mdi-content-copy" size="x-small" variant="text" @click="copyText(jwtParsed.payloadFormatted)" />
                                                </div>
                                                <pre class="font-mono text-caption bg-surface-variant pa-3 rounded-lg overflow-auto" style="max-height: 200px;">{{ jwtParsed.payloadFormatted }}</pre>
                                            </v-card>
                                        </v-col>
                                    </v-row>

                                    <!-- Signature -->
                                    <v-card variant="outlined" class="pa-3 rounded-lg">
                                        <div class="text-subtitle-2 font-weight-bold text-info mb-1">{{ t('jwt_signature') }}</div>
                                        <div class="font-mono text-caption text-break bg-surface-variant pa-2 rounded">
                                            {{ jwtParsed.signature || '—' }}
                                        </div>
                                    </v-card>
                                </div>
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
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHeader from '@/components/Core/PageHeader.vue'

const { t } = useI18n()

const activeTab = ref('b64text')
const snackbar = ref(false)

// TAB 1: Base64 Text
const b64Mode = ref<'encode' | 'decode'>('encode')
const b64UrlSafe = ref(false)
const b64Input = ref('Hello Zepia Playground! 🚀 สวัสดี こんにちは')

// UTF-8 Safe Base64 encoding & decoding
function utf8ToBase64(str: string): string {
    try {
        const bytes = new TextEncoder().encode(str)
        let binary = ''
        for (let i = 0; i < bytes.length; i++) {
            binary += String.fromCharCode(bytes[i])
        }
        let b64 = btoa(binary)
        if (b64UrlSafe.value) {
            b64 = b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
        }
        return b64
    } catch {
        return 'Error encoding string'
    }
}

function base64ToUtf8(b64: string): string {
    try {
        let cleaned = b64.trim()
        if (b64UrlSafe.value || cleaned.includes('-') || cleaned.includes('_')) {
            cleaned = cleaned.replace(/-/g, '+').replace(/_/g, '/')
            while (cleaned.length % 4) cleaned += '='
        }
        const binary = atob(cleaned)
        const bytes = new Uint8Array(binary.length)
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i)
        }
        return new TextDecoder().decode(bytes)
    } catch {
        return 'Invalid Base64 string'
    }
}

const b64Output = computed(() => {
    if (!b64Input.value) return ''
    return b64Mode.value === 'encode' ? utf8ToBase64(b64Input.value) : base64ToUtf8(b64Input.value)
})

// TAB 2: File Data URI
const isDraggingFile = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)
const fileDataUri = ref('')
const uploadedFileName = ref('')
const uploadedFileSize = ref(0)
const isImageFile = ref(false)

function handleFileSelect(e: Event) {
    const input = e.target as HTMLInputElement
    if (input.files && input.files[0]) {
        processUploadedFile(input.files[0])
    }
}

function handleFileDrop(e: DragEvent) {
    isDraggingFile.value = false
    if (e.dataTransfer?.files && e.dataTransfer.files[0]) {
        processUploadedFile(e.dataTransfer.files[0])
    }
}

function processUploadedFile(file: File) {
    uploadedFileName.value = file.name
    uploadedFileSize.value = file.size
    isImageFile.value = file.type.startsWith('image/')

    const reader = new FileReader()
    reader.onload = () => {
        fileDataUri.value = reader.result as string
    }
    reader.readAsDataURL(file)
}

function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// TAB 3: URL Codec & Query Params
const urlMode = ref<'encode' | 'decode'>('encode')
const urlInput = ref('https://zepiawork.github.io/?tool=unitconverter&lang=en&theme=dark')

const urlOutput = computed(() => {
    if (!urlInput.value) return ''
    try {
        return urlMode.value === 'encode' ? encodeURI(urlInput.value) : decodeURIComponent(urlInput.value)
    } catch {
        return 'Malformed URL'
    }
})

const parsedQueryParams = computed(() => {
    try {
        const urlStr = urlInput.value.trim()
        const questionIdx = urlStr.indexOf('?')
        const queryStr = questionIdx >= 0 ? urlStr.slice(questionIdx + 1) : urlStr
        const params = new URLSearchParams(queryStr)
        const list: { key: string; value: string }[] = []
        params.forEach((val, key) => {
            list.push({ key, value: val })
        })
        return list
    } catch {
        return []
    }
})

// TAB 4: JWT Inspector
const sampleJwt = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFydHVyIFplcGlhIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE5MTYyMzkwMjJ9.4z9x...sample'
const jwtInput = ref(sampleJwt)

const jwtParsed = computed(() => {
    const token = jwtInput.value.trim()
    const parts = token.split('.')
    if (parts.length !== 3) return null

    try {
        const headerJson = base64ToUtf8(parts[0])
        const payloadJson = base64ToUtf8(parts[1])
        const headerObj = JSON.parse(headerJson)
        const payloadObj = JSON.parse(payloadJson)

        return {
            header: headerObj,
            headerFormatted: JSON.stringify(headerObj, null, 2),
            payload: payloadObj,
            payloadFormatted: JSON.stringify(payloadObj, null, 2),
            signature: parts[2]
        }
    } catch {
        return null
    }
})

const jwtExpirationStatus = computed((): { label: string; color: 'success' | 'error' | 'info'; detail?: string } => {
    if (!jwtParsed.value || !jwtParsed.value.payload) {
        return { label: t('token_no_exp'), color: 'info' }
    }
    const exp = jwtParsed.value.payload.exp
    if (!exp || typeof exp !== 'number') {
        return { label: t('token_no_exp'), color: 'info' }
    }

    const expDate = new Date(exp * 1000)
    const now = new Date()
    const isExpired = now > expDate
    const dateStr = expDate.toLocaleString()

    if (isExpired) {
        return {
            label: t('token_expired'),
            color: 'error',
            detail: `Expired on ${dateStr}`
        }
    }
    return {
        label: t('token_valid'),
        color: 'success',
        detail: `Valid until ${dateStr}`
    }
})

function copyText(str: string) {
    if (!str) return
    navigator.clipboard.writeText(str)
    snackbar.value = true
}
</script>

<style scoped>
.font-mono {
    font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
}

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

.image-thumb-box {
    width: 80px;
    height: 80px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(var(--v-theme-surface-variant), 0.5);
}

.thumb-img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
}
</style>

<template>
    <v-container class="pa-4 pa-md-6">
        <PageHeader />
        <v-row justify="center">
            <v-col cols="12" xl="10">
                <v-card class="elevation-3 rounded-xl overflow-hidden">
                    <v-card-title class="text-headline-medium text-md-headline-large text-center py-6 font-weight-bold">
                        {{ t('css_studio_title') }}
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
                            <v-tab value="shadow" prepend-icon="mdi-box-shadow">{{ t('tab_box_shadow') }}</v-tab>
                            <v-tab value="glass" prepend-icon="mdi-blur">{{ t('tab_glassmorphism') }}</v-tab>
                            <v-tab value="neumorphic" prepend-icon="mdi-shape-outline">{{ t('tab_neumorphism') }}</v-tab>
                        </v-tabs>

                        <v-row>
                            <!-- LEFT COLUMN: CONTROLS -->
                            <v-col cols="12" lg="7">
                                <v-tabs-window v-model="activeTab">
                                    <!-- TAB 1: BOX SHADOW -->
                                    <v-tabs-window-item value="shadow">
                                        <!-- Presets -->
                                        <div class="d-flex flex-wrap ga-2 mb-4">
                                            <v-btn size="small" variant="tonal" @click="applyShadowPreset('subtle')">Subtle Float</v-btn>
                                            <v-btn size="small" variant="tonal" @click="applyShadowPreset('smooth')">Smooth Multi-Layer</v-btn>
                                            <v-btn size="small" variant="tonal" @click="applyShadowPreset('sharp')">Sharp Drop</v-btn>
                                            <v-btn size="small" variant="tonal" @click="applyShadowPreset('neon')">Neon Glow</v-btn>
                                            <v-btn size="small" variant="tonal" @click="applyShadowPreset('inset')">Deep Inset</v-btn>
                                        </div>

                                        <!-- Shadow Layers Accordion/Cards -->
                                        <div class="d-flex justify-space-between align-center mb-3">
                                            <span class="text-title-medium font-weight-bold">{{ t('shadow_layers') }} ({{ shadowLayers.length }})</span>
                                            <v-btn size="small" variant="outlined" color="primary" prepend-icon="mdi-plus" @click="addShadowLayer">
                                                {{ t('add_layer') }}
                                            </v-btn>
                                        </div>

                                        <div class="d-flex flex-column ga-3 mb-4">
                                            <v-card
                                                v-for="(layer, idx) in shadowLayers"
                                                :key="idx"
                                                variant="outlined"
                                                class="pa-4 rounded-lg"
                                            >
                                                <div class="d-flex justify-space-between align-center mb-2">
                                                    <div class="d-flex align-center ga-2">
                                                        <v-checkbox-btn v-model="layer.active" color="primary" />
                                                        <span class="font-weight-bold text-body-medium">{{ t('layer') }} {{ idx + 1 }}</span>
                                                        <v-chip v-if="layer.inset" size="x-small" color="secondary" variant="flat">Inset</v-chip>
                                                    </div>
                                                    <v-btn
                                                        v-if="shadowLayers.length > 1"
                                                        icon="mdi-delete-outline"
                                                        size="x-small"
                                                        variant="text"
                                                        color="error"
                                                        @click="removeShadowLayer(idx)"
                                                    />
                                                </div>

                                                <v-row dense>
                                                    <v-col cols="12" sm="6">
                                                        <div class="text-caption text-medium-emphasis">X Offset: {{ layer.x }}px</div>
                                                        <v-slider v-model="layer.x" min="-60" max="60" step="1" density="compact" hide-details />
                                                    </v-col>
                                                    <v-col cols="12" sm="6">
                                                        <div class="text-caption text-medium-emphasis">Y Offset: {{ layer.y }}px</div>
                                                        <v-slider v-model="layer.y" min="-60" max="60" step="1" density="compact" hide-details />
                                                    </v-col>
                                                    <v-col cols="12" sm="6">
                                                        <div class="text-caption text-medium-emphasis">Blur: {{ layer.blur }}px</div>
                                                        <v-slider v-model="layer.blur" min="0" max="80" step="1" density="compact" hide-details />
                                                    </v-col>
                                                    <v-col cols="12" sm="6">
                                                        <div class="text-caption text-medium-emphasis">Spread: {{ layer.spread }}px</div>
                                                        <v-slider v-model="layer.spread" min="-30" max="40" step="1" density="compact" hide-details />
                                                    </v-col>
                                                    <v-col cols="12" sm="6">
                                                        <div class="text-caption text-medium-emphasis">Opacity: {{ layer.opacity }}%</div>
                                                        <v-slider v-model="layer.opacity" min="0" max="100" step="1" density="compact" hide-details />
                                                    </v-col>
                                                    <v-col cols="12" sm="6" class="d-flex align-center ga-3">
                                                        <input type="color" v-model="layer.color" class="color-picker-input" />
                                                        <v-checkbox v-model="layer.inset" :label="t('inset_shadow')" density="compact" hide-details />
                                                    </v-col>
                                                </v-row>
                                            </v-card>
                                        </div>
                                    </v-tabs-window-item>

                                    <!-- TAB 2: GLASSMORPHISM -->
                                    <v-tabs-window-item value="glass">
                                        <v-card variant="outlined" class="pa-4 rounded-lg mb-4">
                                            <div class="text-caption text-medium-emphasis mb-1">
                                                {{ t('backdrop_blur') }}: {{ glassBlur }}px
                                            </div>
                                            <v-slider v-model="glassBlur" min="0" max="40" step="1" density="compact" class="mb-3" hide-details />

                                            <div class="text-caption text-medium-emphasis mb-1">
                                                {{ t('surface_opacity') }}: {{ glassOpacity }}%
                                            </div>
                                            <v-slider v-model="glassOpacity" min="0" max="100" step="1" density="compact" class="mb-3" hide-details />

                                            <div class="text-caption text-medium-emphasis mb-1">
                                                {{ t('border_opacity') }}: {{ glassBorderOpacity }}%
                                            </div>
                                            <v-slider v-model="glassBorderOpacity" min="0" max="100" step="1" density="compact" class="mb-3" hide-details />

                                            <div class="d-flex align-center ga-3 mt-3">
                                                <input type="color" v-model="glassColor" class="color-picker-input" />
                                                <span class="text-body-medium">Glass Tint Color</span>
                                            </div>
                                        </v-card>
                                    </v-tabs-window-item>

                                    <!-- TAB 3: NEUMORPHISM -->
                                    <v-tabs-window-item value="neumorphic">
                                        <v-card variant="outlined" class="pa-4 rounded-lg mb-4">
                                            <div class="text-caption text-medium-emphasis mb-1">
                                                {{ t('neu_distance') }}: {{ neuDistance }}px
                                            </div>
                                            <v-slider v-model="neuDistance" min="5" max="40" step="1" density="compact" class="mb-3" hide-details />

                                            <div class="text-caption text-medium-emphasis mb-1">
                                                {{ t('blur_radius') }}: {{ neuBlur }}px
                                            </div>
                                            <v-slider v-model="neuBlur" min="5" max="60" step="1" density="compact" class="mb-3" hide-details />

                                            <div class="text-caption text-medium-emphasis mb-1">
                                                {{ t('neu_intensity') }}: {{ neuIntensity }}%
                                            </div>
                                            <v-slider v-model="neuIntensity" min="5" max="40" step="1" density="compact" class="mb-3" hide-details />

                                            <div class="text-caption text-medium-emphasis mb-2">{{ t('neu_shape') }}</div>
                                            <v-btn-toggle
                                                v-model="neuShape"
                                                mandatory
                                                density="compact"
                                                variant="outlined"
                                                color="primary"
                                                class="mb-3"
                                            >
                                                <v-btn value="flat">{{ t('shape_flat') }}</v-btn>
                                                <v-btn value="concave">{{ t('shape_concave') }}</v-btn>
                                                <v-btn value="convex">{{ t('shape_convex') }}</v-btn>
                                                <v-btn value="pressed">{{ t('shape_pressed') }}</v-btn>
                                            </v-btn-toggle>

                                            <div class="d-flex align-center ga-3 mt-2">
                                                <input type="color" v-model="neuColor" class="color-picker-input" />
                                                <span class="text-body-medium">Base Color</span>
                                            </div>
                                        </v-card>
                                    </v-tabs-window-item>
                                </v-tabs-window>
                            </v-col>

                            <!-- RIGHT COLUMN: LIVE CANVAS PREVIEW & EXPORT -->
                            <v-col cols="12" lg="5">
                                <v-card variant="outlined" class="pa-4 rounded-lg">
                                    <!-- Canvas Background Switcher -->
                                    <div class="d-flex justify-space-between align-center mb-3">
                                        <span class="text-caption font-weight-bold text-medium-emphasis">{{ t('preview_background') }}</span>
                                        <v-btn-toggle
                                            v-model="canvasBg"
                                            mandatory
                                            density="compact"
                                            variant="outlined"
                                            color="primary"
                                            rounded="pill"
                                        >
                                            <v-btn value="light">{{ t('bg_light') }}</v-btn>
                                            <v-btn value="dark">{{ t('bg_dark') }}</v-btn>
                                            <v-btn value="gradient">{{ t('bg_gradient') }}</v-btn>
                                            <v-btn value="pattern">{{ t('bg_pattern') }}</v-btn>
                                        </v-btn-toggle>
                                    </div>

                                    <!-- Canvas Viewport -->
                                    <div
                                        class="preview-viewport d-flex justify-center align-center rounded-xl pa-8 mb-4 position-relative overflow-hidden"
                                        :class="`bg-${canvasBg}`"
                                    >
                                        <!-- The Interactive Target Box -->
                                        <div
                                            class="preview-element d-flex flex-column justify-center align-center text-center pa-6 rounded-xl"
                                            :style="elementPreviewStyle"
                                        >
                                            <v-icon icon="mdi-palette-swatch-outline" size="32" class="mb-1 opacity-80" />
                                            <span class="text-subtitle-2 font-weight-bold">Preview Box</span>
                                            <span class="text-caption opacity-70">Interactive Visual</span>
                                        </div>
                                    </div>

                                    <!-- Code Export Section -->
                                    <div class="d-flex justify-space-between align-center mb-2">
                                        <span class="text-subtitle-2 font-weight-bold">CSS Code</span>
                                        <div class="d-flex ga-1">
                                            <v-btn size="small" variant="text" color="primary" prepend-icon="mdi-content-copy" @click="copyText(generatedCss)">
                                                {{ t('copy_css') }}
                                            </v-btn>
                                            <v-btn size="small" variant="text" color="primary" prepend-icon="mdi-content-copy" @click="copyText(generatedTailwind)">
                                                {{ t('copy_tailwind') }}
                                            </v-btn>
                                        </div>
                                    </div>

                                    <div class="font-mono text-caption text-break bg-surface-variant pa-3 rounded-lg select-all mb-3" style="max-height: 180px; overflow-y: auto;">
                                        <pre style="margin: 0; white-space: pre-wrap;">{{ generatedCss }}</pre>
                                    </div>

                                    <div class="font-mono text-caption text-break bg-surface-variant pa-2 rounded select-all">
                                        <div class="text-medium-emphasis text-caption mb-1">Tailwind Arbitrary Class:</div>
                                        <code>{{ generatedTailwind }}</code>
                                    </div>
                                </v-card>
                            </v-col>
                        </v-row>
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

const activeTab = ref<'shadow' | 'glass' | 'neumorphic'>('shadow')
const canvasBg = ref<'light' | 'dark' | 'gradient' | 'pattern'>('gradient')
const snackbar = ref(false)

// Box Shadow State
interface ShadowLayer {
    active: boolean
    x: number
    y: number
    blur: number
    spread: number
    color: string
    opacity: number
    inset: boolean
}

const shadowLayers = ref<ShadowLayer[]>([
    { active: true, x: 0, y: 10, blur: 25, spread: -5, color: '#000000', opacity: 15, inset: false },
    { active: true, x: 0, y: 8, blur: 10, spread: -6, color: '#000000', opacity: 10, inset: false }
])

function addShadowLayer() {
    shadowLayers.value.push({
        active: true,
        x: 0,
        y: 12,
        blur: 20,
        spread: 0,
        color: '#000000',
        opacity: 15,
        inset: false
    })
}

function removeShadowLayer(idx: number) {
    if (shadowLayers.value.length > 1) {
        shadowLayers.value.splice(idx, 1)
    }
}

function applyShadowPreset(preset: string) {
    if (preset === 'subtle') {
        shadowLayers.value = [
            { active: true, x: 0, y: 4, blur: 12, spread: 0, color: '#000000', opacity: 8, inset: false }
        ]
    } else if (preset === 'smooth') {
        shadowLayers.value = [
            { active: true, x: 0, y: 20, blur: 30, spread: -10, color: '#000000', opacity: 18, inset: false },
            { active: true, x: 0, y: 8, blur: 10, spread: -4, color: '#000000', opacity: 12, inset: false }
        ]
    } else if (preset === 'sharp') {
        shadowLayers.value = [
            { active: true, x: 8, y: 8, blur: 0, spread: 0, color: '#000000', opacity: 80, inset: false }
        ]
    } else if (preset === 'neon') {
        shadowLayers.value = [
            { active: true, x: 0, y: 0, blur: 15, spread: 3, color: '#6200ea', opacity: 70, inset: false },
            { active: true, x: 0, y: 0, blur: 30, spread: 6, color: '#00e5ff', opacity: 50, inset: false }
        ]
    } else if (preset === 'inset') {
        shadowLayers.value = [
            { active: true, x: 4, y: 4, blur: 12, spread: 0, color: '#000000', opacity: 25, inset: true },
            { active: true, x: -4, y: -4, blur: 12, spread: 0, color: '#ffffff', opacity: 60, inset: true }
        ]
    }
}

// Glassmorphism State
const glassBlur = ref(16)
const glassOpacity = ref(25)
const glassBorderOpacity = ref(30)
const glassColor = ref('#ffffff')

// Neumorphism State
const neuDistance = ref(15)
const neuBlur = ref(30)
const neuIntensity = ref(15)
const neuShape = ref<'flat' | 'concave' | 'convex' | 'pressed'>('flat')
const neuColor = ref('#e0e5ec')

// Helper: Hex + Opacity to RGBA
function hexToRgba(hex: string, opacityPercent: number): string {
    let c = hex.replace('#', '')
    if (c.length === 3) c = c.split('').map(x => x + x).join('')
    const num = parseInt(c, 16)
    const r = (num >> 16) & 255
    const g = (num >> 8) & 255
    const b = num & 255
    const alpha = (opacityPercent / 100).toFixed(2)
    return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function adjustColorHex(hex: string, amount: number): string {
    let c = hex.replace('#', '')
    if (c.length === 3) c = c.split('').map(x => x + x).join('')
    let num = parseInt(c, 16)
    let r = Math.min(255, Math.max(0, ((num >> 16) & 255) + amount))
    let g = Math.min(255, Math.max(0, ((num >> 8) & 255) + amount))
    let b = Math.min(255, Math.max(0, (num & 255) + amount))
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)
}

// Computed CSS properties
const activeBoxShadowString = computed(() => {
    if (activeTab.value === 'shadow') {
        const active = shadowLayers.value.filter(l => l.active)
        if (active.length === 0) return 'none'
        return active.map(l => {
            const inset = l.inset ? 'inset ' : ''
            const rgba = hexToRgba(l.color, l.opacity)
            return `${inset}${l.x}px ${l.y}px ${l.blur}px ${l.spread}px ${rgba}`
        }).join(',\n    ')
    }

    if (activeTab.value === 'glass') {
        return `0 8px 32px 0 rgba(0, 0, 0, 0.2)`
    }

    if (activeTab.value === 'neumorphic') {
        const d = neuDistance.value
        const b = neuBlur.value
        const dark = adjustColorHex(neuColor.value, -Math.round(neuIntensity.value * 2.5))
        const light = adjustColorHex(neuColor.value, Math.round(neuIntensity.value * 2.5))

        if (neuShape.value === 'pressed') {
            return `inset ${d}px ${d}px ${b}px ${dark}, inset -${d}px -${d}px ${b}px ${light}`
        }
        return `${d}px ${d}px ${b}px ${dark}, -${d}px -${d}px ${b}px ${light}`
    }

    return 'none'
})

const elementPreviewStyle = computed(() => {
    if (activeTab.value === 'shadow') {
        return {
            backgroundColor: '#ffffff',
            color: '#1a1a1a',
            boxShadow: activeBoxShadowString.value,
            width: '180px',
            height: '180px',
            transition: 'all 0.2s ease'
        }
    }

    if (activeTab.value === 'glass') {
        return {
            backgroundColor: hexToRgba(glassColor.value, glassOpacity.value),
            backdropFilter: `blur(${glassBlur.value}px)`,
            WebkitBackdropFilter: `blur(${glassBlur.value}px)`,
            border: `1px solid ${hexToRgba('#ffffff', glassBorderOpacity.value)}`,
            boxShadow: activeBoxShadowString.value,
            color: canvasBg.value === 'light' ? '#1a1a1a' : '#ffffff',
            width: '180px',
            height: '180px',
            transition: 'all 0.2s ease'
        }
    }

    if (activeTab.value === 'neumorphic') {
        let bg = neuColor.value
        if (neuShape.value === 'convex') {
            const dark = adjustColorHex(neuColor.value, -15)
            const light = adjustColorHex(neuColor.value, 15)
            bg = `linear-gradient(145deg, ${light}, ${dark})`
        } else if (neuShape.value === 'concave') {
            const dark = adjustColorHex(neuColor.value, -15)
            const light = adjustColorHex(neuColor.value, 15)
            bg = `linear-gradient(145deg, ${dark}, ${light})`
        }

        return {
            background: bg,
            boxShadow: activeBoxShadowString.value,
            color: '#333333',
            width: '180px',
            height: '180px',
            transition: 'all 0.2s ease'
        }
    }

    return {}
})

const generatedCss = computed(() => {
    if (activeTab.value === 'shadow') {
        return `box-shadow: ${activeBoxShadowString.value};`
    }

    if (activeTab.value === 'glass') {
        return `background: ${hexToRgba(glassColor.value, glassOpacity.value)};
backdrop-filter: blur(${glassBlur.value}px);
-webkit-backdrop-filter: blur(${glassBlur.value}px);
border: 1px solid ${hexToRgba('#ffffff', glassBorderOpacity.value)};
box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.2);`
    }

    if (activeTab.value === 'neumorphic') {
        return `background: ${neuColor.value};
box-shadow: ${activeBoxShadowString.value};`
    }

    return ''
})

const generatedTailwind = computed(() => {
    if (activeTab.value === 'shadow') {
        const singleLine = activeBoxShadowString.value.replace(/\n\s*/g, ' ')
        return `shadow-[${singleLine.replace(/\s+/g, '_')}]`
    }
    if (activeTab.value === 'glass') {
        return `backdrop-blur-[${glassBlur.value}px] bg-white/[0.${glassOpacity.value}] border border-white/[0.${glassBorderOpacity.value}] shadow-xl`
    }
    return `shadow-[${activeBoxShadowString.value.replace(/\s+/g, '_')}]`
})

function copyText(str: string) {
    if (!str) return
    navigator.clipboard.writeText(str)
    snackbar.value = true
}
</script>

<style scoped>
.color-picker-input {
    width: 38px;
    height: 38px;
    border-radius: 8px;
    border: 1px solid rgba(var(--v-border-color), 0.3);
    cursor: pointer;
    padding: 2px;
}

.preview-viewport {
    min-height: 280px;
    border: 1px solid rgba(var(--v-border-color), 0.2);
    transition: background 0.3s ease;
}

.bg-light {
    background-color: #f3f4f6;
}

.bg-dark {
    background-color: #121214;
}

.bg-gradient {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.bg-pattern {
    background-color: #f0f3f8;
    background-image: radial-gradient(#d1d5db 1px, transparent 1px);
    background-size: 16px 16px;
}

.font-mono {
    font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
}

.select-all {
    user-select: all;
}
</style>

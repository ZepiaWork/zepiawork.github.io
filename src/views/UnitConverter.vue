<template>
    <v-container class="pa-4 pa-md-6">
        <PageHeader />
        <v-row justify="center">
            <v-col cols="12" md="10" lg="8">
                <v-card class="elevation-3 rounded-xl overflow-hidden">
                    <v-card-title class="text-headline-medium text-md-headline-large text-center py-6 font-weight-bold">
                        {{ t('unit_converter_title') }}
                    </v-card-title>

                    <!-- Category Filter Chips -->
                    <div class="d-flex flex-wrap justify-center ga-2 px-4 pb-4">
                        <v-chip
                            v-for="cat in categories"
                            :key="cat.key"
                            :color="selectedCategory === cat.key ? 'primary' : undefined"
                            :variant="selectedCategory === cat.key ? 'flat' : 'outlined'"
                            rounded="pill"
                            filter
                            class="px-3"
                            @click="selectCategory(cat.key)"
                        >
                            <v-icon :icon="cat.icon" size="small" class="mr-1" />
                            {{ t(cat.titleKey) }}
                        </v-chip>
                    </div>

                    <v-card-text class="pa-4 pa-md-6">
                        <v-row align="center">
                            <!-- FROM CARD -->
                            <v-col cols="12" md="5">
                                <v-card variant="outlined" class="pa-4 rounded-lg">
                                    <v-card-subtitle class="text-title-medium font-weight-bold mb-2 px-0">
                                        {{ t('from') }}
                                    </v-card-subtitle>
                                    <v-text-field
                                        v-model.number="inputValue"
                                        :label="t('enter_value')"
                                        type="number"
                                        step="any"
                                        density="comfortable"
                                        variant="outlined"
                                        class="mb-3"
                                    />
                                    <v-select
                                        v-model="fromUnit"
                                        :items="currentUnits"
                                        item-title="name"
                                        item-value="key"
                                        :label="t('select_unit')"
                                        density="comfortable"
                                        variant="outlined"
                                        hide-details
                                    />
                                </v-card>
                            </v-col>

                            <!-- SWAP BUTTON -->
                            <v-col cols="12" md="2" class="text-center py-2">
                                <v-btn
                                    icon="mdi-swap-horizontal"
                                    color="primary"
                                    variant="tonal"
                                    size="large"
                                    rounded="circle"
                                    @click="swapUnits"
                                />
                            </v-col>

                            <!-- TO CARD -->
                            <v-col cols="12" md="5">
                                <v-card variant="outlined" class="pa-4 rounded-lg">
                                    <v-card-subtitle class="text-title-medium font-weight-bold mb-2 px-0">
                                        {{ t('to') }}
                                    </v-card-subtitle>
                                    <v-text-field
                                        :model-value="outputValueFormatted"
                                        :label="t('result')"
                                        readonly
                                        density="comfortable"
                                        variant="outlined"
                                        append-inner-icon="mdi-content-copy"
                                        class="mb-3 font-mono"
                                        @click:append-inner="copyValue(outputValue)"
                                    />
                                    <v-select
                                        v-model="toUnit"
                                        :items="currentUnits"
                                        item-title="name"
                                        item-value="key"
                                        :label="t('select_unit')"
                                        density="comfortable"
                                        variant="outlined"
                                        hide-details
                                    />
                                </v-card>
                            </v-col>
                        </v-row>

                        <!-- Formula Reference Badge -->
                        <div v-if="formulaExplanation" class="mt-4 text-center">
                            <v-chip variant="tonal" color="primary" size="small" class="font-mono">
                                {{ formulaExplanation }}
                            </v-chip>
                        </div>

                        <!-- FULL CONVERSION TABLE -->
                        <v-divider class="my-6" />

                        <h3 class="text-title-large font-weight-bold mb-4">
                            {{ t('all_units_table') }}
                        </h3>

                        <v-table density="compact" class="rounded-lg border">
                            <thead>
                                <tr>
                                    <th class="text-left font-weight-bold">{{ t('unit') }}</th>
                                    <th class="text-left font-weight-bold">{{ t('value') }}</th>
                                    <th class="text-right font-weight-bold">{{ t('copy') }}</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="item in allConversions" :key="item.key">
                                    <td class="font-weight-medium">{{ item.name }} ({{ item.symbol }})</td>
                                    <td class="font-mono">{{ item.formatted }}</td>
                                    <td class="text-right">
                                        <v-btn
                                            icon="mdi-content-copy"
                                            size="x-small"
                                            variant="text"
                                            @click="copyValue(item.value)"
                                        />
                                    </td>
                                </tr>
                            </tbody>
                        </v-table>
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

const snackbar = ref(false)
const inputValue = ref<number>(1)

type CategoryKey = 'length' | 'mass' | 'temperature' | 'speed' | 'area' | 'volume'
const selectedCategory = ref<CategoryKey>('length')

interface UnitDef {
    key: string
    name: string
    symbol: string
    toBase?: (val: number) => number
    fromBase?: (val: number) => number
    rate?: number // relative to base
}

const categories = [
    { key: 'length' as CategoryKey, titleKey: 'category_length', icon: 'mdi-ruler' },
    { key: 'mass' as CategoryKey, titleKey: 'category_mass', icon: 'mdi-weight-kilogram' },
    { key: 'temperature' as CategoryKey, titleKey: 'category_temperature', icon: 'mdi-thermometer' },
    { key: 'speed' as CategoryKey, titleKey: 'category_speed', icon: 'mdi-speedometer' },
    { key: 'area' as CategoryKey, titleKey: 'category_area', icon: 'mdi-texture-box' },
    { key: 'volume' as CategoryKey, titleKey: 'category_volume', icon: 'mdi-cup-water' },
]

const unitDefinitions: Record<CategoryKey, UnitDef[]> = {
    length: [
        { key: 'meter', name: 'Meter', symbol: 'm', rate: 1 },
        { key: 'kilometer', name: 'Kilometer', symbol: 'km', rate: 1000 },
        { key: 'centimeter', name: 'Centimeter', symbol: 'cm', rate: 0.01 },
        { key: 'millimeter', name: 'Millimeter', symbol: 'mm', rate: 0.001 },
        { key: 'mile', name: 'Mile', symbol: 'mi', rate: 1609.344 },
        { key: 'yard', name: 'Yard', symbol: 'yd', rate: 0.9144 },
        { key: 'foot', name: 'Foot', symbol: 'ft', rate: 0.3048 },
        { key: 'inch', name: 'Inch', symbol: 'in', rate: 0.0254 },
        { key: 'nautical_mile', name: 'Nautical Mile', symbol: 'NM', rate: 1852 },
    ],
    mass: [
        { key: 'kilogram', name: 'Kilogram', symbol: 'kg', rate: 1 },
        { key: 'gram', name: 'Gram', symbol: 'g', rate: 0.001 },
        { key: 'milligram', name: 'Milligram', symbol: 'mg', rate: 0.000001 },
        { key: 'metric_ton', name: 'Metric Ton', symbol: 't', rate: 1000 },
        { key: 'pound', name: 'Pound', symbol: 'lb', rate: 0.45359237 },
        { key: 'ounce', name: 'Ounce', symbol: 'oz', rate: 0.028349523125 },
        { key: 'stone', name: 'Stone', symbol: 'st', rate: 6.35029318 },
    ],
    temperature: [
        {
            key: 'celsius', name: 'Celsius', symbol: '°C',
            toBase: (v: number) => v,
            fromBase: (v: number) => v
        },
        {
            key: 'fahrenheit', name: 'Fahrenheit', symbol: '°F',
            toBase: (v: number) => (v - 32) * (5 / 9),
            fromBase: (v: number) => (v * (9 / 5)) + 32
        },
        {
            key: 'kelvin', name: 'Kelvin', symbol: 'K',
            toBase: (v: number) => v - 273.15,
            fromBase: (v: number) => v + 273.15
        },
    ],
    speed: [
        { key: 'kmh', name: 'Kilometers per hour', symbol: 'km/h', rate: 1 },
        { key: 'mph', name: 'Miles per hour', symbol: 'mph', rate: 1.609344 },
        { key: 'mps', name: 'Meters per second', symbol: 'm/s', rate: 3.6 },
        { key: 'knot', name: 'Knots', symbol: 'kn', rate: 1.852 },
    ],
    area: [
        { key: 'sq_meter', name: 'Square Meter', symbol: 'm²', rate: 1 },
        { key: 'sq_kilometer', name: 'Square Kilometer', symbol: 'km²', rate: 1000000 },
        { key: 'sq_foot', name: 'Square Foot', symbol: 'ft²', rate: 0.09290304 },
        { key: 'acre', name: 'Acre', symbol: 'ac', rate: 4046.8564224 },
        { key: 'hectare', name: 'Hectare', symbol: 'ha', rate: 10000 },
        { key: 'thai_rai', name: 'Thai Rai (ไร่)', symbol: 'rai', rate: 1600 },
        { key: 'thai_ngan', name: 'Thai Ngan (งาน)', symbol: 'ngan', rate: 400 },
        { key: 'thai_sq_wah', name: 'Thai Sq Wah (ตารางวา)', symbol: 'sq wah', rate: 4 },
    ],
    volume: [
        { key: 'liter', name: 'Liter', symbol: 'L', rate: 1 },
        { key: 'milliliter', name: 'Milliliter', symbol: 'mL', rate: 0.001 },
        { key: 'cubic_meter', name: 'Cubic Meter', symbol: 'm³', rate: 1000 },
        { key: 'gallon_us', name: 'Gallon (US)', symbol: 'gal', rate: 3.785411784 },
        { key: 'fluid_oz_us', name: 'Fluid Ounce (US)', symbol: 'fl oz', rate: 0.0295735295625 },
        { key: 'cup_us', name: 'Cup (US)', symbol: 'cup', rate: 0.2365882365 },
    ]
}

const fromUnit = ref<string>('kilometer')
const toUnit = ref<string>('mile')

const currentUnits = computed(() => {
    return unitDefinitions[selectedCategory.value]
})

function selectCategory(cat: CategoryKey) {
    selectedCategory.value = cat
    const units = unitDefinitions[cat]
    fromUnit.value = units[0].key
    toUnit.value = units[1] ? units[1].key : units[0].key
}

function swapUnits() {
    const temp = fromUnit.value
    fromUnit.value = toUnit.value
    toUnit.value = temp
}

function convertValue(val: number, fromKey: string, toKey: string, cat: CategoryKey): number {
    const units = unitDefinitions[cat]
    const uFrom = units.find(u => u.key === fromKey)
    const uTo = units.find(u => u.key === toKey)
    if (!uFrom || !uTo) return 0

    // Non-linear converter (e.g. Temperature)
    if (uFrom.toBase && uTo.fromBase) {
        const baseVal = uFrom.toBase(val)
        return uTo.fromBase(baseVal)
    }

    // Linear converter (via rate)
    const rateFrom = uFrom.rate || 1
    const rateTo = uTo.rate || 1
    const baseVal = val * rateFrom
    return baseVal / rateTo
}

const outputValue = computed(() => {
    const v = typeof inputValue.value === 'number' ? inputValue.value : 0
    return convertValue(v, fromUnit.value, toUnit.value, selectedCategory.value)
})

const outputValueFormatted = computed(() => {
    const num = outputValue.value
    if (isNaN(num)) return '0'
    if (Math.abs(num) >= 1e9 || (Math.abs(num) < 1e-4 && num !== 0)) {
        return num.toExponential(6)
    }
    return parseFloat(num.toFixed(6)).toString()
})

const formulaExplanation = computed(() => {
    const units = unitDefinitions[selectedCategory.value]
    const uFrom = units.find(u => u.key === fromUnit.value)
    const uTo = units.find(u => u.key === toUnit.value)
    if (!uFrom || !uTo) return ''

    if (selectedCategory.value === 'temperature') {
        if (fromUnit.value === 'celsius' && toUnit.value === 'fahrenheit') return '(°C × 9/5) + 32 = °F'
        if (fromUnit.value === 'fahrenheit' && toUnit.value === 'celsius') return '(°F - 32) × 5/9 = °C'
        if (fromUnit.value === 'celsius' && toUnit.value === 'kelvin') return '°C + 273.15 = K'
        if (fromUnit.value === 'kelvin' && toUnit.value === 'celsius') return 'K - 273.15 = °C'
    }

    const oneInTarget = convertValue(1, fromUnit.value, toUnit.value, selectedCategory.value)
    const formatted = parseFloat(oneInTarget.toFixed(6)).toString()
    return `1 ${uFrom.symbol} = ${formatted} ${uTo.symbol}`
})

const allConversions = computed(() => {
    const v = typeof inputValue.value === 'number' ? inputValue.value : 0
    const units = unitDefinitions[selectedCategory.value]
    return units.map(u => {
        const converted = convertValue(v, fromUnit.value, u.key, selectedCategory.value)
        let formatted = ''
        if (Math.abs(converted) >= 1e9 || (Math.abs(converted) < 1e-4 && converted !== 0)) {
            formatted = converted.toExponential(6)
        } else {
            formatted = parseFloat(converted.toFixed(6)).toString()
        }
        return {
            key: u.key,
            name: u.name,
            symbol: u.symbol,
            value: converted,
            formatted
        }
    })
})

function copyValue(val: number | string) {
    navigator.clipboard.writeText(String(val))
    snackbar.value = true
}
</script>

<style scoped>
.font-mono {
    font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
}
</style>

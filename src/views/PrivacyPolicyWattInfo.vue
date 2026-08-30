<template>
    <v-container class="pa-4 pa-md-6">
        <!-- Back Navigation & Quick Actions -->
        <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-4">
            <PageHeader />
            <div class="d-flex align-center ga-2">
                <v-btn
                    variant="tonal"
                    color="primary"
                    size="small"
                    prepend-icon="mdi-link-variant"
                    rounded="pill"
                    class="font-weight-medium"
                    @click="copyPageUrl"
                >
                    {{ copySuccess ? $t('copied_to_clipboard') : 'Copy Link' }}
                </v-btn>
                <v-btn
                    variant="tonal"
                    color="secondary"
                    size="small"
                    prepend-icon="mdi-printer"
                    rounded="pill"
                    class="font-weight-medium d-none d-sm-inline-flex"
                    @click="printPolicy"
                >
                    Print
                </v-btn>
            </div>
        </div>

        <v-row justify="center">
            <v-col
                cols="12"
                md="10"
                lg="9"
                xl="8"
            >
                <v-card class="elevation-3 rounded-xl overflow-hidden mb-6">
                    <!-- Hero Banner -->
                    <div class="hero-banner pa-6 pa-md-8 text-center text-white">
                        <div class="d-inline-flex align-center justify-center rounded-circle bg-white text-primary pa-3 mb-4 shadow-sm">
                            <v-icon icon="mdi-battery-charging-high" size="40" />
                        </div>
                        <h1 class="text-headline-large text-md-display-small font-weight-bold mb-2">
                            Privacy Policy
                        </h1>
                        <p class="text-title-large font-weight-medium opacity-90 mb-3">
                            Battery & Charging (WattInfo)
                        </p>
                        <div class="d-inline-flex align-center px-3 py-1 rounded-pill bg-white-opacity">
                            <v-icon icon="mdi-calendar-clock" size="18" class="mr-2" />
                            <span class="text-body-medium font-weight-medium">Effective Date: August 30, 2026</span>
                        </div>
                    </div>

                    <!-- Privacy Commitment Highlights -->
                    <div class="bg-surface-variant px-4 py-3 d-flex flex-wrap justify-center ga-2 border-b">
                        <v-chip size="small" variant="flat" color="success" prepend-icon="mdi-cellphone-lock">
                            100% Local Processing
                        </v-chip>
                        <v-chip size="small" variant="flat" color="info" prepend-icon="mdi-shield-check-outline">
                            No Personal Data (PII)
                        </v-chip>
                        <v-chip size="small" variant="flat" color="primary" prepend-icon="mdi-cloud-off-outline">
                            No Remote Storage
                        </v-chip>
                    </div>

                    <v-card-text class="pa-4 pa-md-8 policy-content">
                        <!-- Overview Alert -->
                        <v-alert
                            color="primary"
                            variant="tonal"
                            icon="mdi-shield-account-outline"
                            rounded="lg"
                            class="mb-6"
                        >
                            <div class="text-body-large font-weight-medium">
                                Your privacy is our top priority. <strong>Battery & Charging (WattInfo)</strong> operates with an on-device architecture, ensuring all battery and charging telemetry remains on your device.
                            </div>
                        </v-alert>

                        <!-- Section 1 -->
                        <section class="mb-8">
                            <div class="d-flex align-center mb-3">
                                <v-avatar color="primary" size="32" class="mr-3 font-weight-bold text-white">
                                    1
                                </v-avatar>
                                <h2 class="text-headline-small font-weight-bold text-primary">
                                    Information We Collect
                                </h2>
                            </div>
                            <p class="text-body-large text-medium-emphasis mb-4">
                                The App is designed to provide real-time battery and charging metrics. To function, it accesses specific device information:
                            </p>

                            <v-row dense>
                                <v-col cols="12" md="4">
                                    <v-card variant="outlined" class="pa-4 h-100 rounded-lg policy-card">
                                        <div class="d-flex align-center mb-2">
                                            <v-icon icon="mdi-battery-heart-variant" color="primary" class="mr-2" size="24" />
                                            <h3 class="text-title-medium font-weight-bold mb-0">
                                                Battery & Hardware Data
                                            </h3>
                                        </div>
                                        <p class="text-body-medium text-medium-emphasis mb-0">
                                            We access real-time battery statistics including wattage, amperage, voltage, temperature, health status, cycle counts, and capacity.
                                        </p>
                                    </v-card>
                                </v-col>

                                <v-col cols="12" md="4">
                                    <v-card variant="outlined" class="pa-4 h-100 rounded-lg policy-card">
                                        <div class="d-flex align-center mb-2">
                                            <v-icon icon="mdi-cellphone-cog" color="primary" class="mr-2" size="24" />
                                            <h3 class="text-title-medium font-weight-bold mb-0">
                                                System Information
                                            </h3>
                                        </div>
                                        <p class="text-body-medium text-medium-emphasis mb-0">
                                            We identify your device model and manufacturer to provide accurate hardware-specific calculations.
                                        </p>
                                    </v-card>
                                </v-col>

                                <v-col cols="12" md="4">
                                    <v-card variant="outlined" class="pa-4 h-100 rounded-lg policy-card">
                                        <div class="d-flex align-center mb-2">
                                            <v-icon icon="mdi-tune-variant" color="primary" class="mr-2" size="24" />
                                            <h3 class="text-title-medium font-weight-bold mb-0">
                                                Local Settings
                                            </h3>
                                        </div>
                                        <p class="text-body-medium text-medium-emphasis mb-0">
                                            We store your preferences (such as theme mode, language, and charging targets) locally on your device using Android's Shared Preferences.
                                        </p>
                                    </v-card>
                                </v-col>
                            </v-row>
                        </section>

                        <v-divider class="mb-8" />

                        <!-- Section 2 -->
                        <section class="mb-8">
                            <div class="d-flex align-center mb-3">
                                <v-avatar color="primary" size="32" class="mr-3 font-weight-bold text-white">
                                    2
                                </v-avatar>
                                <h2 class="text-headline-small font-weight-bold text-primary">
                                    How We Use Information
                                </h2>
                            </div>

                            <v-list class="bg-transparent pa-0">
                                <v-list-item class="px-0 mb-3">
                                    <template #prepend>
                                        <v-icon icon="mdi-calculator-variant-outline" color="primary" class="mr-3" />
                                    </template>
                                    <v-list-item-title class="text-title-medium font-weight-bold mb-1">
                                        Core Functionality
                                    </v-list-item-title>
                                    <v-list-item-subtitle class="text-body-medium text-medium-emphasis text-wrap">
                                        All battery data is processed locally on your device to calculate averages (e.g., discharge rate, average charging speed) and provide time-to-full or time-to-empty estimates.
                                    </v-list-item-subtitle>
                                </v-list-item>

                                <v-list-item class="px-0 mb-3">
                                    <template #prepend>
                                        <v-icon icon="mdi-bell-badge-outline" color="primary" class="mr-3" />
                                    </template>
                                    <v-list-item-title class="text-title-medium font-weight-bold mb-1">
                                        Foreground Service
                                    </v-list-item-title>
                                    <v-list-item-subtitle class="text-body-medium text-medium-emphasis text-wrap">
                                        If enabled, the App uses a foreground service to display a real-time wattage icon in your status bar. This requires the <code>POST_NOTIFICATIONS</code> permission.
                                    </v-list-item-subtitle>
                                </v-list-item>

                                <v-list-item class="px-0 mb-0">
                                    <template #prepend>
                                        <v-icon icon="mdi-bullhorn-outline" color="primary" class="mr-3" />
                                    </template>
                                    <v-list-item-title class="text-title-medium font-weight-bold mb-1">
                                        Monetization
                                    </v-list-item-title>
                                    <v-list-item-subtitle class="text-body-medium text-medium-emphasis text-wrap">
                                        The App uses Google AdMob for advertisements. AdMob may collect and use identifiers (such as the Android Advertising ID) and device information to serve relevant ads.
                                    </v-list-item-subtitle>
                                </v-list-item>
                            </v-list>
                        </section>

                        <v-divider class="mb-8" />

                        <!-- Section 3 -->
                        <section class="mb-8">
                            <div class="d-flex align-center mb-3">
                                <v-avatar color="primary" size="32" class="mr-3 font-weight-bold text-white">
                                    3
                                </v-avatar>
                                <h2 class="text-headline-small font-weight-bold text-primary">
                                    Data Transmission and Storage
                                </h2>
                            </div>

                            <v-row dense>
                                <v-col cols="12" sm="6">
                                    <v-card variant="tonal" color="surface-variant" class="pa-4 h-100 rounded-lg">
                                        <div class="d-flex align-center mb-2">
                                            <v-icon icon="mdi-database-check-outline" color="primary" class="mr-2" size="24" />
                                            <h3 class="text-title-medium font-weight-bold mb-0">
                                                Local Processing
                                            </h3>
                                        </div>
                                        <p class="text-body-medium text-medium-emphasis mb-0">
                                            All battery metrics and statistics calculated by the App are stored in your device's memory or local storage. We do not transmit your battery history or hardware data to any external servers.
                                        </p>
                                    </v-card>
                                </v-col>

                                <v-col cols="12" sm="6">
                                    <v-card variant="tonal" color="surface-variant" class="pa-4 h-100 rounded-lg">
                                        <div class="d-flex align-center mb-2">
                                            <v-icon icon="mdi-account-off-outline" color="success" class="mr-2" size="24" />
                                            <h3 class="text-title-medium font-weight-bold mb-0">
                                                No Personal Data
                                            </h3>
                                        </div>
                                        <p class="text-body-medium text-medium-emphasis mb-0">
                                            We do not collect personally identifiable information (PII) such as your name, email address, phone number, or location.
                                        </p>
                                    </v-card>
                                </v-col>
                            </v-row>
                        </section>

                        <v-divider class="mb-8" />

                        <!-- Section 4 -->
                        <section class="mb-8">
                            <div class="d-flex align-center mb-3">
                                <v-avatar color="primary" size="32" class="mr-3 font-weight-bold text-white">
                                    4
                                </v-avatar>
                                <h2 class="text-headline-small font-weight-bold text-primary">
                                    Third-Party Services
                                </h2>
                            </div>
                            <p class="text-body-large text-medium-emphasis mb-3">
                                The App integrates with the following third-party services:
                            </p>

                            <v-card variant="outlined" class="pa-4 rounded-lg">
                                <div class="d-flex align-start flex-wrap justify-space-between ga-3">
                                    <div class="d-flex align-start">
                                        <v-icon icon="mdi-google" color="primary" class="mr-3 mt-1" size="24" />
                                        <div>
                                            <h3 class="text-title-medium font-weight-bold mb-1">
                                                Google AdMob
                                            </h3>
                                            <p class="text-body-medium text-medium-emphasis mb-2">
                                                Used to display advertisements. Google’s use of advertising cookies enables it and its partners to serve ads based on your visit to this App and/or other sites on the Internet.
                                            </p>
                                            <v-btn
                                                href="https://policies.google.com/privacy"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                variant="outlined"
                                                color="primary"
                                                size="small"
                                                append-icon="mdi-open-in-new"
                                                rounded="pill"
                                            >
                                                Google Privacy & Terms
                                            </v-btn>
                                        </div>
                                    </div>
                                </div>
                            </v-card>
                        </section>

                        <v-divider class="mb-8" />

                        <!-- Section 5 -->
                        <section class="mb-8">
                            <div class="d-flex align-center mb-3">
                                <v-avatar color="primary" size="32" class="mr-3 font-weight-bold text-white">
                                    5
                                </v-avatar>
                                <h2 class="text-headline-small font-weight-bold text-primary">
                                    Permissions
                                </h2>
                            </div>
                            <p class="text-body-large text-medium-emphasis mb-3">
                                The App may request the following permissions:
                            </p>

                            <v-list class="bg-transparent pa-0">
                                <v-card variant="outlined" class="mb-3 pa-3 rounded-lg">
                                    <div class="d-flex align-start">
                                        <v-icon icon="mdi-bell-ring-outline" color="primary" class="mr-3 mt-1" />
                                        <div>
                                            <div class="d-flex align-center flex-wrap ga-2 mb-1">
                                                <h3 class="text-title-medium font-weight-bold mb-0">
                                                    Notifications
                                                </h3>
                                                <v-chip size="x-small" color="primary" variant="tonal" class="font-mono">
                                                    POST_NOTIFICATIONS
                                                </v-chip>
                                            </div>
                                            <p class="text-body-medium text-medium-emphasis mb-0">
                                                Required to show real-time battery status in the notification area.
                                            </p>
                                        </div>
                                    </div>
                                </v-card>

                                <v-card variant="outlined" class="pa-3 rounded-lg">
                                    <div class="d-flex align-start">
                                        <v-icon icon="mdi-application-cog-outline" color="primary" class="mr-3 mt-1" />
                                        <div>
                                            <div class="d-flex align-center flex-wrap ga-2 mb-1">
                                                <h3 class="text-title-medium font-weight-bold mb-0">
                                                    Foreground Service
                                                </h3>
                                                <v-chip size="x-small" color="primary" variant="tonal" class="font-mono">
                                                    FOREGROUND_SERVICE
                                                </v-chip>
                                            </div>
                                            <p class="text-body-medium text-medium-emphasis mb-0">
                                                Required to keep the monitoring active when the App is in the background.
                                            </p>
                                        </div>
                                    </div>
                                </v-card>
                            </v-list>
                        </section>

                        <v-divider class="mb-8" />

                        <!-- Section 6 -->
                        <section class="mb-8">
                            <div class="d-flex align-center mb-3">
                                <v-avatar color="primary" size="32" class="mr-3 font-weight-bold text-white">
                                    6
                                </v-avatar>
                                <h2 class="text-headline-small font-weight-bold text-primary">
                                    Data Retention
                                </h2>
                            </div>
                            <v-card variant="tonal" color="surface-variant" class="pa-4 rounded-lg">
                                <div class="d-flex align-start">
                                    <v-icon icon="mdi-delete-sweep-outline" color="primary" class="mr-3 mt-1" size="24" />
                                    <p class="text-body-large text-medium-emphasis mb-0">
                                        Since all battery data is processed locally, it is cleared if you clear the App's cache or uninstall the App. Preferences stored in Shared Preferences are deleted upon uninstallation.
                                    </p>
                                </div>
                            </v-card>
                        </section>

                        <v-divider class="mb-8" />

                        <!-- Section 7 -->
                        <section>
                            <div class="d-flex align-center mb-3">
                                <v-avatar color="primary" size="32" class="mr-3 font-weight-bold text-white">
                                    7
                                </v-avatar>
                                <h2 class="text-headline-small font-weight-bold text-primary">
                                    Changes to This Policy
                                </h2>
                            </div>
                            <v-card variant="tonal" color="surface-variant" class="pa-4 rounded-lg">
                                <div class="d-flex align-start">
                                    <v-icon icon="mdi-update" color="primary" class="mr-3 mt-1" size="24" />
                                    <p class="text-body-large text-medium-emphasis mb-0">
                                        We may update our Privacy Policy from time to time. You are advised to review this page periodically for any changes.
                                    </p>
                                </div>
                            </v-card>
                        </section>
                    </v-card-text>

                    <!-- Card Footer -->
                    <div class="bg-surface-variant pa-4 text-center text-body-medium text-medium-emphasis border-t">
                        <span>WattInfo &bull; Battery & Charging Telemetry Utility</span>
                    </div>
                </v-card>
            </v-col>
        </v-row>
    </v-container>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import PageHeader from '@/components/Core/PageHeader.vue'

const copySuccess = ref(false)

function copyPageUrl() {
    navigator.clipboard.writeText(window.location.href).then(() => {
        copySuccess.value = true
        setTimeout(() => {
            copySuccess.value = false
        }, 2500)
    })
}

function printPolicy() {
    window.print()
}
</script>

<style scoped>
.hero-banner {
    background: linear-gradient(135deg, var(--v-theme-primary) 0%, rgba(98, 0, 238, 0.8) 100%);
}

.bg-white-opacity {
    background: rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(8px);
}

.policy-card {
    transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}

.policy-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08) !important;
    border-color: rgb(var(--v-theme-primary));
}

.font-mono {
    font-family: monospace, monospace;
}

@media print {
    :deep(.v-btn),
    :deep(.v-chip) {
        box-shadow: none !important;
    }
}
</style>

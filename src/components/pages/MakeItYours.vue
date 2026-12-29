<!--
  - SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import type { Mode } from '../../look.ts'

import { mdiCheck } from '@mdi/js'
import { translate as t } from '@nextcloud/l10n'
import { generateUrl } from '@nextcloud/router'
import { ref } from 'vue'
import NcIconSvgWrapper from '@nextcloud/vue/components/NcIconSvgWrapper'
import NcLoadingIcon from '@nextcloud/vue/components/NcLoadingIcon'
import WizardPage from '../WizardPage.vue'
import { backgroundUrl, getCurrentMode, look, setBackground, setMode } from '../../look.ts'

const settingsUrl = generateUrl('/settings/user/theming')

const modes: { id: Mode, label: string }[] = [
	{ id: 'light', label: t('firstrunwizard', 'Light') },
	{ id: 'dark', label: t('firstrunwizard', 'Dark') },
	{ id: 'default', label: t('firstrunwizard', 'Like my device') },
]

/** A small selection of the backgrounds that are shipped with the theming app */
const backgrounds = [
	{ id: 'default', label: t('firstrunwizard', 'Default') },
	{ id: 'jenna-kim-the-globe.webp', label: t('firstrunwizard', 'Globe') },
	{ id: 'kamil-porembinski-clouds.jpg', label: t('firstrunwizard', 'Clouds') },
	{ id: 'ted-moravec-morning-fog.jpg', label: t('firstrunwizard', 'Morning fog') },
	{ id: 'stefanus-martanto-setyo-husodo-underwater-ocean.jpg', label: t('firstrunwizard', 'Ocean') },
	{ id: 'bernard-spragg-new-zealand-fern.jpg', label: t('firstrunwizard', 'Fern') },
	{ id: 'hannah-maclean-soft-floral.jpg', label: t('firstrunwizard', 'Floral') },
	{ id: 'nasa-waxing-crescent-moon.jpg', label: t('firstrunwizard', 'Moon') },
]

const mode = ref(getCurrentMode())
const background = ref(look.background)
const loading = ref('')
const failed = ref(false)

/**
 * Apply a change and show that it is loading
 *
 * @param id - The selected entry
 * @param change - Function to apply the change
 */
async function apply(id: string, change: () => Promise<void>) {
	if (loading.value) {
		return
	}
	loading.value = id
	failed.value = false
	try {
		await change()
	} catch {
		failed.value = true
	} finally {
		loading.value = ''
		mode.value = getCurrentMode()
		background.value = look.background
	}
}
</script>

<template>
	<WizardPage
		:title="t('firstrunwizard', 'Make it yours')"
		:subtitle="t('firstrunwizard', 'Pick a look and watch your Nextcloud change right behind this window.')">
		<div
			v-if="look.canChangeMode"
			:class="$style.modes"
			role="group"
			:aria-label="t('firstrunwizard', 'Light or dark')">
			<button
				v-for="{ id, label } of modes"
				:key="id"
				type="button"
				:class="[$style.option, $style.mode]"
				:aria-pressed="mode === id"
				@click="apply(id, () => setMode(id))">
				<span :class="[$style.preview, $style[`preview_${id}`]]">
					<span :class="$style.previewWindow" />
				</span>
				<span>{{ label }}</span>
			</button>
		</div>

		<div :class="$style.backgrounds" role="group" :aria-label="t('firstrunwizard', 'Background')">
			<button
				v-for="{ id, label }, index of backgrounds"
				:key="id"
				type="button"
				:class="[$style.option, $style.background]"
				:style="{
					'--reveal-delay': `${index * 45}ms`,
					backgroundImage: id === 'default' ? undefined : `url('${backgroundUrl(id, true)}')`,
				}"
				:aria-pressed="background === id"
				@click="apply(id === 'default' ? 'default-background' : id, () => setBackground(id))">
				<span :class="$style.status">
					<NcLoadingIcon v-if="loading === (id === 'default' ? 'default-background' : id)" appearance="light" />
					<NcIconSvgWrapper v-else-if="background === id" :class="$style.selected" :path="mdiCheck" />
				</span>
				<span :class="$style.label">{{ label }}</span>
			</button>
		</div>

		<p v-if="failed" role="alert">
			{{ t('firstrunwizard', 'Could not change the look, please try again.') }}
		</p>
		<p :class="$style.hint">
			<a :href="settingsUrl" target="_blank">{{ t('firstrunwizard', 'More options in the appearance settings') }} ↗</a>
		</p>
	</WizardPage>
</template>

<style module>
.modes,
.backgrounds {
	display: grid;
	gap: calc(3 * var(--default-grid-baseline));
	box-sizing: border-box;
	width: 100%;
	/* Space for the outline of the selected entry */
	padding-inline: 6px;
}

.modes {
	grid-template-columns: repeat(3, 1fr);
}

.backgrounds {
	grid-template-columns: repeat(auto-fill, minmax(118px, 1fr));
}

.option {
	margin: 0 !important;
	border: none !important;
	border-radius: var(--border-radius-large) !important;
	font-weight: 600;
	transition: transform .2s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow .2s ease;
}

.option:hover {
	transform: translateY(-2px) scale(1.02);
}

.option:focus-visible {
	outline: 2px solid var(--color-main-text) !important;
	outline-offset: 2px;
}

.option[aria-pressed="true"] {
	box-shadow: 0 0 0 2px var(--color-main-background), 0 0 0 5px var(--color-primary-element) !important;
}

.mode {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: var(--default-grid-baseline);
	padding: calc(2 * var(--default-grid-baseline)) !important;
	color: var(--color-main-text) !important;
	background-color: var(--color-background-hover) !important;
}

.preview {
	display: flex;
	align-items: end;
	justify-content: center;
	width: 100%;
	height: 52px;
	border-radius: var(--border-radius-element, 8px);
	overflow: hidden;
	background: linear-gradient(135deg, #7fc4ff, #0082c9);
}

.previewWindow {
	width: 70%;
	height: 36px;
	border-radius: 6px 6px 0 0;
	background: linear-gradient(#c9ced4, #c9ced4) 10px 10px / 45% 4px no-repeat, linear-gradient(#dfe3e7, #dfe3e7) 10px 20px / 65% 4px no-repeat, #fff;
}

.preview_dark {
	background: linear-gradient(135deg, #1d4a68, #0b2234);
}

.preview_dark .previewWindow {
	background: linear-gradient(#6b7280, #6b7280) 10px 10px / 45% 4px no-repeat, linear-gradient(#444b55, #444b55) 10px 20px / 65% 4px no-repeat, #171717;
}

.preview_default {
	background: linear-gradient(115deg, #59b2f2 50%, #0e2c42 50%);
}

.preview_default .previewWindow {
	background: linear-gradient(115deg, #fff 50%, #171717 50%);
}

.background {
	position: relative;
	height: 88px;
	overflow: hidden;
	background-color: var(--color-primary-element) !important;
	background-image: linear-gradient(135deg, #7fc4ff, #0082c9);
	background-size: cover !important;
	background-position: center !important;
	animation: reveal .45s var(--reveal-delay) cubic-bezier(0.22, 1, 0.36, 1) backwards;
}

.status {
	position: absolute;
	inset-block-start: var(--default-grid-baseline);
	inset-inline-end: var(--default-grid-baseline);
}

.selected {
	color: #fff;
	background-color: rgba(0, 0, 0, .55);
	border-radius: 50%;
	min-width: 26px !important;
	min-height: 26px !important;
	animation: pop .3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.label {
	position: absolute;
	inset-block-end: 0;
	inset-inline: 0;
	padding: 12px 6px 4px;
	color: #fff;
	font-size: var(--font-size-small, 13px);
	background: linear-gradient(transparent, rgba(0, 0, 0, .75));
}

.hint a {
	color: var(--color-text-maxcontrast);
	text-decoration: underline;
}

@keyframes reveal {
	from { opacity: 0; transform: translateY(12px); }
}

@keyframes pop {
	from { transform: scale(0); }
}

@media (prefers-reduced-motion: reduce) {
	.option,
	.background,
	.selected {
		animation: none;
		transition: none;
	}

	.option:hover {
		transform: none;
	}
}
</style>

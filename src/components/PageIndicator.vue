<!--
  - SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import type { IPage } from '../pages.ts'

import { translate as t } from '@nextcloud/l10n'
import { computed } from 'vue'

/** Index of the current page, or -1 for the intro */
const currentIndex = defineModel<number>({ required: true })

const props = defineProps<{
	pages: IPage[]
	/** Use white dots, for the video of the intro */
	onVideo?: boolean
}>()

const dots = computed(() => [
	{ id: 'intro', name: t('firstrunwizard', 'Introduction') },
	...props.pages,
])
</script>

<template>
	<nav :class="[$style.dots, { [$style.on_video]: onVideo }]" :aria-label="t('firstrunwizard', 'Pages')">
		<button
			v-for="page, index of dots"
			:key="page.id"
			type="button"
			:class="$style.dot"
			:title="page.name"
			:aria-label="page.name"
			:aria-current="index - 1 === currentIndex ? 'step' : undefined"
			@click="currentIndex = index - 1" />
	</nav>
</template>

<style module lang="scss">
.dots {
	--dot-color: var(--color-border-maxcontrast);
	--dot-color-active: var(--color-primary-element);
	display: flex;
	justify-content: center;
}

.dot {
	// The button is larger than the visible dot to be easier to hit
	display: flex;
	align-items: center;
	justify-content: center;
	width: auto !important;
	min-width: 24px !important;
	min-height: 24px !important;
	margin: 0 !important;
	padding: 0 4px !important;
	border: none !important;
	background: none !important;

	&::before {
		content: '';
		width: 8px;
		height: 8px;
		border-radius: 4px;
		background-color: var(--dot-color);
		transition: width .3s cubic-bezier(0.34, 1.56, 0.64, 1), background-color .3s ease;
	}

	&:hover::before {
		background-color: var(--dot-color-active);
	}

	&[aria-current]::before {
		width: 24px;
		background-color: var(--dot-color-active);
	}

	&:focus-visible {
		outline: 2px solid var(--dot-color-active) !important;
		border-radius: var(--border-radius-small);
	}

	@media (prefers-reduced-motion: reduce) {
		&::before {
			transition: none;
		}
	}
}

.on_video {
	--dot-color: rgba(255, 255, 255, .65);
	--dot-color-active: #fff;

	.dot::before {
		box-shadow: 0 0 4px rgba(0, 0, 0, .35);
	}
}
</style>

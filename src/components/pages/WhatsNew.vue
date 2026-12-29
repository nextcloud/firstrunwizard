<!--
  - SPDX-FileCopyrightText: 2024 Nextcloud GmbH and Nextcloud contributors
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { mdiPause, mdiPlay } from '@mdi/js'
import { translate as t } from '@nextcloud/l10n'
import { ref } from 'vue'
import NcButton from '@nextcloud/vue/components/NcButton'
import NcIconSvgWrapper from '@nextcloud/vue/components/NcIconSvgWrapper'
import FeatureScene from '../FeatureScene.vue'
import WizardPage from '../WizardPage.vue'
import HubRelease from '../../hub-release.ts'

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const paused = ref(false)
</script>

<template>
	<WizardPage
		:title="t('firstrunwizard', 'New in Nextcloud Hub {version}', { version: HubRelease.version }) + ' 🚀'"
		:subtitle="HubRelease.intro">
		<NcButton
			v-if="!reducedMotion"
			:class="$style.pause"
			variant="tertiary"
			:aria-label="paused ? t('firstrunwizard', 'Play animations') : t('firstrunwizard', 'Pause animations')"
			@click="paused = !paused">
			<template #icon>
				<NcIconSvgWrapper :path="paused ? mdiPlay : mdiPause" />
			</template>
		</NcButton>
		<ul :class="$style.cards">
			<li
				v-for="(note, index) of HubRelease.releaseNotes"
				:key="note.scene"
				:class="$style.card"
				:style="{ '--reveal-delay': `${index * 50}ms` }">
				<FeatureScene :name="note.scene" :paused />
				<span :class="$style.text">{{ note.text }}</span>
			</li>
		</ul>
	</WizardPage>
</template>

<style module>
.pause {
	position: absolute !important;
	inset-block-start: var(--default-grid-baseline);
	inset-inline-end: calc(var(--default-clickable-area) + 2 * var(--default-grid-baseline));
}

.cards {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
	gap: calc(3 * var(--default-grid-baseline));
	width: 100%;
}

.card {
	display: flex;
	flex-direction: column;
	gap: var(--default-grid-baseline);
	opacity: 0;
	animation: reveal .45s var(--reveal-delay) cubic-bezier(0.22, 1, 0.36, 1) forwards;
	transition: transform .2s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.card:hover {
	transform: translateY(-3px);
}

.text {
	font-size: var(--font-size-small, 13px);
	line-height: 1.3;
	text-align: center;
	text-wrap: balance;
}

@keyframes reveal {
	from { opacity: 0; translate: 0 14px; }
	to { opacity: 1; translate: 0 0; }
}

@media (prefers-reduced-motion: reduce) {
	.card {
		opacity: 1;
		animation: none;
		transition: none;
	}

	.card:hover {
		transform: none;
	}
}
</style>

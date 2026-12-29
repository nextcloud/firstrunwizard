<!--
  - SPDX-FileCopyrightText: 2023 Nextcloud GmbH and Nextcloud contributors
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { translate as t } from '@nextcloud/l10n'
import { ref } from 'vue'
import AnimatedIcon from '../AnimatedIcon.vue'
import InfoCard from '../InfoCard.vue'
import WizardPage from '../WizardPage.vue'

defineProps<{
	scrollerClasses?: string | string[] | Record<string, boolean>
}>()

const aspects = [
	{
		icon: 'privacy',
		title: t('firstrunwizard', 'Privacy'),
		subtitle: t('firstrunwizard', 'Host your data and files where you decide.'),
	},
	{
		icon: 'productivity',
		title: t('firstrunwizard', 'Productivity'),
		subtitle: t('firstrunwizard', 'Collaborate and communicate across any platform.'),
	},
	{
		icon: 'interoperability',
		title: t('firstrunwizard', 'Interoperability'),
		subtitle: t('firstrunwizard', 'Import and export anything you want with open standards.'),
	},
	{
		icon: 'community',
		title: t('firstrunwizard', 'Community'),
		subtitle: t('firstrunwizard', 'Enjoy constant improvements from a thriving open-source community.'),
	},
] as const

const replay = ref(aspects.map(() => 0))

const versionNumber = t('firstrunwizard', 'This Nextcloud is on version {version}', { version: window.OC.config.versionstring })
</script>

<template>
	<WizardPage
		:scrollerClasses="scrollerClasses"
		:title="t('firstrunwizard', 'A collaboration platform that puts you in control')">
		<InfoCard
			v-for="aspect, index of aspects"
			:key="aspect.icon"
			:class="$style.aspect"
			:revealIndex="index"
			:title="aspect.title"
			:subtitle="aspect.subtitle"
			@mouseenter="replay[index]! += 1">
			<!-- A new key restarts the animation -->
			<AnimatedIcon :key="replay[index]" :name="aspect.icon" />
		</InfoCard>

		<p :class="$style.version">
			{{ versionNumber }}
		</p>
	</WizardPage>
</template>

<style module>
/* Align the headings of cards with a different amount of text */
.aspect > :last-child {
	justify-content: start;
}

.version {
	color: var(--color-text-maxcontrast);
	margin-block: calc(var(--default-grid-baseline) * 4) 0;
	text-align: center;
}
</style>

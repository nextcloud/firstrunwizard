<!--
  - SPDX-FileCopyrightText: 2024 Nextcloud GmbH and Nextcloud contributors
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import type { IPage } from '../pages.ts'

import { mdiArrowLeft, mdiArrowRight, mdiClose } from '@mdi/js'
import { translate as t } from '@nextcloud/l10n'
import { imagePath } from '@nextcloud/router'
import { computed, nextTick, onMounted, ref, useCssModule, useTemplateRef, watch } from 'vue'
import NcButton from '@nextcloud/vue/components/NcButton'
import NcIconSvgWrapper from '@nextcloud/vue/components/NcIconSvgWrapper'
import PageIndicator from './PageIndicator.vue'

const currentIndex = defineModel<number>({ required: true })

const props = defineProps<{
	pages: IPage[]
}>()

const emit = defineEmits<{
	close: []
	tour: []
}>()

/**
 * True if the transition effect should be reversed (e.g. going back)
 */
const reverseTransition = ref(false)

const currentPage = computed(() => props.pages[currentIndex.value]!)
const isFirstPage = computed(() => currentIndex.value === 0)
const isLastPage = computed(() => currentIndex.value === (props.pages.length - 1))

const cssLogoUrl = `url('${imagePath('firstrunwizard', 'nextcloudLogo.svg')}')`

const transitions = useCssModule('transitions')

/**
 * The transition effect to use for the page change
 */
const transitionClasses = computed(() => {
	const direction = reverseTransition.value ? 'right' : 'left'

	return {
		active: transitions['slide-active'],
		enter: transitions[`slide-${direction}-enter`],
		leave: transitions[`slide-${direction}-leave-to`],
	}
})

/**
 * The transition effect for the wave on the first page
 */
const waveTransitionClasses = computed(() => {
	const direction = reverseTransition.value ? 'down' : 'up'
	return {
		active: transitions['slide-active'],
		enter: transitions[`slide-${direction}-enter`],
		leave: transitions[`slide-${direction}-leave-to`],
	}
})

/**
 * When we show a previous page we want to reverse the transition
 */
watch(() => currentIndex.value, (newPage, oldPage) => {
	if (newPage < oldPage) {
		reverseTransition.value = true
	} else {
		reverseTransition.value = false
	}
})

const wrapper = useTemplateRef('wrapper')

/**
 * The focused button might be gone on the next page.
 * Keep the focus within the wizard, otherwise keyboard navigation would stop working.
 */
async function restoreFocus() {
	await nextTick()
	const active = document.activeElement
	if (!active || active === document.body || active.closest('[data-wizard-page]')) {
		wrapper.value?.focus({ preventScroll: true })
	}
}

// The close button of the intro has the focus, but it is about to be hidden
onMounted(() => wrapper.value?.focus({ preventScroll: true }))
watch(currentIndex, restoreFocus)

/**
 * Move to page with given ID
 *
 * @param pageId ID of the page to got to
 */
function goToPage(pageId: string) {
	if (pageId === 'close') {
		// special case: close the wizard
		emit('close')
		return
	}
	if (pageId === 'tour') {
		// special case: close the wizard and explain the page behind it
		emit('tour')
		return
	}
	const id = props.pages.findIndex((page) => page.id === pageId)
	currentIndex.value = id
}
</script>

<template>
	<div ref="wrapper" :class="$style.wrapper" tabindex="-1">
		<!-- The "wave" background for the logo on the first page-->
		<Transition
			:enterClass="waveTransitionClasses.enter"
			:enterActiveClass="waveTransitionClasses.active"
			:leaveActiveClass="waveTransitionClasses.active"
			:leaveToClass="waveTransitionClasses.leave">
			<div v-if="isFirstPage" :class="$style.background_circle" />
		</Transition>

		<!-- Bar on the modal top -->
		<div :class="$style.background_bar" />

		<!-- Back button on mobile if not first page -->
		<NcButton
			v-if="!isFirstPage"
			:aria-label="t('firstrunwizard', 'Go to previous page')"
			:class="$style.button_back"
			variant="tertiary-no-background"
			@click="currentIndex -= 1">
			<template #icon>
				<NcIconSvgWrapper :path="mdiArrowLeft" />
			</template>
		</NcButton>

		<!-- Custom close button to fix color contrast on first page -->
		<NcButton
			:aria-label="t('firstrunwizard', 'Close')"
			:class="$style.button_close"
			:variant="isFirstPage ? 'tertiary-on-primary' : 'tertiary-no-background'"
			@click="$emit('close')">
			<template #icon>
				<NcIconSvgWrapper :path="mdiClose" />
			</template>
		</NcButton>

		<!-- The first page has the logo within a "wave" style background -->
		<div v-if="isFirstPage" :class="$style.logo" />

		<!-- The page that is currently show wrapped in a slide transition -->
		<Transition
			mode="out-in"
			:enterClass="transitionClasses.enter"
			:enterActiveClass="transitionClasses.active"
			:leaveActiveClass="transitionClasses.active"
			:leaveToClass="transitionClasses.leave">
			<component :is="currentPage.component" data-wizard-page :scrollerClasses="isFirstPage ? $style.first_page_scroller : ''" />
		</Transition>

		<!-- Page indicator -->
		<PageIndicator v-model="currentIndex" :class="$style.dots" :pages />

		<!-- Next button(s) -->
		<div :class="$style.button_wrapper">
			<NcButton
				v-for="button, index of currentPage.buttons"
				:key="button.to"
				alignment="center-reverse"
				:variant="index === currentPage.buttons.length - 1 ? 'primary' : 'secondary'"
				:wide="index === currentPage.buttons.length - 1"
				@click="goToPage(button.to)">
				<template v-if="!isLastPage" #icon>
					<NcIconSvgWrapper :path="mdiArrowRight" />
				</template>
				{{ button.label }}
			</NcButton>
		</div>
	</div>
</template>

<style module lang="scss">
.wrapper {
	position: relative;
	outline: none;
	overflow: hidden;
	padding: calc(var(--default-grid-baseline) * 5);
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	width: 100%;
	min-height: min(680px, calc(100dvh - 2 * var(--header-height)));
}

.background_circle {
	height: 6000px;
	width: 6000px;
	border-radius: 3000px;
	background-color: var(--color-primary-element);
	position: absolute;
	top: -5900px;
	inset-inline-start: calc( -3000px + 50%);
}

.background_bar {
	position:absolute;
	top: 0;
	inset-inline-start: 0;
	width: 100%;
	height: 10px;
	background-color: var(--color-primary-element);
}

.dots {
	margin-block: calc(2 * var(--default-grid-baseline));
}

.button_back {
	position: absolute!important;
	top: var(--default-grid-baseline);
	inset-inline-start: var(--default-grid-baseline);
}

.button_close {
	position: absolute!important;
	top: var(--default-grid-baseline);
	inset-inline-end: var(--default-grid-baseline);
}

.button_wrapper {
	display: flex;
	flex-wrap: wrap;
	gap: 22px;
	width: 100%;

	// Do not change width of buttons
	> * {
		flex: 0 0 fit-content;
	}

	// stretch the last one
	> *:last-of-type {
		flex: 1 0 fit-content;
	}
}

.logo {
	height: 70px;
	background-image: var(--image-logoheader, var(--image-logo, v-bind(cssLogoUrl)));
	background-repeat: no-repeat;
	background-position: center;
	background-size: contain;
	margin: auto;
	position: absolute;
	inset-inline-start: 0;
	width: 100%;
	pointer-events: none;
}

// Compensate logo height on first page
.first_page_scroller {
	margin-top: calc(var(--default-grid-baseline) * 8 + 70px) !important;
}
</style>

<style module="transitions">
/**
 * The transition classes
 */
.slide-active {
	/* A springy easing with a little overshoot so pages settle with bounce.
	   `all` (not just transform/opacity) so the first-page "wave" top still animates. */
	transition: all .42s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.slide-left-enter {
	opacity: 0;
	transform: translateX(44px) scale(.96);
}

.slide-left-leave-to {
	opacity: 0;
	transform: translateX(-44px) scale(.96);
}

.slide-right-enter {
	opacity: 0;
	transform: translateX(-44px) scale(.96);
}

.slide-right-leave-to {
	opacity: 0;
	transform: translateX(44px) scale(.96);
}

@media (prefers-reduced-motion: reduce) {
	.slide-active {
		transition: opacity .15s linear;
	}

	.slide-left-enter,
	.slide-left-leave-to,
	.slide-right-enter,
	.slide-right-leave-to {
		transform: none;
	}
}

.slide-up-enter {
	top: calc(-5900px);
}

.slide-up-leave-to {
	top: calc(-5900px - 80px);
}

.slide-down-enter {
	top: calc(-5900px - 80px);
}

.slide-down-leave-to {
	top: calc(-5900px);
}
</style>

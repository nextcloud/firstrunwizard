<!--
  - SPDX-FileCopyrightText: 2023 Nextcloud GmbH and Nextcloud contributors
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import axios from '@nextcloud/axios'
import { loadState } from '@nextcloud/initial-state'
import { generateUrl } from '@nextcloud/router'
import { computed, ref } from 'vue'
import NcModal from '@nextcloud/vue/components/NcModal'
import IntroAnimation from '../components/pages/IntroAnimation.vue'
import SlideShow from '../components/SlideShow.vue'
import SpotlightTour from '../components/SpotlightTour.vue'
import { hideContent, revealContent } from '../page-content.ts'
import allPages from '../pages.ts'

// Exposes open and close functions from the component
defineExpose({ open, close })

/** This is set to true in case the user already received the wizard but Nextcloud was updated to show the changelog only */
const showChangelogOnly = loadState<boolean>('firstrunwizard', 'changelogOnly', false)

const showModal = ref(false)
const showTour = ref(false)
const showAllPages = ref(true)
/** Index of the current page, or -1 for the intro */
const currentPage = ref(-1)
const setReturnFocus = ref<HTMLElement | SVGElement | string>()

const pages = computed(() => showAllPages.value
	? allPages.map((page) => ({ ...page, buttons: page.fullButtons ?? page.buttons }))
	: allPages.filter((page) => !page.fullOnly))
const currentPageId = computed(() => pages.value[currentPage.value]?.id ?? 'intro')

/**
 * Open the first run wizard modal
 *
 * @param focusReturn The element to return focus after the modal is closed
 * @param full Show all pages even if the user has already seen them
 */
function open(focusReturn?: HTMLElement | SVGElement | string, full = false) {
	setReturnFocus.value = focusReturn
	showAllPages.value = full || !showChangelogOnly
	currentPage.value = -1
	showTour.value = false
	showModal.value = true
	hideContent()
}

/**
 * Close the modal
 */
function close() {
	hideModal()
	revealContent()
}

/**
 * Hide the modal and remember that the user has seen it
 */
function hideModal() {
	currentPage.value = -1
	showModal.value = false

	// Important: Do not show again automatically
	axios.delete(generateUrl('/apps/firstrunwizard/wizard'))
}

/**
 * Close the modal and show the most important parts of the page instead
 */
function startTour() {
	hideModal()
	showTour.value = true
}

/**
 * The tour is the last part of the introduction
 */
function endTour() {
	showTour.value = false
	revealContent()
}
</script>

<template>
	<NcModal
		v-if="showModal"
		id="firstrunwizard"
		class="first-run-wizard"
		:class="`first-run-wizard--${currentPageId}`"
		size="normal"
		closeOnClickOutside
		:hasPrevious="currentPage >= 0"
		:hasNext="currentPage < pages.length - 1"
		:setReturnFocus
		@close="close"
		@next="currentPage += 1"
		@previous="currentPage -= 1">
		<IntroAnimation
			v-if="currentPage === -1"
			v-model="currentPage"
			:pages />
		<SlideShow
			v-else
			v-model="currentPage"
			:pages
			@tour="startTour"
			@close="close" />
	</NcModal>
	<SpotlightTour v-if="showTour" @close="endTour" />
</template>

<style lang="scss">
/**
 * Global styles to override vue component styles of the modal
 */

.first-run-wizard .modal-wrapper {
	.modal-container {
		overflow: hidden;

		&__content {
			overflow: hidden;
			height: 100%;
			display: contents;
		}
	}
}

// The slide show has its own close button that fits to the header
.first-run-wizard:not(.first-run-wizard--intro) .modal-container__close {
	display: none !important;
}

/**
 * The widgets of the dashboard only show up, one after the other, when the introduction is done
 */
#app-dashboard {
	.first-run-wizard-active & {
		visibility: hidden;
		opacity: 0;
		transition: opacity .3s ease, visibility 0s .3s;
	}

	.first-run-wizard-finished & {
		> *,
		.panel {
			animation: first-run-wizard-reveal .7s cubic-bezier(0.22, 1, 0.36, 1) backwards;
		}

		@for $i from 1 through 6 {
			.panel:nth-child(#{$i}) {
				animation-delay: $i * .1s;
			}
		}

		.panel:nth-child(n + 7) {
			animation-delay: .7s;
		}
	}
}

@keyframes first-run-wizard-reveal {
	from {
		opacity: 0;
		transform: translateY(24px);
	}
}

/**
 * Only dim the page a little, so that it stays visible behind the wizard.
 * Scoped styles of NcModal need to be overridden, so !important is required.
 */
.first-run-wizard.modal-mask {
	background-color: rgba(0, 0, 0, 0.38) !important;
	transition: background-color .4s ease;
}

// Users should see the effect of what they select
.first-run-wizard--look.modal-mask {
	background-color: rgba(0, 0, 0, 0.08) !important;
}

.first-run-wizard .modal-container {
	box-shadow: 0 24px 60px -12px rgba(0, 0, 0, 0.5) !important;
}

/**
 * The wizard springs up into place and sharpens from a soft blur.
 * NcModal removes the element 300ms after closing, so leaving has to be faster than that.
 */
.first-run-wizard.fade-enter-active {
	transition: opacity .35s ease !important;

	.modal-container {
		transition: transform .6s cubic-bezier(0.22, 1.35, 0.5, 1), filter .4s ease !important;
	}
}

.first-run-wizard.fade-leave-active {
	transition: opacity .28s ease !important;

	.modal-container {
		transition: transform .28s cubic-bezier(0.4, 0, 1, 1) !important;
	}
}

.first-run-wizard.fade-enter-from .modal-container {
	transform: translateY(40px) scale(0.9) !important;
	filter: blur(12px) !important;
}

.first-run-wizard.fade-leave-to .modal-container {
	transform: translateY(22px) scale(0.93) !important;
}

// No space next to the wizard, there is still swiping, the page indicator and the buttons
@media (max-width: 768px) {
	.first-run-wizard .modal-wrapper :is(.prev, .next) {
		display: none !important;
	}
}

@media (prefers-reduced-motion: reduce) {
	#app-dashboard,
	#app-dashboard > *,
	#app-dashboard .panel {
		animation: none !important;
		transition: none !important;
	}

	.first-run-wizard.modal-mask,
	.first-run-wizard.fade-enter-active .modal-container,
	.first-run-wizard.fade-leave-active .modal-container {
		transition: none !important;
	}

	.first-run-wizard.fade-enter-from .modal-container,
	.first-run-wizard.fade-leave-to .modal-container {
		transform: none !important;
		filter: none !important;
	}
}

@media only screen and (max-width: 512px) {
	.first-run-wizard {
		.modal-wrapper .modal-container {
			height: 100dvh;
			top: 0;
		}

		.modal-header {
			pointer-events: none;
		}
	}
}
</style>

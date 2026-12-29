<!--
  - SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
import { mdiClose } from '@mdi/js'
import { isRTL, translate as t } from '@nextcloud/l10n'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import NcButton from '@nextcloud/vue/components/NcButton'
import NcIconSvgWrapper from '@nextcloud/vue/components/NcIconSvgWrapper'

const emit = defineEmits<{
	close: []
}>()

interface Step {
	/** CSS selector of the element to highlight, steps without a visible element are removed */
	target: string
	title: string
	text: string
	/** The target is part of the app menu, so that needs to be open */
	inAppMenu?: boolean
	/** Used if the target is not visible, e.g. because the app menu did not open */
	fallback?: string
}

/** The app menu can only be opened by hovering, which is not possible on touch devices */
const canHover = window.matchMedia('(hover: hover)').matches

const steps = ref<Step[]>([
	{
		target: '.app-menu__trigger',
		title: t('firstrunwizard', 'All your apps'),
		text: t('firstrunwizard', 'Files, chat, calendar and more: everything opens from this menu.'),
	},
	{
		target: '.app-menu__grid a[href*="/apps/files"]',
		title: t('firstrunwizard', 'Your files'),
		text: t('firstrunwizard', 'Upload, share and edit your documents together with others.'),
		inAppMenu: true,
		fallback: '.app-menu__trigger',
	},
	{
		target: '.unified-search-menu',
		title: t('firstrunwizard', 'Find anything'),
		text: t('firstrunwizard', 'Search files, messages, contacts and events in one place.'),
	},
	{
		target: '#user-menu',
		title: t('firstrunwizard', 'This is you'),
		text: t('firstrunwizard', 'Change your profile, status and settings. Choose “About & What\'s new” here to see the introduction again.'),
	},
].filter((step) => !step.inAppMenu || canHover))

const PADDING = 6
const CARD_WIDTH = 320

const index = ref(-1)
const rect = ref<DOMRect>()
const card = useTemplateRef('card')
const step = computed(() => steps.value[index.value])
const isLast = computed(() => index.value === steps.value.length - 1)

const spotlightStyle = computed(() => {
	if (!rect.value) {
		return
	}
	// Keep the border visible for elements at the edge of the window
	const top = Math.max(rect.value.top - PADDING, 4)
	const left = Math.max(rect.value.left - PADDING, 4)
	const right = Math.min(rect.value.right + PADDING, window.innerWidth - 4)
	return {
		top: `${top}px`,
		left: `${left}px`,
		width: `${right - left}px`,
		height: `${rect.value.bottom + PADDING - top}px`,
	}
})

const cardStyle = computed(() => {
	if (!rect.value) {
		return
	}
	const width = Math.min(CARD_WIDTH, window.innerWidth - 32)
	const center = rect.value.left + rect.value.width / 2
	const left = Math.min(Math.max(center - width / 2, 16), window.innerWidth - width - 16)
	return {
		top: `${rect.value.bottom + PADDING + 16}px`,
		left: `${left}px`,
		width: `${width}px`,
		'--arrow': `${Math.min(Math.max(center - left, 24), width - 24)}px`,
	}
})

/**
 * Get the element of a step if it is visible
 *
 * @param step - The step to get the element for
 */
function findTarget(step: Step) {
	const element = document.querySelector(step.target)
	const box = element?.getBoundingClientRect()
	return box && box.width > 0 && box.height > 0 ? element! : undefined
}

/**
 * Wait until the element of a step is visible and does not move anymore
 *
 * @param step - The step to wait for
 */
async function waitForTarget(step: Step) {
	let last = ''
	for (let i = 0; i < 15; i++) {
		const box = findTarget(step)?.getBoundingClientRect()
		const position = box ? `${box.x},${box.y},${box.width}` : ''
		if (position && position === last) {
			return findTarget(step)
		}
		last = position
		await new Promise((resolve) => window.setTimeout(resolve, 80))
	}
	return step.fallback ? findTarget({ ...step, target: step.fallback }) : undefined
}

/**
 * Open or close the app menu.
 * This uses the hover behavior, because a click would move the focus into the menu.
 *
 * @param open - True to open the menu
 */
function toggleAppMenu(open: boolean) {
	document.querySelector('.app-menu__trigger')
		?.dispatchEvent(new MouseEvent(open ? 'mouseenter' : 'mouseleave'))
}

/**
 * Go to a step, or to the one after it if there is nothing to show.
 * The tour ends after the last step.
 *
 * @param next - Index of the step
 */
async function goTo(next: number) {
	if (next < 0) {
		return
	}
	const nextStep = steps.value[next]
	if (!nextStep) {
		emit('close')
		return
	}

	toggleAppMenu(nextStep.inAppMenu === true)
	const target = await waitForTarget(nextStep)
	if (!target) {
		// e.g. the app is not available for this user
		steps.value.splice(next, 1)
		await goTo(next)
		return
	}
	index.value = next
	rect.value = target.getBoundingClientRect()
	await nextTick()
	card.value?.focus({ preventScroll: true })
}

/**
 * Keep the spotlight on the element when the window changes
 */
function updatePosition() {
	const current = step.value
	const target = current && (findTarget(current) ?? (current.fallback && findTarget({ ...current, target: current.fallback })))
	rect.value = (target || undefined)?.getBoundingClientRect() ?? rect.value
}

/**
 * Keyboard navigation, also keeps the focus within the card
 *
 * @param event - The keyboard event
 */
function onKeydown(event: KeyboardEvent) {
	if (event.key === 'Escape') {
		emit('close')
	} else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
		const forward = (event.key === 'ArrowRight') !== isRTL()
		goTo(index.value + (forward ? 1 : -1))
	} else if (event.key === 'Tab') {
		const buttons = [...card.value!.querySelectorAll('button')]
		const position = buttons.indexOf(document.activeElement as HTMLButtonElement)
		const offset = event.shiftKey ? -1 : 1
		buttons.at((position === -1 && event.shiftKey ? 0 : position) + offset - (position + offset >= buttons.length ? buttons.length : 0))?.focus()
	} else {
		return
	}
	event.preventDefault()
	event.stopPropagation()
}

onMounted(() => {
	window.addEventListener('resize', updatePosition)
	document.addEventListener('keydown', onKeydown, { capture: true })
	goTo(0)
})

onBeforeUnmount(() => {
	window.removeEventListener('resize', updatePosition)
	document.removeEventListener('keydown', onKeydown, { capture: true })
	toggleAppMenu(false)
})
</script>

<template>
	<Teleport to="body">
		<div v-if="step && rect" :class="$style.tour" @click.self="$emit('close')">
			<div :class="$style.spotlight" :style="spotlightStyle" />
			<div
				ref="card"
				role="dialog"
				aria-modal="true"
				aria-labelledby="firstrunwizard-tour-title"
				aria-describedby="firstrunwizard-tour-text"
				tabindex="-1"
				:class="$style.card"
				:style="cardStyle">
				<NcButton
					:class="$style.close"
					variant="tertiary"
					:aria-label="t('firstrunwizard', 'End tour')"
					@click="$emit('close')">
					<template #icon>
						<NcIconSvgWrapper :path="mdiClose" />
					</template>
				</NcButton>
				<div :key="index" :class="$style.content">
					<h2 id="firstrunwizard-tour-title" :class="$style.title">
						{{ step.title }}
					</h2>
					<p id="firstrunwizard-tour-text">
						{{ step.text }}
					</p>
				</div>
				<div :class="$style.footer">
					<span :class="$style.progress">{{ t('firstrunwizard', '{current} of {total}', { current: index + 1, total: steps.length }) }}</span>
					<NcButton v-if="index > 0" variant="tertiary" @click="goTo(index - 1)">
						{{ t('firstrunwizard', 'Back') }}
					</NcButton>
					<NcButton variant="primary" @click="goTo(index + 1)">
						{{ isLast ? t('firstrunwizard', 'Done') : t('firstrunwizard', 'Next') }}
					</NcButton>
				</div>
			</div>
		</div>
	</Teleport>
</template>

<style module>
.tour {
	position: fixed;
	inset: 0;
	/* Above the popover of the app menu */
	z-index: 100010;
	overflow: hidden;
	animation: appear .3s ease;
}

.spotlight {
	position: absolute;
	border-radius: var(--border-radius-large);
	/* The huge shadow dims everything but the highlighted element */
	box-shadow: 0 0 0 3px #fff, 0 0 0 200vmax rgba(0, 0, 0, .5);
	pointer-events: none;
	transition: all .5s cubic-bezier(0.22, 1, 0.36, 1);
}

.spotlight::after {
	content: '';
	position: absolute;
	inset: -3px;
	border: 3px solid #fff;
	border-radius: inherit;
	animation: pulse 1.6s ease-out 3;
	opacity: 0;
}

.card {
	position: absolute;
	box-sizing: border-box;
	padding: calc(4 * var(--default-grid-baseline));
	color: var(--color-main-text);
	background-color: var(--color-main-background);
	border-radius: var(--border-radius-container-large, 16px);
	box-shadow: 0 12px 40px rgba(0, 0, 0, .35);
	transition: top .5s cubic-bezier(0.22, 1, 0.36, 1), left .5s cubic-bezier(0.22, 1, 0.36, 1);
	outline: none;
}

.card::before {
	content: '';
	position: absolute;
	top: -7px;
	inset-inline-start: calc(var(--arrow) - 8px);
	width: 16px;
	height: 16px;
	background-color: inherit;
	border-radius: 3px;
	transform: rotate(45deg);
	transition: left .5s cubic-bezier(0.22, 1, 0.36, 1);
}

.close {
	position: absolute !important;
	inset-block-start: calc(2 * var(--default-grid-baseline));
	inset-inline-end: calc(2 * var(--default-grid-baseline));
}

.content {
	animation: content .4s ease;
}

.title {
	margin-block: 0 var(--default-grid-baseline);
	padding-inline-end: var(--default-clickable-area);
	font-size: 18px;
}

.footer {
	display: flex;
	align-items: center;
	gap: calc(2 * var(--default-grid-baseline));
	margin-block-start: calc(4 * var(--default-grid-baseline));
}

.progress {
	flex: 1;
	color: var(--color-text-maxcontrast);
}

@keyframes appear {
	from { opacity: 0; }
}

@keyframes content {
	from { opacity: 0; transform: translateY(8px); }
}

@keyframes pulse {
	from { opacity: .9; transform: scale(1); }
	to { opacity: 0; transform: scale(1.25, 1.35); }
}

@media (prefers-reduced-motion: reduce) {
	.tour,
	.spotlight,
	.spotlight::after,
	.card,
	.card::before,
	.content {
		animation: none;
		transition: none;
	}
}
</style>

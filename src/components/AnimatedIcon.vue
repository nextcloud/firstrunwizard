<!--
  - SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
defineProps<{
	name: 'privacy' | 'productivity' | 'interoperability' | 'community'
}>()
</script>

<template>
	<svg
		:class="$style.icon"
		viewBox="0 0 48 48"
		width="44"
		height="44"
		aria-hidden="true">
		<!-- A lock that clicks shut -->
		<g v-if="name === 'privacy'" :class="$style.lock">
			<path :class="[$style.line, $style.shackle]" d="M16 22v-6a8 8 0 0 1 16 0v6" />
			<rect
				:class="$style.solid"
				x="10"
				y="21"
				width="28"
				height="20"
				rx="4" />
			<circle
				:class="$style.hole"
				cx="24"
				cy="30"
				r="3" />
		</g>

		<!-- A briefcase that gets its check mark -->
		<g v-else-if="name === 'productivity'">
			<path :class="$style.line" d="M18 14v-3a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3" />
			<rect
				:class="$style.solid"
				x="6"
				y="14"
				width="36"
				height="26"
				rx="4" />
			<path :class="$style.check" pathLength="1" d="M16 27l6 6 11-12" />
		</g>

		<!-- Two arrows that swap their places -->
		<g v-else-if="name === 'interoperability'">
			<path :class="[$style.line, $style.arrowTop]" d="M8 17h30M30 9l8 8-8 8" />
			<path :class="[$style.line, $style.arrowBottom]" d="M40 32H10M18 24l-8 8 8 8" />
		</g>

		<!-- Three people that say hello one after the other -->
		<g v-else>
			<g
				v-for="(x, index) in [10, 38, 24]"
				:key="x"
				:class="[$style.person, { [$style.front!]: x === 24 }]"
				:style="{ '--delay': `${[0.15, 0.45, 0.3][index]}s` }">
				<circle :cx="x" :cy="x === 24 ? 17 : 19" :r="x === 24 ? 7 : 5" />
				<path :d="x === 24 ? 'M10 41c0-9 6-13 14-13s14 4 14 13z' : `M${x - 9} 38c0-7 4-10 9-10s9 3 9 10z`" />
			</g>
		</g>
	</svg>
</template>

<style module>
.icon {
	display: block;
	overflow: visible;
	color: var(--color-primary-element);
}

.icon * {
	transform-box: fill-box;
	transform-origin: center;
}

.line {
	fill: none;
	stroke: currentColor;
	stroke-width: 4;
	stroke-linecap: round;
	stroke-linejoin: round;
}

.solid {
	fill: currentColor;
}

.hole {
	fill: var(--color-main-background);
}

.check {
	fill: none;
	stroke: var(--color-main-background);
	stroke-width: 4;
	stroke-linecap: round;
	stroke-linejoin: round;
	stroke-dasharray: 1;
	animation: draw .5s .5s ease-out backwards;
}

.shackle {
	animation: shut .6s .4s cubic-bezier(0.5, 0, 0.3, 1.6) backwards;
}

.lock {
	animation: click .35s .85s ease-out;
}

.arrowTop {
	animation: from-start .7s .3s cubic-bezier(0.34, 1.56, 0.64, 1) backwards;
}

.arrowBottom {
	animation: from-end .7s .45s cubic-bezier(0.34, 1.56, 0.64, 1) backwards;
}

.person {
	fill: currentColor;
	opacity: .55;
	animation: hop .5s var(--delay) ease-in-out 2;
}

.front {
	opacity: 1;
	stroke: var(--color-main-background);
	stroke-width: 2;
}

@keyframes shut {
	from { transform: translateY(-8px); }
}

@keyframes click {
	30% { transform: translateY(2px) scale(1.06, .94); }
	60% { transform: translateY(-1px) scale(.98, 1.03); }
}

@keyframes draw {
	from { stroke-dashoffset: 1; }
	to { stroke-dashoffset: 0; }
}

@keyframes from-start {
	from { opacity: 0; transform: translateX(-18px); }
}

@keyframes from-end {
	from { opacity: 0; transform: translateX(18px); }
}

@keyframes hop {
	50% { transform: translateY(-5px); }
}

@media (prefers-reduced-motion: reduce) {
	.icon * {
		animation: none !important;
	}
}
</style>

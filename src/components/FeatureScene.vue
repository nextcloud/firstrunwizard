<!--
  - SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->

<script setup lang="ts">
export type SceneName = 'design' | 'teams' | 'talk' | 'text' | 'assistant' | 'photos' | 'office' | 'ecosystem' | 'more'

defineProps<{
	name: SceneName
	/** Stop the animation on its current frame */
	paused?: boolean
}>()
</script>

<template>
	<!-- Small looping illustrations, purely decorative as the card has a text -->
	<svg
		:class="[$style.scene, { [$style.paused!]: paused }]"
		viewBox="0 0 160 84"
		aria-hidden="true">
		<!-- A window whose content slides into place -->
		<g v-if="name === 'design'">
			<rect
				:class="$style.paper"
				x="34"
				y="12"
				width="92"
				height="60"
				rx="7" />
			<path :class="$style.strong" d="M41 12h78a7 7 0 0 1 7 7v5H34v-5a7 7 0 0 1 7-7z" />
			<rect
				:class="[$style.soft, $style.slide]"
				x="41"
				y="31"
				width="20"
				height="34"
				rx="3" />
			<rect
				:class="[$style.mid, $style.slide]"
				style="--delay: .15s"
				x="67"
				y="31"
				width="52"
				height="14"
				rx="3" />
			<rect
				:class="[$style.soft, $style.slide]"
				style="--delay: .3s"
				x="67"
				y="51"
				width="23"
				height="14"
				rx="3" />
			<rect
				:class="[$style.soft, $style.slide]"
				style="--delay: .45s"
				x="96"
				y="51"
				width="23"
				height="14"
				rx="3" />
		</g>

		<!-- People gathering around their team -->
		<g v-else-if="name === 'teams'">
			<circle
				:class="$style.ring"
				cx="80"
				cy="42"
				r="26" />
			<circle
				:class="[$style.strong, $style.beat]"
				cx="80"
				cy="42"
				r="11" />
			<g :class="$style.orbit">
				<circle
					:class="$style.mid"
					cx="80"
					cy="16"
					r="7" />
				<circle
					:class="$style.accent"
					cx="102.500"
					cy="55"
					r="7" />
				<circle
					:class="$style.strong"
					cx="57.500"
					cy="55"
					r="7" />
			</g>
		</g>

		<!-- A chat, the last message is classified -->
		<g v-else-if="name === 'talk'">
			<rect
				:class="[$style.paper, $style.pop]"
				x="28"
				y="12"
				width="62"
				height="17"
				rx="8.500" />
			<rect
				:class="[$style.mid, $style.pop]"
				style="--delay: .6s"
				x="78"
				y="34"
				width="54"
				height="17"
				rx="8.500" />
			<g :class="$style.pop" style="--delay: 1.2s">
				<rect
					:class="$style.strong"
					x="28"
					y="56"
					width="74"
					height="17"
					rx="8.500" />
				<path :class="$style.inkLine" d="M38 63.500v-2a3 3 0 0 1 6 0v2" />
				<rect
					:class="$style.ink"
					x="36.500"
					y="63"
					width="9"
					height="6"
					rx="1.500" />
				<path :class="$style.inkLine" d="M52 64.500h38" stroke-dasharray="3 4" />
			</g>
		</g>

		<!-- A sentence gets marked and commented -->
		<g v-else-if="name === 'text'">
			<rect
				:class="$style.paper"
				x="28"
				y="10"
				width="70"
				height="64"
				rx="6" />
			<path :class="$style.textLine" d="M37 23h50M37 33h44M37 54h50M37 64h30" />
			<rect
				:class="[$style.accent, $style.mark]"
				x="35"
				y="38.500"
				width="52"
				height="9"
				rx="2" />
			<path :class="$style.textLine" d="M37 43h48" />
			<g :class="$style.pop" style="--delay: .9s">
				<path :class="$style.strong" d="M107 30h26a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5h-20l-9 6V35a5 5 0 0 1 3-5z" />
				<path :class="$style.inkLine" d="M112 39h18M112 46h11" />
			</g>
		</g>

		<!-- The assistant reads a document -->
		<g v-else-if="name === 'assistant'">
			<rect
				:class="$style.paper"
				x="46"
				y="10"
				width="54"
				height="64"
				rx="6" />
			<path :class="$style.textLine" d="M55 24h36M55 34h28M55 44h36M55 54h32M55 64h20" />
			<rect
				:class="[$style.mid, $style.scan]"
				x="40"
				y="13"
				width="66"
				height="5"
				rx="2.500" />
			<path :class="[$style.strong, $style.twinkle]" d="M118 16q2 12 14 14q-12 2-14 14q-2-12-14-14q12-2 14-14z" />
			<path :class="[$style.accent, $style.twinkle]" style="--delay: .7s" d="M130 46q1 7 8 8q-7 1-8 8q-1-7-8-8q7-1 8-8z" />
		</g>

		<!-- A stack of photos being fanned out -->
		<g v-else-if="name === 'photos'">
			<g
				v-for="turn in [-14, 14, 0]"
				:key="turn"
				:class="$style.fan"
				:style="{ '--turn': `${turn}deg`, '--shift': `${turn * 1.9}px` }">
				<rect
					:class="$style.paper"
					x="53"
					y="14"
					width="54"
					height="54"
					rx="4" />
				<rect
					:class="turn === 0 ? $style.mid : $style.soft"
					x="58"
					y="19"
					width="44"
					height="36"
					rx="2" />
				<template v-if="turn === 0">
					<circle
						:class="[$style.accent, $style.rise]"
						cx="91"
						cy="30"
						r="5" />
					<path :class="$style.strong" d="M58 53l13-17 10 12 6-7 15 12v0a2 2 0 0 1-2 2H60a2 2 0 0 1-2-2z" />
				</template>
			</g>
		</g>

		<!-- A desktop computer with a growing chart -->
		<g v-else-if="name === 'office'">
			<path :class="$style.strong" d="M72 62h16l3 11H69z" />
			<rect
				:class="$style.strong"
				x="36"
				y="8"
				width="88"
				height="56"
				rx="6" />
			<rect
				:class="$style.paper"
				x="41"
				y="13"
				width="78"
				height="46"
				rx="3" />
			<rect
				v-for="(height, index) in [14, 24, 19, 33]"
				:key="height"
				:class="[index === 3 ? $style.accent : $style.mid, $style.grow]"
				:style="{ '--delay': `${index * 0.15}s` }"
				:x="51 + index * 16"
				:y="55 - height"
				width="10"
				:height
				rx="2" />
		</g>

		<!-- A growing tree -->
		<g v-else-if="name === 'ecosystem'">
			<path :class="$style.trunk" d="M80 74V38M80 58l-16-12M80 52l16-12" />
			<circle
				v-for="([cx, cy, r], index) in [[80, 28, 15], [61, 41, 11], [99, 36, 12], [70, 21, 8], [92, 19, 8]]"
				:key="cx"
				:class="[index === 0 ? $style.strong : index > 2 ? $style.accent : $style.mid, $style.pop]"
				:style="{ '--delay': `${0.2 + index * 0.2}s` }"
				:cx
				:cy
				:r />
			<path :class="$style.textLine" d="M52 75h56" />
		</g>

		<!-- A rocket taking all the apps with it -->
		<g v-else>
			<circle
				v-for="([cx, cy, r], index) in [[36, 24, 2], [54, 58, 2.500], [118, 20, 2.500], [128, 56, 2], [104, 68, 2]]"
				:key="cx"
				:class="[$style.accent, $style.twinkle]"
				:style="{ '--delay': `${index * 0.35}s` }"
				:cx
				:cy
				:r />
			<g :class="$style.fly">
				<path :class="[$style.accent, $style.flame]" d="M74 58h12l-6 17z" />
				<path :class="$style.mid" d="M68 42l-9 12v8l12-6zM92 42l9 12v8l-12-6z" />
				<path :class="$style.strong" d="M80 9c10 9 14 21 14 32 0 7-2 12-5 17H71c-3-5-5-10-5-17 0-11 4-23 14-32z" />
				<circle
					:class="$style.ink"
					cx="80"
					cy="33"
					r="6" />
			</g>
		</g>
	</svg>
</template>

<style module>
.scene {
	display: block;
	width: 100%;
	background-color: var(--color-primary-element-light);
	border-radius: var(--border-radius-large);
}

.scene * {
	transform-box: fill-box;
	transform-origin: center;
}

.paused * {
	animation-play-state: paused !important;
}

.strong { fill: var(--color-primary-element); }

.mid { fill: color-mix(in srgb, var(--color-primary-element) 55%, var(--color-main-background)); }

.soft { fill: color-mix(in srgb, var(--color-primary-element) 22%, var(--color-main-background)); }

.paper { fill: var(--color-main-background); }

.accent { fill: #f5a623; }

.ink { fill: var(--color-primary-element-text); }

.ring {
	fill: none;
	stroke: color-mix(in srgb, var(--color-primary-element) 35%, transparent);
	stroke-width: 2;
	stroke-dasharray: 4 5;
}

.textLine,
.inkLine,
.trunk {
	fill: none;
	stroke: var(--color-border-dark);
	stroke-width: 3;
	stroke-linecap: round;
}

.inkLine {
	stroke: var(--color-primary-element-text);
	stroke-width: 2;
}

.trunk {
	stroke: color-mix(in srgb, var(--color-primary-element) 70%, #5b3a1e);
	stroke-width: 4;
}

.slide { animation: slide 4s var(--delay, 0s) cubic-bezier(0.22, 1, 0.36, 1) infinite backwards; }

.beat { animation: beat 2s ease-in-out infinite; }

.orbit {
	/* The view box as reference keeps the circles centered on the team */
	transform-box: view-box !important;
	transform-origin: 80px 42px !important;
	animation: orbit 9s linear infinite;
}

.pop { animation: pop 4s var(--delay, 0s) cubic-bezier(0.22, 1, 0.36, 1) infinite backwards; }

.mark {
	transform-origin: left center !important;
	opacity: .55;
	animation: mark 4s ease-in-out infinite;
}

.scan { opacity: .75; animation: scan 3s ease-in-out infinite; }

.twinkle { animation: twinkle 2.2s var(--delay, 0s) ease-in-out infinite; }

.fan { animation: fan 4s cubic-bezier(0.34, 1.3, 0.64, 1) infinite; }

.rise { animation: rise 4s ease-out infinite; }

.grow {
	transform-origin: center bottom !important;
	animation: grow 4s var(--delay, 0s) cubic-bezier(0.22, 1, 0.36, 1) infinite backwards;
}

.fly { animation: fly 2.4s ease-in-out infinite; }

.flame {
	transform-origin: center top !important;
	animation: flame .3s ease-in-out infinite alternate;
}

@keyframes slide {
	0% { opacity: 0; transform: translateY(14px); }
	18%, 88% { opacity: 1; transform: none; }
	100% { opacity: 0; transform: none; }
}

@keyframes beat {
	50% { transform: scale(1.14); }
}

@keyframes orbit {
	to { transform: rotate(360deg); }
}

@keyframes pop {
	0% { opacity: 0; transform: scale(.4); }
	12% { opacity: 1; transform: scale(1.06); }
	18%, 88% { opacity: 1; transform: none; }
	100% { opacity: 0; transform: none; }
}

@keyframes mark {
	0%, 8% { transform: scaleX(0); }
	30%, 90% { transform: scaleX(1); opacity: .55; }
	100% { transform: scaleX(1); opacity: 0; }
}

@keyframes scan {
	50% { transform: translateY(53px); }
}

@keyframes twinkle {
	0%, 100% { transform: scale(.65); opacity: .5; }
	50% { transform: scale(1.1); opacity: 1; }
}

@keyframes fan {
	0%, 100% { transform: none; }
	25%, 78% { transform: translateX(var(--shift)) rotate(var(--turn)); }
}

@keyframes rise {
	0% { transform: translateY(16px); }
	35%, 100% { transform: none; }
}

@keyframes grow {
	0% { transform: scaleY(0); }
	20%, 88% { transform: none; }
	100% { transform: scaleY(0); }
}

@keyframes fly {
	50% { transform: translateY(-5px); }
}

@keyframes flame {
	from { transform: scaleY(.7); }
	to { transform: scaleY(1.05); }
}

@media (prefers-reduced-motion: reduce) {
	.scene * {
		animation: none !important;
	}

	/* Show the final state of the scene */
	.fan { transform: translateX(var(--shift)) rotate(var(--turn)); }
}
</style>

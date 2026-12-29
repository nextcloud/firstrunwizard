/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

/**
 * The dashboard is hidden while the wizard or the tour are shown, see the styles in App.vue.
 * Without this single widgets would be visible next to the wizard.
 *
 * This must not have any dependencies, as it is loaded before everything else on the page.
 */
const HIDDEN_CLASS = 'first-run-wizard-active'
const REVEAL_CLASS = 'first-run-wizard-finished'

/** Duration until the last widget is visible */
const REVEAL_DURATION = 1800

let timer: number | undefined

/**
 * Hide the dashboard behind the wizard
 */
export function hideContent() {
	window.clearTimeout(timer)
	document.body.classList.remove(REVEAL_CLASS)
	document.body.classList.add(HIDDEN_CLASS)
}

/**
 * Let the dashboard appear once the introduction is done
 */
export function revealContent() {
	if (!document.body.classList.contains(HIDDEN_CLASS)) {
		return
	}
	document.body.classList.replace(HIDDEN_CLASS, REVEAL_CLASS)
	timer = window.setTimeout(() => document.body.classList.remove(REVEAL_CLASS), REVEAL_DURATION)
}

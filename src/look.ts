/**
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import axios from '@nextcloud/axios'
import { loadState } from '@nextcloud/initial-state'
import { generateFilePath, generateOcsUrl, generateUrl } from '@nextcloud/router'

export type Mode = 'default' | 'light' | 'dark'

/** All themes that exclude each other, see the theming app */
const MAIN_THEMES = ['default', 'light', 'dark', 'light-highcontrast', 'dark-highcontrast']

export const look = loadState('firstrunwizard', 'look', {
	enabled: false,
	canChangeMode: false,
	background: 'default',
})

/**
 * URL of a background image shipped with the theming app
 *
 * @param name - File name of the background
 * @param preview - True to get the small preview
 */
export function backgroundUrl(name: string, preview = false) {
	return generateFilePath('theming', '', 'img/background/') + (preview ? 'preview/' : '') + name
}

/**
 * Get the currently used mode, undefined if it is none that can be selected here (e.g. high contrast)
 */
export function getCurrentMode(): Mode | undefined {
	const themes = (document.body.dataset.themes ?? '').split(',')
	const current = MAIN_THEMES.find((id) => themes.includes(id)) ?? 'default'
	return ['default', 'light', 'dark'].includes(current) ? current as Mode : undefined
}

/**
 * Reload the theming styles, so that a new background is visible without reloading the page
 */
async function refreshStyles() {
	const themes = [...document.head.querySelectorAll<HTMLLinkElement>('link.theme')]
	await Promise.allSettled(themes.map((theme) => new Promise<void>((resolve, reject) => {
		const url = new URL(theme.href)
		url.searchParams.set('v', Date.now().toString())
		const newTheme = theme.cloneNode() as HTMLLinkElement
		newTheme.href = url.toString()
		newTheme.onerror = reject
		newTheme.onload = () => {
			theme.remove()
			resolve()
		}
		document.head.append(newTheme)
	})))
}

/**
 * Cross-fade the page while applying a change, if supported and wanted
 *
 * @param change - The change to apply
 */
async function crossFade(change: () => void | Promise<void>) {
	if (!('startViewTransition' in document) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
		await change()
		return
	}
	await document.startViewTransition(change).updateCallbackDone
}

/**
 * Load an image into the browser cache, never fails
 *
 * @param url - The image to load
 */
function preload(url: string) {
	return new Promise<void>((resolve) => {
		const image = new Image()
		image.onload = image.onerror = () => resolve()
		image.src = url
	})
}

/**
 * Save and show a new background
 *
 * @param name - File name of a shipped background or 'default'
 */
export async function setBackground(name: string) {
	if (name === 'default') {
		await axios.post(generateUrl('/apps/theming/background/default'))
	} else {
		await Promise.all([
			axios.post(generateUrl('/apps/theming/background/shipped'), { value: name }),
			preload(backgroundUrl(name)),
		])
	}
	look.background = name
	await crossFade(refreshStyles)
}

/**
 * Save and show a new mode
 *
 * @param mode - The mode to use
 */
export async function setMode(mode: Mode) {
	await axios.put(generateOcsUrl('apps/theming/api/v1/theme/{mode}/enable', { mode }))
	await crossFade(() => {
		const others = (document.body.dataset.themes ?? '').split(',').filter((id) => id && !MAIN_THEMES.includes(id))
		for (const id of MAIN_THEMES) {
			document.body.toggleAttribute(`data-theme-${id}`, id === mode)
		}
		document.body.dataset.themes = [mode, ...others].join(',')
	})
}

/**
 * SPDX-FileCopyrightText: 2024 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { hideContent, revealContent } from './page-content.ts'

import 'vite/modulepreload-polyfill'

// Right away and not when the wizard is loaded, otherwise the widgets would flash up
hideContent()

/**
 * Handling opening the first-run-wizard the first time
 *
 * Dynamically load the first-run-wizard and open it when loaded
 */
document.addEventListener('DOMContentLoaded', async function() {
	try {
		const wizard = await import('./main.ts')
		wizard.open()
	} catch (error) {
		// Never leave the user with an empty page
		revealContent()
		throw error
	}
})

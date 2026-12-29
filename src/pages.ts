/**
 * SPDX-FileCopyrightText: 2024 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import type { Component } from 'vue'

import { translate as t } from '@nextcloud/l10n'
import AboutNextcloudPage from './components/pages/AboutNextcloud.vue'
import GetStartedPage from './components/pages/GetStarted.vue'
import KeyNotesPage from './components/pages/KeyNotes.vue'
import MakeItYoursPage from './components/pages/MakeItYours.vue'
import SharePage from './components/pages/SharePage.vue'
import WhatsNewPage from './components/pages/WhatsNew.vue'
import HubRelease from './hub-release.ts'
import { look } from './look.ts'

interface IPageButton {
	/** ID of the page to open, or the special actions 'close' and 'tour' */
	to: string
	label: string
}

export interface IPage {
	id: string
	/** Name of the page for the page indicator */
	name: string
	component: Component
	buttons: IPageButton[]
	/** Buttons to use instead when the full wizard is shown */
	fullButtons?: IPageButton[]
	/** Only for the full wizard, users that have seen it before do not get this page after an update */
	fullOnly?: boolean
}

const setupButton = { to: 'devices', label: t('firstrunwizard', 'Let\'s get set up') }

const pages: IPage[] = [
	{
		id: 'key-aspects',
		name: t('firstrunwizard', 'Welcome'),
		component: KeyNotesPage,
		fullOnly: true,
		buttons: [
			{
				to: 'whats-new',
				label: t('firstrunwizard', 'What\'s new?'),
			},
			look.enabled
				? { to: 'look', label: t('firstrunwizard', 'Make it yours') }
				: setupButton,
		],
	},

	{
		id: 'look',
		name: t('firstrunwizard', 'Make it yours'),
		component: MakeItYoursPage,
		fullOnly: true,
		buttons: [setupButton],
	},

	{
		id: 'devices',
		name: t('firstrunwizard', 'Get set up'),
		component: GetStartedPage,
		fullOnly: true,
		buttons: [
			{
				to: 'about',
				label: t('firstrunwizard', 'More about Nextcloud'),
			},
		],
	},

	{
		id: 'about',
		name: t('firstrunwizard', 'More about Nextcloud'),
		component: AboutNextcloudPage,
		fullOnly: true,
		buttons: [
			{
				to: 'whats-new',
				label: t('firstrunwizard', 'Nextcloud Hub {version}', { version: HubRelease.version }),
			},
		],
	},

	{
		id: 'whats-new',
		name: t('firstrunwizard', 'What\'s new?'),
		component: WhatsNewPage,
		buttons: [
			{
				to: 'share',
				label: t('firstrunwizard', 'Share on social media'),
			},
		],
	},

	{
		id: 'share',
		name: t('firstrunwizard', 'Share on social media'),
		component: SharePage,
		buttons: [
			{
				to: 'tour',
				label: t('firstrunwizard', 'Show me around'),
			},
			{
				to: 'close',
				label: t('firstrunwizard', 'Get started!'),
			},
		],
		// New users always get the tour at the end
		fullButtons: [
			{
				to: 'tour',
				label: t('firstrunwizard', 'Get started!'),
			},
		],
	},
]

export default pages.filter(({ id }) => id !== 'look' || look.enabled)

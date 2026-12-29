/**
 * SPDX-FileCopyrightText: 2024 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import type { SceneName } from './components/FeatureScene.vue'

import { t } from '@nextcloud/l10n'

interface ReleaseNote {
	scene: SceneName
	text: string
}

/* How to do a new release?
 * 1. Update the `version` to the current HUB release
 * 2. Update the `link` for further information
 * 3. Add release notes, each entry is a new card. Pick a matching scene or add one to `FeatureScene.vue`.
 * 4. Update the alt text for the animation if needed.
 */
export default {
	/** The HUB release version */
	version: '26 Summer',

	/** Link to further information (e.g. blog post) */
	link: 'https://nextcloud.com/blog/nextcloud-hub26-summer/',

	/** Introduction shown above the release notes */
	intro: t('firstrunwizard', 'Experience the brand new Nextcloud Hub!'),

	/** Release notes, each one is shown as a card with the animated scene */
	releaseNotes: [
		{ scene: 'design', text: t('firstrunwizard', 'Refined design, optimized performance') },
		{ scene: 'teams', text: t('firstrunwizard', 'Your team’s own space with Nextcloud Teams app') },
		{ scene: 'talk', text: t('firstrunwizard', 'Classified conversations, channels and announcements') },
		{ scene: 'text', text: t('firstrunwizard', 'Comments & footnotes in Nextcloud Text') },
		{ scene: 'assistant', text: t('firstrunwizard', 'Nextcloud Assistant: skills, OCR, split-second performance') },
		{ scene: 'photos', text: t('firstrunwizard', 'Photos, reimagined') },
		{ scene: 'office', text: t('firstrunwizard', 'Nextcloud Office for desktop') },
		{ scene: 'ecosystem', text: t('firstrunwizard', 'A new phase for the ecosystem and ISVs') },
		{ scene: 'more', text: t('firstrunwizard', '… and many more improvements in all apps!') },
	] as ReleaseNote[],

	/** Alternative text for the release animation */
	videoAltText: t('firstrunwizard', 'Get to know the new features of Hub {version}', { version: '26 Summer' }),

	/** Subject that is used when sharing the post */
	shareSubject: t('firstrunwizard', 'Time to own your collaboration: Meet Nextcloud Hub 26 Summer! 🚀'),
}

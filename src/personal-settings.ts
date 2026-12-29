/**
 * SPDX-FileCopyrightText: 2024 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { createApp } from 'vue'
import PersonalSettings from './views/PersonalSettings.vue'
import PersonalSettingsApps from './views/PersonalSettingsApps.vue'

createApp(PersonalSettings).mount('#firstrunwizard-settings')
createApp(PersonalSettingsApps).mount('#firstrunwizard-settings-apps')

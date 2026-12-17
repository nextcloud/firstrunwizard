<?php

/**
 * SPDX-FileCopyrightText: 2024 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\FirstRunWizard;

final class Constants {
	/**
	 * Version for which the latest changelog entries are available
	 * This is used to decide if we show the wizard for users on an update
	 */
	public const string CHANGELOG_VERSION = '35.0.0';
}

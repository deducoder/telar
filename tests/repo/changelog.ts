import { readChangelog } from './api';

/** What fails when the version of the package has no section in the changelog: a release that would not say what it changes. */
export const missingVersion = (changelog: string, version: string): string | undefined =>
	readChangelog(changelog).some((one) => one.version === version) ? undefined : `package.json is at v${version} and CHANGELOG.md has no \`## v${version}\` section`;

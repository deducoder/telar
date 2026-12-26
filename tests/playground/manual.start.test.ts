import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parseChangelog } from './manual/changelog';
import { dates, releases } from './manual/releases';

const { versions } = parseChangelog(readFileSync(fileURLToPath(new URL('../../CHANGELOG.md', import.meta.url)), 'utf8'));
/** The versions of the changelog that bring something new (`v0.14.0`), from the newest, and not the ones that only fix (`v0.12.2`). */
const released = versions.map((one) => one.title).filter((title) => /^v\d+\.\d+\.0$/.test(title));

describe('what is new, in the Start page', () => {
	it('tells the last five versions of the changelog, from the newest, and the one in development while it has a section', () => {
		const ahead = releases.filter((one) => !dates[`v${one.version}`]);
		expect(ahead.length).toBe(versions[0].title === 'Unreleased' ? 1 : 0);
		expect(releases.slice(0, ahead.length)).toEqual(ahead);
		expect(releases.slice(ahead.length).map((one) => `v${one.version}`)).toEqual(released.slice(0, 5 - ahead.length));
	});

	it('has the day of every version of the changelog that is released, as year, month and day', () => {
		expect(Object.keys(dates)).toEqual(versions.map((one) => one.title).filter((title) => title !== 'Unreleased'));
		for (const [version, date] of Object.entries(dates)) expect(new Date(date).toISOString().slice(0, 10), version).toBe(date);
	});

	it('says of each one its title and its summary in a sentence or two', () => {
		for (const { version, title, summary } of releases) {
			expect(title, version).toMatch(/^[^.]{10,50}$/);
			expect(summary, version).toMatch(/^.{20,160}\.$/);
		}
	});
});

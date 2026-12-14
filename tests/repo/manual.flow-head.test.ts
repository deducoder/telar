import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');
// Looking up FlowScreen in the manual opens Screen flows: the board of its gallery is 15b Screen flows
const page = read('./playground/manual/pages/foundations/screen-flows.svelte');
const screens = read('./browser/fixtures/ManualScreen.svelte');
/** The markup ManualScreen draws for one screen: from its branch to the next one. */
const screen = (name: string) => screens.split(`screen === '${name}'}`)[1]?.split('{:else')[0] ?? '';

describe('the Screen flows page of the manual shows the head of a flow screen', () => {
	it('has a section with a screen with title and subtitle, one with the title only and one with title and notice', () => {
		const section = page.split('<section data-section="head">')[1]?.split('</section>')[0] ?? '';
		expect(section).toMatch(/<h2>Title and subtitle<\/h2>/);
		expect([...section.matchAll(/screen="([^"]+)"/g)].map((one) => one[1])).toEqual(['flow-head', 'flow-title', 'flow-notice']);
		const ids = [...page.matchAll(/<section data-section="([^"]+)">/g)].map((one) => one[1]);
		expect(ids.indexOf('head')).toBe(ids.indexOf('zones') + 1);
	});

	it('draws both screens with the title and the subtitle given to FlowScreen, not written by hand', () => {
		expect(screen('flow-head')).toMatch(/<FlowScreen [^>]*title="[^"]+" subtitle="[^"]+"/);
		expect(screen('flow-title')).toMatch(/<FlowScreen [^>]*title="[^"]+"/);
		expect(screen('flow-title')).not.toMatch(/subtitle=|t-flow-head/);
		expect(screen('flow-head')).not.toContain('t-flow-head');
	});

	it('draws the screen with title and notice with the notice given to FlowScreen, not written by hand', () => {
		expect(screen('flow-notice')).toMatch(/<FlowScreen [^>]*title="[^"]+"/);
		expect(screen('flow-notice')).not.toMatch(/subtitle=/);
		expect(screen('flow-notice')).toMatch(/\{#snippet notice\(\)\}\s*<div class="t-notice t-notice--[a-z]+"/);
		expect(screen('flow-notice')).not.toMatch(/t-flow-head|t-flow-notice/);
	});

	it('says where the notice goes and how to write it with the classes', () => {
		const section = page.split('<section data-section="head">')[1]?.split('</section>')[0] ?? '';
		expect(section).toContain('<code>notice</code>');
		expect(section).toContain('<code>t-flow-notice</code>');
		expect(section).toMatch(/<h3>With notice<\/h3>/);
	});

	it('says that the text is the product\'s and Telar only gives its place and its letter', () => {
		const section = page.split('<section data-section="head">')[1]?.split('</section>')[0] ?? '';
		expect(section).toContain('El texto lo pone cada producto; Telar solo da su lugar y su letra.');
		expect(section).toContain('<code>t-flow-head</code>');
	});
});

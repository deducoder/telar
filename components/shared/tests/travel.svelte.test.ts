// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount, type Component } from 'svelte';
import LinkSelector from '../../LinkSelector/LinkSelector.svelte';
import OptionGroup from '../../OptionGroup/OptionGroup.svelte';
import TabBar from '../../TabBar/TabBar.svelte';

let cmp: ReturnType<typeof mount> | undefined;
afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
});

const names = ['a', 'b', 'c', 'd'];

/** Takes the control through each place, in order, and gives the `data-dir` it has at each. */
function through<Place>(control: unknown, prop: string, props: Record<string, unknown>, places: Place[]) {
	window.matchMedia ??= ((media: string) => ({ matches: false, media, addEventListener() {}, removeEventListener() {} })) as never;
	let at = $state(places[0]);
	const all = Object.defineProperty({ label: 'Main', ...props }, prop, { get: () => at, enumerable: true });
	cmp = mount(control as Component<Record<string, unknown>>, { target: document.body, props: all });
	flushSync();
	const ways = places.map((place) => {
		at = place;
		flushSync();
		return document.querySelector('[data-dir]')!.getAttribute('data-dir');
	});
	unmount(cmp);
	cmp = undefined;
	return ways;
}

// Each control took its own reading of «none» before it shared this one, and keeps it
describe('which way the indicator travels, with a stop on none', () => {
	it('takes -1 of a tab bar as a place before the first', () => {
		const tabs = names.map((name) => ({ href: `#${name}`, label: name, icon: 'M0 0' }));
		expect(through(TabBar, 'current', { tabs }, [0, -1, 2, 1])).toEqual(['r', 'l', 'r', 'l']);
		expect(through(TabBar, 'current', { tabs }, [3, -1, 2])).toEqual(['r', 'l', 'r']);
	});

	it('goes on from the last link that was marked in a link selector', () => {
		const links = names.map((name) => ({ href: `#${name}`, label: name }));
		expect(through(LinkSelector, 'current', { links }, [3, undefined, 0])).toEqual(['r', 'r', 'l']);
		expect(through(LinkSelector, 'current', { links }, [1, 0, undefined, 2])).toEqual(['r', 'l', 'l', 'r']);
	});

	it('comes from nowhere in a group of options, and keeps the way it had', () => {
		const options = names.map((name) => ({ value: name, label: name }));
		expect(through(OptionGroup, 'value', { options, kind: 'segmented' }, ['d', 'none', 'a'])).toEqual(['r', 'r', 'r']);
		expect(through(OptionGroup, 'value', { options, kind: 'segmented' }, ['b', 'a', 'none', 'd'])).toEqual(['r', 'l', 'l', 'l']);
	});
});

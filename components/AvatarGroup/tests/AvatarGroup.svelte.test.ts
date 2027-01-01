// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Fixture from '../../../tests/browser/fixtures/AvatarGroupFixture.svelte';
import AvatarGroup from '../AvatarGroup.svelte';

let mounted: Record<string, unknown> | undefined;
const PEOPLE = ['Ana Ruiz', 'Luis Mora', 'Eva Paz', 'Óscar Niño', 'Sara León'].map((name) => ({ name }));

/** What each circle says, in order. */
function circles(props: Record<string, unknown>): string[] {
	if (mounted) unmount(mounted);
	mounted = mount(AvatarGroup, { target: document.body, props: { people: PEOPLE, label: 'Participan', ...props } as never });
	flushSync();
	return [...document.querySelectorAll('.t-avatars>.t-avatar')].map((one) => one.textContent!.trim());
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('AvatarGroup', () => {
	it('has the first people and, at the end, how many are left: three unless it is told', () => {
		expect(circles({})).toEqual(['AR', 'LM', 'EP', '+2']);
		expect(circles({ max: 2 })).toEqual(['AR', 'LM', '+3']);
		expect(circles({ max: 4 })).toEqual(['AR', 'LM', 'EP', 'ÓN', '+1']);
	});

	it.each([5, 6, Infinity])('has everyone and no count where they all fit: up to %d', (max) => {
		expect(circles({ max })).toEqual(['AR', 'LM', 'EP', 'ÓN', 'SL']);
	});

	it('counts up to 99, so it fits in its circle', () => {
		const many = (count: number) => Array.from({ length: count }, () => ({ name: 'Ana Ruiz' }));
		expect(circles({ people: many(102) }).at(-1)).toBe('+99');
		expect(circles({ people: many(103) }).at(-1)).toBe('+99');
	});

	it.each([0, -2, 0.5, NaN])('shows at least one person when it is asked for %d', (max) => {
		expect(circles({ max })).toEqual(['AR', '+4']);
	});

	it('draws nothing without people', () => {
		expect(circles({ people: [] })).toEqual([]);
		expect(document.querySelector('.t-avatars')).toBeNull();
	});

	it('follows a list and a number that change', () => {
		mounted = mount(Fixture, { target: document.body });
		flushSync();
		const change = (next: object) => {
			(window as unknown as { change: (next: object) => void }).change(next);
			flushSync();
		};
		const said = () => [...document.querySelectorAll('#alone .t-avatar')].map((one) => one.textContent!.trim());
		change({ max: 1 });
		expect(said()).toEqual(['AR', '+4']);
		change({ people: [], label: 'Nadie todavía' });
		expect(said()).toEqual([]);
		change({ people: [{ name: 'Eva Paz' }, { name: 'Luis Mora' }], max: 3, label: 'Participan 2 personas' });
		expect(said()).toEqual(['EP', 'LM']);
	});
});

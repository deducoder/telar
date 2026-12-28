// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Skeleton from '../Skeleton.svelte';
import { forgetDeprecations } from '../../shared/deprecated';

let mounted: Record<string, unknown> | undefined;

function show(props: Record<string, unknown>) {
	if (mounted) unmount(mounted);
	mounted = mount(Skeleton, { target: document.body, props: props as never });
	flushSync();
	return document.querySelector<HTMLElement>('.t-skel')!;
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
	forgetDeprecations();
	vi.restoreAllMocks();
});

describe('Skeleton', () => {
	it('is the span of t-skel, a rectangle unless another form is asked for, with no corners of its own', () => {
		const rectangle = show({ height: 96 });
		expect([rectangle.tagName, rectangle.className, rectangle.style.borderRadius]).toEqual(['SPAN', 't-skel', '']);
		expect(show({ shape: 'rectangle', height: 96 }).className).toBe('t-skel');
	});

	it.each(['line', 'pill', 'circle'])('has the class of the form %s, and no corners whatever radius is given', (shape) => {
		const one = show({ shape, radius: 'block', width: 48, height: 48 });
		expect([one.className, one.style.borderRadius]).toEqual([`t-skel t-skel--${shape}`, '']);
	});

	it.each(['card', 'photo', 'inner', 'block'])('gives a rectangle the corners of --radius-%s, which the style of the product wins over', (radius) => {
		expect(show({ radius, height: 96 }).style.borderRadius).toBe(`var(--radius-${radius})`);
		expect(show({ radius, height: 96, style: 'border-radius:4px' }).style.borderRadius).toBe('4px');
	});

	it('takes the size the product asks for, a number in px and a string as it is written', () => {
		const block = show({ width: 48, height: 48 });
		expect([block.style.width, block.style.height]).toEqual(['48px', '48px']);
		const line = show({ shape: 'line', width: '60%', height: '1em' });
		expect([line.style.width, line.style.height]).toEqual(['60%', '1em']);
		expect(show({ shape: 'line' }).getAttribute('style')).toBeNull();
	});

	it('takes the attributes of a span, and the style of the product wins over its size', () => {
		const block = show({ width: 48, height: 48, id: 'photo', 'data-own': 'yes', style: 'height:64px;margin-block:6px' });
		expect([block.id, block.dataset.own]).toEqual(['photo', 'yes']);
		expect([block.style.width, block.style.height, block.style.marginBlock]).toEqual(['48px', '64px', '6px']);
	});

	it('is nothing for a screen reader, whatever the product passes', () => {
		expect(show({ height: 96 }).getAttribute('aria-hidden')).toBe('true');
		expect(show({ shape: 'line', 'aria-hidden': 'false' }).getAttribute('aria-hidden')).toBe('true');
		expect(document.querySelector('.t-skel')!.textContent).toBe('');
	});

	it('is a circle from one measure, width or height, and from the width when it is given both', () => {
		const size = (props: Record<string, unknown>) => {
			const { width, height } = show({ shape: 'circle', ...props }).style;
			return [width, height];
		};
		expect(size({ width: 48 })).toEqual(['48px', '']);
		expect(size({ height: '3rem' })).toEqual(['', '3rem']);
		expect(size({ width: 48, height: 96 })).toEqual(['48px', '']);
	});

	it('warns once that a shape with nothing that gives it a height is not seen', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		show({ width: 48 });
		show({ shape: 'pill' });
		expect(warn).toHaveBeenCalledTimes(1);
		expect(warn.mock.calls[0][0]).toMatch(/^Skeleton: a shape needs `height`/);
	});

	it('warns that a circle with no measure is not seen', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		show({ shape: 'circle' });
		expect(warn).toHaveBeenCalledTimes(1);
		expect(warn.mock.calls[0][0]).toMatch(/a circle, `width` or `height`/);
	});

	it.each([['a line', { shape: 'line' }], ['a shape with its height', { height: 0 }], ['a shape sized by its style', { style: 'aspect-ratio:4/3' }], ['a circle with its width', { shape: 'circle', width: 48 }], ['a circle with its height', { shape: 'circle', height: 48 }]])('does not warn of %s', (_, props) => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		show(props);
		expect(warn).not.toHaveBeenCalled();
	});
});

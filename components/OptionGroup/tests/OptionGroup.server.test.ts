// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import OptionGroup from '../OptionGroup.svelte';

const html = (options: unknown[]) =>
	render(OptionGroup, { props: { kind: 'tiles', label: 'Letra', value: 'serif', options } as never }).body;

describe('OptionGroup rendered on the server', () => {
	// The page opens with each sample already in its typeface, before any script runs
	it('writes the sample of each tile in the typeface of its option', () => {
		const body = html([
			{ value: 'serif', label: 'Clásica', sample: 'Aa', font: 'Georgia, serif' },
			{ value: 'mono', label: 'Máquina', sample: 'Aa', font: 'ui-monospace, monospace' }
		]);
		expect(body).toContain('<b style="font-family:Georgia, serif">Aa</b><span>Clásica</span>');
		expect(body).toContain('<b style="font-family:ui-monospace, monospace">Aa</b><span>Máquina</span>');
	});

	it('draws a sample without a typeface with no style', () => {
		const body = html([{ value: 'serif', label: 'Sencilla', sample: 'Aa' }]);
		expect(body).toContain('<b>Aa</b><span>Sencilla</span>');
	});
});

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { breakpointOf, breakpoints, curves, durations, milliseconds, motionFamilies, motionMoments, motionRows, reduced, familyName, modes, proximity, nested, radii, phoneMax, sample, scales, sizeOf, steps, tokens, voices, type FoundationTokens } from './manual/foundations/foundations';

const here = fileURLToPath(new URL('.', import.meta.url));
const copy = (): FoundationTokens => JSON.parse(JSON.stringify(tokens));

describe('the type of the manual is the tokens of the repository', () => {
	it('reads the three voices with the font stack each one holds, resolving the role to its family', () => {
		const found = voices(tokens);
		expect(found.map((one) => one.token)).toEqual(['--font-title', '--font-text', '--font-mono']);
		expect(found[0].value).toBe(tokens.type.families.serif);
		expect(found[1].value).toBe(tokens.type.families.sans);
		expect(found[2].value).toBe(tokens.type.families.mono);
		expect(found.map((one) => one.name)).toEqual(['IBM Plex Serif', 'IBM Plex Sans', 'IBM Plex Mono']);
		expect(familyName('"Fraunces", Georgia, serif')).toBe('Fraunces');
	});

	it('shows a new family of a token with no copy: the page follows the token', () => {
		const changed = copy();
		changed.type.families.serif = '"Fraunces", Georgia, serif';
		expect(voices(changed)[0]).toMatchObject({ value: '"Fraunces", Georgia, serif', name: 'Fraunces' });
		expect(modes).toEqual(['light', 'dark']);
	});

	it('never writes a color or a font of its own: the pages and their pieces carry no hex literal and no family name in their code', () => {
		const root = join(here, 'manual');
		const files = ['foundations/TokenValue.svelte', 'foundations/FoundationPage.svelte', 'foundations/See.svelte', 'foundations/Modes.svelte', 'foundations/foundations.ts', 'foundations/Sample.svelte', 'pages/foundations/typography.svelte', 'pages/foundations/type-scale.svelte', 'pages/foundations/space.svelte', 'pages/foundations/radius.svelte', 'foundations/Frame.svelte', 'pages/foundations/layout.svelte', 'foundations/Moves.svelte', 'pages/foundations/motion.svelte', 'pages/foundations/accessibility.svelte', 'pages/foundations/screens-and-order.svelte', 'pages/foundations/screen-flows.svelte', 'pages/foundations/desktop-screens.svelte', 'pages/foundations/statuses.svelte', 'pages/foundations/states.svelte', 'states/HeldPiece.svelte', 'states/EachPiece.svelte', 'states/Drawn.svelte'];
		for (const file of files.filter((one) => existsSync(join(root, one)))) {
			const code = readFileSync(join(root, file), 'utf8').replace(/<\/?code>/g, '');
			expect(code, file).not.toMatch(/#[0-9a-f]{6}\b/i);
			expect(code.replace(/^.*(?:lede=|<p>|<li>|Plex).*$/gm, ''), file).not.toMatch(/"IBM Plex (Serif|Sans|Mono)"/);
		}
	});
});

describe('the type scale of the manual is the tokens of the repository', () => {
	const style = (name: string) => scales(tokens).flatMap((scale) => scale.styles).find((one) => one.name === name)!;

	it('reads the three scales of the tokens in order and writes each size as the canvas does: size and line height', () => {
		expect(scales(tokens).map((scale) => [scale.name, scale.styles.length])).toEqual([['interface', 9], ['editorial', 7], ['data', 3]]);
		expect(sizeOf(style('screen-title'))).toBe('28/36');
		expect(sizeOf(style('display'))).toBe('72/76');
		expect(sizeOf(style('table-head'))).toBe('14/20');
	});

	it('sets a sample in the font of its voice, with its size, its weight and its spacing, and in the phone size when the style has one', () => {
		expect(sample(style('screen-title'))).toMatchObject({ 'font-family': 'var(--font-title)', 'font-size': '28px', 'line-height': '36px', 'font-weight': '400' });
		expect(sample(style('figure'))).toMatchObject({ 'font-family': 'var(--font-text)', 'font-weight': '500', 'font-variant-numeric': 'tabular-nums' });
		expect(sample(style('display'), true)).toMatchObject({ 'font-family': 'var(--font-serif)', 'font-size': '44px', 'line-height': '48px', 'letter-spacing': '-1px' });
		expect(sample(style('display-italic'))['font-style']).toBe('italic');
		expect(sample(style('subtitle'), true)['font-size']).toBe('24px');
		expect(sample(style('code'))['font-family']).toBe('var(--font-mono)');
	});

	it('has the nine styles of the interface, each with its voice, its weight and its size, and the title of a screen with its size on a computer', () => {
		expect(tokens.type.interface.map((one) => [one.name, `${one.family.replace('font-', '')} ${one.fontWeight} ${sizeOf(one)}`])).toEqual([
			['screen-title', 'title 400 28/36'],
			['section-title', 'title 400 22/28'],
			['group-title', 'text 500 18/26'],
			['item-title', 'text 500 16/24'],
			['group-name', 'text 500 13/18'],
			['text', 'text 400 16/24'],
			['text-small', 'text 400 15/22'],
			['caption', 'text 400 13/18'],
			['figure', 'text 500 24/32']
		]);
		expect(tokens.type.interface.filter((one) => one.desktop).map((one) => [one.name, one.desktop])).toEqual([['screen-title', '32/40']]);
	});

	it('uses no weight over 500 in any scale, nor lists one in a family', () => {
		for (const scale of scales(tokens)) for (const one of scale.styles) expect(one.fontWeight, one.name).toBeLessThanOrEqual(500);
		expect(JSON.stringify(tokens.type.families)).not.toContain('600');
	});

	it('shows a new size of a token with no copy, and takes the width of a phone from the first breakpoint of Layout', () => {
		const changed = copy();
		changed.type.interface[0].fontSize = '30px';
		changed.layout.breakpoints[0].max = '479px';
		expect(sample(changed.type.interface[0])['font-size']).toBe('30px');
		expect(sizeOf(changed.type.interface[0])).toBe('30/36');
		expect(phoneMax(tokens)).toBe('599px');
		expect(phoneMax(changed)).toBe('479px');
	});
});

describe('the space of the manual is the tokens of the repository', () => {
	it('reads every step of the scale with its token name and its value in pixels, in order', () => {
		expect(steps(tokens).map((one) => [one.name, one.px])).toEqual([['space-1', 4], ['space-2', 8], ['space-3', 12], ['space-4', 16], ['space-6', 24], ['space-8', 32], ['space-10', 40], ['space-12', 48], ['space-16', 64], ['space-20', 80], ['space-24', 96], ['space-40', 160]]);
		expect(steps(tokens).every((one) => one.px % 4 === 0)).toBe(true);
	});

	it('shows a new step and a new value of a token with no copy: the page follows the token', () => {
		const changed = copy();
		changed.spacing.find((one) => one.name === 'space-4')!.value = '20px';
		changed.spacing.push({ name: 'space-48', value: '192px' });
		expect(steps(changed).find((one) => one.name === 'space-4')).toMatchObject({ value: '20px', px: 20 });
		expect(steps(changed)).toHaveLength(13);
	});
});

describe('the radius of the manual is the tokens of the repository', () => {
	it('reads the five radii with their name and their value in pixels', () => {
		expect(radii(tokens).map((one) => [one.name, one.short, one.px])).toEqual([['radius-pill', 'pill', 999], ['radius-block', 'block', 28], ['radius-inner', 'inner', 22], ['radius-card', 'card', 16], ['radius-photo', 'photo', 8]]);
		expect(radii(tokens)[1].usage).toBe('Un bloque que agrupa otras piezas.');
	});

	it('takes for a piece inside another the radius outside minus the margin, and the nearest one above when that is not in the scale', () => {
		expect(nested(tokens, 'radius-block', 6).name).toBe('radius-inner');
		expect(nested(tokens, 'radius-card', 8).name).toBe('radius-photo');
		expect(nested(tokens, 'radius-block', 16).name).toBe('radius-card');
		expect(nested(tokens, 'radius-block', 0).name).toBe('radius-block');
		expect(() => nested(tokens, 'radius-nothing', 4)).toThrow('There is no radius');
	});

	it('shows a new radius of a token with no copy: the nesting follows the scale', () => {
		const changed = copy();
		changed.radius.find((one) => one.name === 'radius-inner')!.value = '24px';
		expect(radii(changed)[2].px).toBe(24);
		expect(nested(changed, 'radius-block', 6)).toMatchObject({ name: 'radius-inner', px: 24 });
	});
});

describe('the layout of the manual is the tokens of the repository', () => {
	it('reads the three breakpoints with their width as the canvas writes it, their columns, margin, gutter, container and section jump', () => {
		expect(breakpoints(tokens).map((one) => [one.name, one.range, one.columns, one.margin, one.gutter, one.container, one.section])).toEqual([
			['mobile', '< 600', 4, 16, 16, undefined, 40],
			['tablet', '600–1023', 8, 32, 24, undefined, 48],
			['desktop', '≥ 1024', 12, 48, 24, 1200, 64]
		]);
	});

	it('says which breakpoint a width falls in, at each edge', () => {
		const name = (width: number) => breakpointOf(tokens, width).name;
		expect([name(360), name(599), name(600), name(1023), name(1024), name(1440)]).toEqual(['mobile', 'mobile', 'tablet', 'tablet', 'desktop', 'desktop']);
	});

	it('reads the jumps of proximity in pixels, and a new value of a token is a new value of the page', () => {
		expect(proximity(tokens)).toEqual({ inside: 8, between: 16, groups: 24, titleToContent: 16, sections: { mobile: 40, tablet: 48, desktop: 64 } });
		const changed = copy();
		changed.layout.breakpoints[2].columns = 16;
		changed.layout.proximity.groups = '32px';
		expect(breakpoints(changed)[2].columns).toBe(16);
		expect(proximity(changed).groups).toBe(32);
	});
});

describe('the motion of the manual is the tokens of the repository', () => {
	it('reads the four curves and the four durations with the values of the tokens', () => {
		expect(curves(tokens).map((one) => one.name)).toEqual(['ease-out', 'ease-fold', 'ease-in', 'spring']);
		expect(curves(tokens)[0].value).toBe('cubic-bezier(.32,.72,0,1)');
		expect(curves(tokens)[3].value).toMatch(/^linear\(0,0\.0216/);
		expect(durations(tokens).map((one) => [one.name, one.ms])).toEqual([['motion-fast', 150], ['motion-base', 200], ['motion-exit', 260], ['motion-slide', 400]]);
		expect(reduced(tokens)).toEqual({ move: 0, ms: 120 });
		expect(milliseconds('4s')).toBe(4000);
	});

	it('lists every token of the product and of the editorial group, the toast with its two times', () => {
		const product = motionRows(tokens, 'product');
		expect(product.map((one) => one.token)).toEqual(expect.arrayContaining(['--ease-out', '--spring', '--motion-slide', '--press-scale', 'toast']));
		expect(product.find((one) => one.token === 'toast')!.value).toBe('4s · 5s');
		expect(motionRows(tokens, 'editorial').map((one) => one.token)).toContain('--motion-stagger');
	});

	it('shows a new duration and a new curve of a token with no copy: the page follows the token', () => {
		const changed = copy();
		changed.motion.product.find((one) => one.name === 'motion-slide')!.value = '350ms';
		changed.motion.product.find((one) => one.name === 'ease-out')!.value = 'cubic-bezier(0,0,1,1)';
		expect(durations(changed).find((one) => one.name === 'motion-slide')!.ms).toBe(350);
		expect(curves(changed)[0].value).toBe('cubic-bezier(0,0,1,1)');
	});

	it('writes no duration, no curve and no color of its own in the page or its piece', () => {
		const root = join(here, 'manual');
		for (const file of ['foundations/Moves.svelte', 'pages/foundations/motion.svelte'].filter((one) => existsSync(join(root, one)))) {
			const code = readFileSync(join(root, file), 'utf8');
			expect(code, file).not.toMatch(/cubic-bezier|linear\(\d/);
			expect(code, file).not.toMatch(/#[0-9a-f]{6}\b/i);
			// A time in the stylesheet of a piece is a token: only the canvas' own words in the text name a duration
			expect(code.replace(/^.*(?:<p>|<li>|<td>|lede=|says|^\s*\['\w).*$/gm, ''), file).not.toMatch(/\b\d+ ?ms\b/);
		}
	});
});

describe('the motion families of the manual', () => {
	it('are the five decided, in their order, by how a piece appears, with no number, as no family comes before another', () => {
		expect(motionFamilies.map((one) => one.name)).toEqual(['En su lugar', 'Aparece', 'Se transforma', 'Señala', 'Espera']);
		expect(motionFamilies.every((one) => !('n' in one))).toBe(true);
	});

	it('are named the same way wherever the manual speaks of them, so the old name of the first one is nowhere', () => {
		// «Ya está en la pantalla» is a plain sentence and stays; as a title, or said of what a piece does, it was the name
		const written = JSON.stringify([motionFamilies, motionMoments]);
		expect(written).not.toMatch(/"Ya está"|la línea ya está/);
		expect(written).toMatch(/la línea está en su lugar/);
	});

	it('each says what it is, how it enters and leaves, and which pieces are in it', () => {
		for (const family of motionFamilies) {
			expect(family.what, family.name).not.toBe('');
			expect(family.rules.length, family.name).toBeGreaterThan(0);
			// Every rule, as every rule of the manual, has a short title and its whole explanation
			for (const [title, text] of family.rules) expect([title.length > 0 && title.length <= 40 && !title.endsWith('.'), text.endsWith('.')], title).toEqual([true, true]);
			expect(family.pieces.length, family.name).toBeGreaterThan(0);
		}
		// Aparece and Se transforma say how they enter and how they leave, with the motion tokens
		const appears = motionFamilies.find((one) => one.id === 'appears')!.rules.map(([, text]) => text).join(' ');
		expect(appears).toMatch(/Entra con `--ease-out` en `--motion-base`/);
		expect(appears).toMatch(/Sale por donde entró, acelerando y más rápido: `--motion-fast` con `--ease-in`/);
		const transforms = motionFamilies.find((one) => one.id === 'transforms')!.rules.map(([, text]) => text).join(' ');
		expect(transforms).toMatch(/sale primero lo de adentro y luego la forma/);
		// What it holds waits the stagger every transforming piece waits (Toast, Disclosure, RemovedPlace), not the 60 ms of an indicator
		expect(transforms).toMatch(/Lo de adentro llega entero `--motion-stagger` después/);
		expect(transforms).not.toMatch(/\d+ ms después/);
	});
});

describe('every moving piece of Telar in the motion page', () => {
	const root = join(here, '..', '..');
	const css = readFileSync(join(root, 'styles', 'telar.css'), 'utf8');
	const pieces = motionFamilies.flatMap((family) => family.pieces.map((one) => ({ ...one, family: family.name })));

	it('is in a single family', () => {
		const seen = new Map<string, string>();
		for (const one of pieces) {
			expect(seen.get(one.piece), `${one.piece} is in ${seen.get(one.piece)} and ${one.family}`).toBeUndefined();
			seen.set(one.piece, one.family);
		}
	});

	it('includes every component that moves with a script', () => {
		const moving = readdirSync(join(root, 'components')).filter((name) => {
			const file = join(root, 'components', name, `${name}.svelte`);
			return existsSync(file) && /shared\/motion|\.animate\(/.test(readFileSync(file, 'utf8'));
		});
		expect(moving.length).toBeGreaterThan(0);
		for (const name of moving) expect(pieces.map((one) => one.piece), name).toContain(name);
	});

	it('names a component or a class that exists, with only the moments touch and drag', () => {
		for (const one of pieces) {
			const real = /^t-/.test(one.piece) ? css.includes(`.${one.piece}`) : existsSync(join(root, 'components', one.piece, `${one.piece}.svelte`));
			expect(real, one.piece).toBe(true);
			for (const moment of one.moments) expect(['Toque', 'Arrastre']).toContain(moment);
		}
	});

	it('says that a menu arrives whole from its button and a dialog rising 8 px, no longer growing from a corner or from 96 %', () => {
		const page = readFileSync(join(here, 'manual', 'pages', 'foundations', 'motion.svelte'), 'utf8');
		const born = page.match(/\['Nace de donde viene', '([^']*)'\]/)![1];
		expect(born).toMatch(/El menú llega entero, 8 px desde su botón/);
		expect(born).toMatch(/el diálogo llega subiendo 8 px/);
		expect(born).toMatch(/se va por el mismo camino, más rápido/);
		expect(born).not.toMatch(/--ease-fold|96 %|esquina/);
	});
});

describe('the motion tokens deprecated in v0.13.0', () => {
	const gone = ['--motion-menu-in', '--motion-menu-out', '--move-menu', '--motion-reveal', '--move-hero', '--motion-carousel'];

	it('are no longer defined by the package nor listed by the page of Motion', () => {
		const css = readFileSync(join(here, '..', '..', 'dist', 'tokens.css'), 'utf8');
		const rows = [...motionRows(tokens, 'product'), ...motionRows(tokens, 'editorial')].map((one) => one.token);
		for (const name of gone) {
			expect(css, name).not.toContain(`${name}:`);
			expect(rows, name).not.toContain(name);
		}
	});
});


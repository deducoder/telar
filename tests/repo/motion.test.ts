import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { EXCEPTIONS, animatedLayout, transitioned } from './motion';
import { scratchDir } from './scratch';

const root = fileURLToPath(new URL('../../', import.meta.url));
const temporary: string[] = [];

function repository(files: Record<string, string>): string {
	const dir = scratchDir('motion');
	temporary.push(dir);
	for (const [path, content] of Object.entries({ 'styles/telar.css': '', ...files })) {
		mkdirSync(dirname(join(dir, path)), { recursive: true });
		writeFileSync(join(dir, path), content);
	}
	mkdirSync(join(dir, 'components'), { recursive: true });
	return dir;
}

const component = (script: string, template = '', style = '') =>
	`<script lang="ts">\n${script}\n</script>\n${template}\n${style ? `<style>${style}</style>` : ''}\n`;

afterEach(() => {
	for (const dir of temporary.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('what Telar animates', () => {
	const animated = animatedLayout(root);

	it('is only transform, opacity, a clip and the colours of a state: nothing that changes the size, the space or the place', () => {
		expect(animated.filter((one) => !EXCEPTIONS.includes(one))).toEqual([]);
	});

	it('animates a size only in the places named as exceptions, and each one is still there', () => {
		expect(animated.filter((one) => EXCEPTIONS.includes(one))).toEqual(EXCEPTIONS);
	});
});

describe('the properties a transition names', () => {
	it('reads each one of a list, whatever the order of its time, its curve and its delay', () => {
		expect(transitioned('opacity var(--motion-fast) var(--ease-out) 500ms, visibility 0s linear 500ms')).toEqual(['opacity', 'visibility']);
		expect(transitioned('width 200ms cubic-bezier(.4,0,.2,1), 100ms padding')).toEqual(['width', 'padding']);
		expect(transitioned('--t-r var(--motion-slide) linear(0, 1) 60ms')).toEqual(['--t-r']);
	});

	it('takes a transition with no property for all of them, and none for nothing', () => {
		expect(transitioned('200ms ease-out')).toEqual(['all']);
		expect(transitioned('all 200ms')).toEqual(['all']);
		expect(transitioned('none')).toEqual([]);
	});
});

describe('the components in folders of their own', () => {
	it('are read as the ones at the root of components/, without the tests that live with them', () => {
		const wide = component('', '<div></div>', 'div{transition:width 200ms}');
		const dir = repository({ 'components/Probe/Probe.svelte': wide, 'components/Probe/tests/Fixture.svelte': wide });
		expect(animatedLayout(dir)).toEqual(['components/Probe/Probe.svelte: div transition width']);
	});
});

describe('the stylesheet', () => {
	it('names the rule that transitions the width, the height, a margin, a padding, a gap, a grid or a position', () => {
		const dir = repository({
			'styles/telar.css': [
				'.t-a{transition:width 200ms ease}',
				'.t-b{transition:opacity 1s,height 1s}',
				'.t-c{transition-property:margin-left,top}',
				'@media (min-width:1px){.t-d{transition:padding .2s,gap .2s,grid-template-columns .2s,inset .2s}}',
				'.t-e{-webkit-transition:max-width 1s}'
			].join('\n')
		});
		expect(animatedLayout(dir)).toEqual([
			'styles/telar.css: .t-a transition width',
			'styles/telar.css: .t-b transition height',
			'styles/telar.css: .t-c transition margin-left',
			'styles/telar.css: .t-c transition top',
			'styles/telar.css: .t-d transition padding',
			'styles/telar.css: .t-d transition gap',
			'styles/telar.css: .t-d transition grid-template-columns',
			'styles/telar.css: .t-d transition inset',
			'styles/telar.css: .t-e transition max-width'
		]);
	});

	it('names a transition of all or with no property list', () => {
		const dir = repository({ 'styles/telar.css': '.t-a{transition:all 1s}\n.t-b{transition:200ms ease-out}\n.t-c{transition-property:all}' });
		expect(animatedLayout(dir)).toEqual(['styles/telar.css: .t-a transition all', 'styles/telar.css: .t-b transition all', 'styles/telar.css: .t-c transition all']);
	});

	it('names a keyframe that changes more than what is allowed', () => {
		const dir = repository({ 'styles/telar.css': '@keyframes t-grow{from{height:0}to{height:20px;opacity:1}}\n@keyframes t-ok{0%{opacity:0}100%{transform:none}}' });
		expect(animatedLayout(dir)).toEqual(['styles/telar.css: @keyframes t-grow height']);
	});

	it('lets pass what only moves, fades, clips or changes colour, and a transition turned off', () => {
		const dir = repository({
			'styles/telar.css':
				'.t-a{transition:transform 1s,opacity 1s,clip-path 1s,translate 1s,background-color 1s,color 1s,border-color 1s,box-shadow 1s,outline-color 1s,text-decoration-color 1s,visibility 0s,--t-l 1s,--t-r 1s}\n@media (prefers-reduced-motion:reduce){.t-a{transition:none;animation:none}}'
		});
		expect(animatedLayout(dir)).toEqual([]);
	});

	it('reads the style of a component too', () => {
		const dir = repository({ 'components/A.svelte': component('', '<div></div>', '.a{transition:width 1s}') });
		expect(animatedLayout(dir)).toEqual(['components/A.svelte: .a transition width']);
	});
});

describe('the script of a component', () => {
	it('names an animate call whose keyframes change the height, written out or kept in a variable', () => {
		const dir = repository({
			'components/A.svelte': component(
				"let node: HTMLElement;\nnode.animate([{ height: '0px' }, { height: '9px' }], { duration: 1 });\nconst frames: Keyframe[] = [{ opacity: 0 }];\nframes.push({ marginTop: '1px' });\nnode.animate(frames, {});\nnode.animate({ clipPath: ['a', 'b'], paddingLeft: ['0', '1px'], offset: 0 });"
			)
		});
		expect(animatedLayout(dir)).toEqual(['components/A.svelte: animate height', 'components/A.svelte: animate marginTop', 'components/A.svelte: animate paddingLeft']);
	});

	it('does not pass keyframes it cannot read', () => {
		const dir = repository({ 'components/A.svelte': component('declare const frames: Keyframe[];\nconst key = "height";\nlet node: HTMLElement;\nnode.animate(frames, {});\nnode.animate({ [key]: 1 });') });
		expect(animatedLayout(dir)).toEqual(['components/A.svelte: animate (unreadable)', 'components/A.svelte: animate (computed)']);
	});

	it('lets pass keyframes of transform, opacity, a clip and a colour', () => {
		const dir = repository({ 'components/A.svelte': component("let node: HTMLElement;\nnode.animate([{ transform: 'none', opacity: 0, clipPath: 'none', backgroundColor: 'red', offset: 0 }], {});") });
		expect(animatedLayout(dir)).toEqual([]);
	});

	it('names a style string that transitions the height, in an attribute, a directive or the script', () => {
		const dir = repository({
			'components/A.svelte': component(
				"let open = $state(false);\nconst style = `height:0;transition:height ${open} ease`;\nconst other = 'transition:transform 1s, width 1s';",
				'<div style="transition:padding 1s"></div>\n<div style:transition={open ? "max-height 1s" : undefined}></div>\n<div style="transition:opacity 1s"></div>'
			)
		});
		expect(animatedLayout(dir).sort()).toEqual(
			['components/A.svelte: style transition height', 'components/A.svelte: style transition max-height', 'components/A.svelte: style transition padding', 'components/A.svelte: style transition width'].sort()
		);
	});

	it('names a Svelte transition that is not of transform and opacity, and the css of one of its own', () => {
		const dir = repository({
			'components/A.svelte': component(
				"import { fly, slide } from 'svelte/transition';\nfunction grow() { return { css: (t: number) => `height:${t * 10}px;opacity:${t}` }; }\nfunction rise() { return { css: (t: number) => `transform:translateY(${t}px);opacity:${t}` }; }",
				'<div in:fly={{ y: 8 }} out:slide></div>\n<div transition:grow></div>\n<div in:rise></div>'
			)
		});
		expect(animatedLayout(dir).sort()).toEqual(
			['components/A.svelte: css height', 'components/A.svelte: transition slide'].sort()
		);
	});

	it('reads a module of plain TypeScript next to the components', () => {
		const dir = repository({ 'components/move.ts': "export const grow = (node: HTMLElement) => node.animate({ width: ['0', '1px'] }, {});\n" });
		expect(animatedLayout(dir)).toEqual(['components/move.ts: animate width']);
	});
});

describe('the duration of a rule that names no property', () => {
	it('names a duration given to every element, which makes each of them a transition of all', () => {
		const dir = repository({
			'styles/telar.css':
				'@media (prefers-reduced-motion:reduce){.telar *{transition-duration:120ms !important}}\n.t-a,a{-webkit-transition-duration:1s}\n.t-b{animation-duration:1s}\n.t-c>*{transition-duration:1s}'
		});
		expect(animatedLayout(dir)).toEqual([
			'styles/telar.css: .telar * transition-duration of every element',
			'styles/telar.css: .t-a,a -webkit-transition-duration of every element',
			'styles/telar.css: .t-c>* transition-duration of every element'
		]);
	});

	it('lets pass the duration of a rule of one class, which has a transition of its own', () => {
		const dir = repository({ 'styles/telar.css': '@media (prefers-reduced-motion:reduce){.t-fab,.t-fab .lbl{transition-duration:120ms}}' });
		expect(animatedLayout(dir)).toEqual([]);
	});
});

describe('the imports and assignments of a component', () => {
	it('knows a Svelte transition by the name it was imported with, and names the one it cannot read', () => {
		const dir = repository({
			'components/A.svelte': component(
				"import { fade as f, slide as s } from 'svelte/transition';\nimport * as t from 'svelte/transition';\nconst use = t.fly;\nconst other = t.blur;",
				'<div in:f></div><div out:s></div>'
			)
		});
		expect(animatedLayout(dir).sort()).toEqual(['components/A.svelte: transition blur', 'components/A.svelte: transition slide']);
	});

	it('names a transition written to the style of a node', () => {
		const dir = repository({
			'components/A.svelte': component(
				"let node: HTMLElement;\nnode.style.transition = 'width 1s';\nnode.style.transitionProperty = `height, opacity`;\nnode.style['transition'] = 'opacity 1s';\nnode.style.setProperty('transition', 'padding 1s');\nnode.style.setProperty('-webkit-transition', 'opacity 1s');\nnode.style.transition = String(node);"
			)
		});
		expect(animatedLayout(dir).sort()).toEqual(
			['components/A.svelte: style transition (unreadable)', 'components/A.svelte: style transition height', 'components/A.svelte: style transition padding', 'components/A.svelte: style transition width'].sort()
		);
	});
});

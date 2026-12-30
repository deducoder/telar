// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import FieldFrame, { type Framed } from '../FieldFrame.svelte';

let mounted: Record<string, unknown> | undefined;
let framed: () => Framed;

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

function draw(props: Record<string, unknown> = {}) {
	const state = $state<Record<string, unknown>>(props);
	mounted = mount(FieldFrame, {
		target: document.body,
		props: new Proxy(state, { get: (_, key) => (key === 'children' ? children : state[key as string]) }) as never
	});
	flushSync();
	return state;
}

const children = createRawSnippet<[Framed]>((get) => {
	framed = get;
	return { render: () => '<output>3</output>' };
});

describe('FieldFrame', () => {
	it('names a control that is not a field of the browser by the id of its name', () => {
		draw({ label: 'Cantidad', help: 'Hasta diez.' });
		const name = document.getElementById(framed().labelledby!)!;
		expect(name.matches('span.t-label')).toBe(true);
		expect(name.textContent).toBe('Cantidad');
		expect(document.getElementById(framed().describedby!)!.textContent).toBe('Hasta diez.');
	});

	it('draws no field of its own without a name: the product has written it around', () => {
		draw({ help: 'Hasta diez.' });
		expect(document.querySelector('.t-field')).toBeNull();
		expect(framed().labelledby).toBeUndefined();
		expect(document.querySelector('.t-help')!.textContent).toBe('Hasta diez.');
	});

	const NOTES = { error: 'Revisa el correo.', checking: 'Comprobando…', success: 'Está disponible.' };
	it.each([
		[['error', 'checking', 'success'], 'error', 't-help--error'],
		[['error', 'checking'], 'error', 't-help--error'],
		[['error', 'success'], 'error', 't-help--error'],
		[['checking', 'success'], 'checking', 't-help--info'],
		[['error'], 'error', 't-help--error'],
		[['checking'], 'checking', 't-help--info'],
		[['success'], 'success', 't-help--success'],
		[[], undefined, undefined]
	] as const)('with %j it answers %s, and says only that in the place of the help', (given, answer, tone) => {
		draw({ label: 'Correo', help: 'El de siempre.', ...Object.fromEntries(given.map((one) => [one, NOTES[one]])) });
		expect(framed().answer).toBe(answer);
		const says = document.querySelectorAll('.t-help');
		expect(says).toHaveLength(1);
		expect(says[0].textContent).toBe(answer ? NOTES[answer] : 'El de siempre.');
		expect(says[0].classList.contains(tone ?? 't-help')).toBe(true);
	});
});

// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Badge from '../Badge.svelte';

let mounted: Record<string, unknown> | undefined;

function show(props: Record<string, unknown>) {
	mounted = mount(Badge, { target: document.body, props: props as never });
	flushSync();
	return document.querySelector<HTMLElement>('.t-badge')!;
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

const STATES = [
	['done', 'success'],
	['running', 'info'],
	['waiting', 'muted'],
	['scheduled', 'muted'],
	['paused', 'muted'],
	['failed', 'danger'],
	['attention', 'warning'],
	['disabled', 'muted']
] as const;

describe('Badge with a status', () => {
	for (const [status, tone] of STATES) {
		it(`${status} carries its symbol in outline and the ${tone} tone, with its text`, () => {
			const badge = show({ status, label: 'Texto' });
			expect(badge.classList.contains(`t-badge--${tone}`)).toBe(true);
			const symbol = badge.querySelector('svg.t-ico')!;
			expect(symbol.getAttribute('aria-hidden')).toBe('true');
			expect(badge.textContent?.trim()).toBe('Texto');
			expect(badge.getAttribute('role')).toBeNull();
		});
	}

	it('never leaves a status to its color alone: it carries its symbol, and its name to read or to hear', () => {
		for (const [status] of STATES) {
			for (const shape of [{}, { plain: true }, { compact: true }]) {
				const badge = show({ status, label: 'Texto', ...shape });
				expect(badge.querySelectorAll('svg.t-ico > *').length, status).toBeGreaterThan(0);
				expect(badge.textContent!.trim() || badge.getAttribute('aria-label'), status).toBe('Texto');
				unmount(mounted!);
				document.body.innerHTML = '';
			}
		}
		mounted = undefined;
	});

	it('gives every status a symbol of its own', () => {
		const shapes = STATES.map(([status]) => {
			const badge = show({ status, label: 'x' });
			const html = badge.querySelector('svg')!.innerHTML;
			unmount(mounted!);
			document.body.innerHTML = '';
			return html;
		});
		mounted = undefined;
		expect(new Set(shapes).size).toBe(8);
	});

	it('draws attention as a circle with an exclamation mark, not as a triangle nor as the cross of a failure', () => {
		const drawn = show({ status: 'attention', label: 'x' }).querySelector('path')!.getAttribute('d')!;
		// The mark, its stroke over its dot, and then the ring that check_circle and cancel draw too
		expect(drawn).toMatch(/^M508\.5-291\.5.*ZM440-440h80v-240h-80v240Z/);
		expect(drawn).toContain('m40 360q-83 0-156-31.5T197-197');
	});

	it('draws the three forms that Material does not have with the same stroke', () => {
		for (const status of ['running', 'waiting', 'paused']) {
			const badge = show({ status, label: 'x' });
			expect(badge.querySelector('svg')!.getAttribute('viewBox')).toBe('0 0 24 24');
			expect(badge.querySelector('circle')!.getAttribute('stroke-width')).toBe('2');
			unmount(mounted!);
			document.body.innerHTML = '';
		}
		mounted = undefined;
	});
});

describe('Badge without a status', () => {
	for (const [tone, cls] of [['neutral', 't-badge'], ['accent', 't-badge t-badge--accent'], ['draft', 't-badge t-badge--muted']] as const) {
		it(`${tone} has no icon`, () => {
			const badge = show({ tone, label: 'Texto' });
			expect(badge.className).toBe(cls);
			expect(badge.querySelector('svg')).toBeNull();
			expect(badge.textContent?.trim()).toBe('Texto');
		});
	}

	it('is neutral when it gets neither a status nor a tone', () => {
		const badge = show({ label: 'Texto' });
		expect(badge.className).toBe('t-badge');
	});
});

describe('compact Badge', () => {
	it('shows only the symbol, which a screen reader reads as an image with the name of the status', () => {
		const badge = show({ status: 'paused', label: 'En pausa', compact: true });
		expect(badge.classList.contains('t-badge--compact')).toBe(true);
		expect(badge.classList.contains('t-badge--muted')).toBe(true);
		expect(badge.getAttribute('role')).toBe('img');
		expect(badge.getAttribute('aria-label')).toBe('En pausa');
		expect(badge.textContent?.trim()).toBe('');
		expect(badge.querySelector('svg')).not.toBeNull();
	});

	it('keeps the same symbol as the badge with text', () => {
		const withText = show({ status: 'failed', label: 'Falló' }).querySelector('svg')!.innerHTML;
		unmount(mounted!);
		document.body.innerHTML = '';
		const compact = show({ status: 'failed', label: 'Falló', compact: true }).querySelector('svg')!.innerHTML;
		expect(compact).toBe(withText);
	});

	it('needs a status: without one it shows its text', () => {
		const badge = show({ tone: 'accent', label: 'Nuevo', compact: true });
		expect(badge.classList.contains('t-badge--compact')).toBe(false);
		expect(badge.textContent?.trim()).toBe('Nuevo');
	});
});

describe('plain Badge', () => {
	it('keeps its symbol, its tone and its text, and marks itself plain for the CSS with no fill', () => {
		const badge = show({ status: 'failed', label: 'Falló', plain: true });
		expect(badge.classList.contains('t-badge--plain')).toBe(true);
		expect(badge.classList.contains('t-badge--danger')).toBe(true);
		expect(badge.querySelector('svg.t-ico')).not.toBeNull();
		expect(badge.textContent?.trim()).toBe('Falló');
		expect(badge.getAttribute('role')).toBeNull();
	});

	it('is the ordinary one when it is not asked for', () => {
		expect(show({ status: 'done', label: 'Hecho' }).classList.contains('t-badge--plain')).toBe(false);
	});

	it('gives way to the compact one: a symbol alone is already without fill and keeps its accessible name', () => {
		const badge = show({ status: 'done', label: 'Hecho', plain: true, compact: true });
		expect(badge.classList.contains('t-badge--plain')).toBe(false);
		expect(badge.getAttribute('aria-label')).toBe('Hecho');
	});
});

describe('a Badge whose text changes', () => {
	for (const role of ['status', 'timer'] as const) {
		it(`takes the role of a ${role} on its element, with the same classes and content as without it`, () => {
			const plain = show({ status: 'running', label: 'Abierto' });
			const [classes, content] = [plain.className, plain.innerHTML];
			unmount(mounted!);
			mounted = undefined;
			const badge = show({ status: 'running', label: 'Abierto', role });
			expect(badge.getAttribute('role')).toBe(role);
			expect(badge.getAttribute('aria-label')).toBeNull();
			expect(badge.className).toBe(classes);
			expect(badge.innerHTML).toBe(content);
		});
	}

	it('keeps the role of an image with its name when it is compact, because it shows only the symbol', () => {
		const badge = show({ status: 'paused', label: 'En pausa', compact: true, role: 'status' });
		expect(badge.getAttribute('role')).toBe('img');
		expect(badge.getAttribute('aria-label')).toBe('En pausa');
	});
});

import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { renamedSections } from './manual/routes';

afterAll(closeHarness);

// The pages of Components that existed before the six families, by the address they had and the title they show now
const BEFORE: [string, string][] = [
	['buttons', 'Buttons'], ['selection', 'Selection'], ['inputs', 'Inputs'], ['lists', 'Lists'], ['line-items', 'Line items'], ['disclosure', 'Disclosure'],
	['locked-row', 'Locked row'], ['surfaces', 'Cards'], ['images', 'Images'],
	['sheets', 'Sheets'], ['detail-sheet', 'Detail sheet'], ['toast', 'Toast'], ['feedback', 'Feedback'], ['navigation', 'Navigation'], ['steps', 'Steps'],
	['footer', 'Footer'], ['desktop', 'Desktop'], ['on-this-page', 'On this page'], ['command-palette', 'Command palette']
];

describe('the address of a page of Components that existed before the six families', () => {
	it('opens that page, even where its family changed, and the address of Surfaces leads to Cards', async () => {
		for (const [path, title] of BEFORE) {
			const page = await openManual(`components/${path}`, { width: 1440, height: 900 });
			try {
				expect(await page.raw.textContent('h1'), path).toBe(title);
			} finally {
				await page.close();
			}
		}
	}, 180000);
});

// What moved to Foundations keeps the address it had in Components: it was given out, in a link or a bookmark
describe('the address Detail sheet had in Components', () => {
	const at = (page: Awaited<ReturnType<typeof openManual>>) => page.raw.evaluate(() => location.search + location.hash);
	const title = (page: Awaited<ReturnType<typeof openManual>>, text: string) => page.raw.waitForFunction((text) => document.querySelector('h1')?.textContent === text, text, { timeout: 10000 });

	it('opens its page in Foundations, under the address it has now and in the mode that was asked for', async () => {
		const page = await openManual('components/detail-sheet', { width: 1440, height: 900, theme: 'dark' });
		try {
			await title(page, 'Detail sheet');
			expect(await at(page)).toBe('?doc=foundations/detail-sheet&theme=dark');
			expect(await page.raw.locator('nav a[aria-current="page"]').first().textContent()).toContain('Detail sheet');
		} finally {
			await page.close();
		}
	}, 60000);

	it('leads the examples it drew, in the page and on a screen of their own, to the section that keeps their rules', async () => {
		const page = await openManual('start', { width: 1440, height: 900 });
		try {
			for (const old of ['?doc=components/detail-sheet#3-busy', '?screen=components/detail-sheet/3-busy']) {
				await page.raw.goto(new URL(old, page.raw.url()).href);
				await title(page, 'Detail sheet');
				expect(await at(page), old).toBe('?doc=foundations/detail-sheet#states');
			}
			await page.raw.goto(new URL('?doc=components/detail-sheet#rules', page.raw.url()).href);
			await title(page, 'Detail sheet');
			expect(await at(page)).toBe('?doc=foundations/detail-sheet#rules');
		} finally {
			await page.close();
		}
	}, 90000);

	it('leads there from a link of a page that is open too, and Back returns to that page', async () => {
		const page = await openManual('components/sheets', { width: 1440, height: 900 });
		try {
			await page.raw.evaluate(() => {
				const link = document.createElement('a');
				link.href = '?doc=components/detail-sheet';
				document.querySelector('.main')!.append(link);
				link.click();
			});
			await title(page, 'Detail sheet');
			await page.raw.waitForFunction(() => location.search === '?doc=foundations/detail-sheet', undefined, { timeout: 10000 });
			await page.raw.goBack();
			await title(page, 'Sheets');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the address of a section of Components that is now in Screens and order', () => {
	const arrived = (page: Awaited<ReturnType<typeof openManual>>, id: string) =>
		page.raw.waitForFunction((id) => {
			const box = document.getElementById(id)?.getBoundingClientRect();
			return location.search === '?doc=foundations/screens-and-order' && location.hash === `#${id}` && box && box.top >= 0 && box.bottom <= innerHeight;
		}, id, { timeout: 10000 });

	it('opens that page at the section, from an address and from one written in the page that is open', async () => {
		const page = await openManual('start', { width: 1440, height: 900, reducedMotion: true });
		try {
			await page.raw.goto(new URL('?doc=components/sheets#where-each-action-goes', page.raw.url()).href);
			await arrived(page, 'where-each-action-goes');
			await page.raw.goto(new URL('?doc=components/sheets', page.raw.url()).href);
			await page.raw.waitForSelector('html[data-ready="1"]');
			await page.raw.evaluate(() => (location.hash = 'a-row-opens-a-sheet'));
			await arrived(page, 'a-row-opens-a-sheet');
			expect(await page.raw.textContent('h1')).toBe('Screens and order');
		} finally {
			await page.close();
		}
	}, 60000);
});

// A section that changed its name keeps the address it had: it was given out, in a link or a bookmark
describe('the addresses of the examples that Screen flows drew', () => {
	it('open the page at the section that keeps their rules, under its address', async () => {
		const page = await openManual('start', { width: 1440, height: 900, reducedMotion: true });
		try {
			const moved = Object.entries(renamedSections['foundations/screen-flows']);
			expect(moved.length).toBe(12);
			for (const [old, now] of moved) {
				const url = new URL(page.raw.url());
				url.search = '?doc=foundations/screen-flows';
				url.hash = old;
				await page.raw.goto('about:blank');
				await page.raw.goto(url.href);
				await page.raw.waitForFunction((hash) => {
					const heading = document.getElementById(hash.slice(1));
					return location.hash === hash && heading?.matches('h2') && heading.getBoundingClientRect().top >= 0 && heading.getBoundingClientRect().bottom <= innerHeight;
				}, now, { timeout: 10000 });
			}
		} finally {
			await page.close();
		}
	}, 90000);
});

describe('the address of the motion family that was called Ya está', () => {
	for (const [name, size] of [['a desktop', { width: 1440, height: 900 }], ['a phone', { width: 390, height: 844, touch: true }]] as const) {
		it(`opens the page at that family, under the address it has now, on ${name}`, async () => {
			const page = await openManual('start', { ...size, reducedMotion: true });
			const arrived = () =>
				page.raw.waitForFunction(() => {
					const box = document.getElementById('en-su-lugar')?.getBoundingClientRect();
					return location.hash === '#en-su-lugar' && box && box.top >= 0 && box.top < 200;
				}, undefined, { timeout: 10000 });
			try {
				const url = new URL(page.raw.url());
				url.searchParams.set('doc', 'foundations/motion');
				url.hash = 'ya-esta';
				await page.raw.goto(url.href);
				await arrived();
				// Also written in the address of the page that is already open
				await page.raw.evaluate(() => scrollTo(0, 0));
				await page.raw.evaluate(() => (location.hash = 'ya-esta'));
				await arrived();
			} finally {
				await page.close();
			}
		}, 90000);
	}
});

describe('the addresses of the examples that the Summary bar drew apart', () => {
	it.each([['a desktop', { width: 1440, height: 900 }], ['a phone', { width: 390, height: 844, touch: true }]] as const)('open the example that gathers its states, whole under the bars and in the state each one drew, also from a screen of their own, on %s', async (_, size) => {
		const page = await openManual('start', { ...size, reducedMotion: true });
		const home = page.raw.url();
		try {
			for (const [old, pill] of [['summary-bar', 'Normal'], ['summary-bar-2', 'Normal'], ['summary-bar-3', 'Normal'], ['summary-bar-4', 'En computadora']])
				for (const address of [`?doc=components/navigation#demo-${old}`, ...(old === 'summary-bar' ? [] : [`?screen=components/navigation/${old}`])]) {
					await page.raw.goto('about:blank');
					await page.raw.goto(new URL(address, home).href);
					const demo = page.raw.locator('[data-demo="summary-bar-states"]');
					await demo.locator('[data-states] [aria-pressed="true"]', { hasText: pill }).waitFor();
					await expect.poll(() => demo.evaluate((node) => {
						const bars = [...document.querySelectorAll('.t-topbar, .tocrow')].map((bar) => bar.getBoundingClientRect()).filter((bar) => bar.height);
						const { top, bottom } = node.getBoundingClientRect();
						return top >= Math.max(...bars.map((bar) => bar.bottom)) && bottom <= innerHeight;
					}), { message: address }).toBe(true);
				}
		} finally {
			await page.close();
		}
	}, 90000);
});

describe('the address the states of the sheet had with a number', () => {
	it('leads to the one each has now, in the page and on a screen of its own', async () => {
		const page = await openManual('start', { width: 1440, height: 900 });
		try {
			for (const [old, now] of [['?doc=components/sheets#2-expanded', '#expanded'], ['?doc=components/sheets#demo-3-section', '#demo-section'], ['?screen=components/sheets/1-medium', '#medium']]) {
				await page.raw.goto(new URL(old, page.raw.url()).href);
				await page.raw.waitForFunction((now) => location.hash === now && !!document.querySelector(now), now, { timeout: 10000 });
				expect(await page.raw.evaluate(() => location.search), old).toBe('?doc=components/sheets');
			}
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the addresses of what the page of Buttons drew apart', () => {
	it('lead to the section where each one is now, in the page and from a screen of its own', async () => {
		const page = await openManual('start', { width: 1440, height: 900, reducedMotion: true });
		const home = page.raw.url();
		try {
			const moved = Object.entries(renamedSections['components/buttons']).filter(([, now]) => now.startsWith('#'));
			expect(moved.length).toBe(12);
			const screens = { variants: '#try-it', states: '#states', sizes: '#sizes', 'bottom-action': '#bottom-action', 'bottom-action-quiet': '#bottom-action', 'bottom-action-busy': '#bottom-action', 'bottom-action-disabled': '#bottom-action' };
			for (const [old, now] of [...moved.map(([hash, now]) => [`?doc=components/buttons${hash}`, now]), ...Object.entries(screens).map(([id, now]) => [`?screen=components/buttons/${id}`, now])]) {
				await page.raw.goto('about:blank');
				await page.raw.goto(new URL(old, home).href);
				await page.raw.waitForFunction((now) => {
					const box = document.querySelector(now)?.getBoundingClientRect();
					return location.search === '?doc=components/buttons' && location.hash === now && box && box.top >= 0 && box.bottom <= innerHeight;
				}, now, { timeout: 10000 }).catch(() => { throw new Error(`${old} does not lead to ${now}`); });
			}
		} finally {
			await page.close();
		}
	}, 120000);
});

/** What each page of an input or a small button had before its example to try: where the address of each section and of each example leads now. */
const HAD: Record<string, { sections: Record<string, string>; demos: Record<string, string> }> = {
	'components/copy-button': {
		sections: { 'copy-button': '#try-it', 'icon-only': '#icon-only', 'when-it-cannot-copy': '#when-it-cannot-copy', 'copy-button-props': '#props' },
		demos: { 'copy-button': '#copy-and-paste', 'icon-only': '#demo-icon-only', 'when-it-cannot-copy': '#demo-when-it-cannot-copy' }
	},
	'components/command-palette': {
		sections: { 'how-to-use': '#try-it', 'command-palette-props': '#props', 'command-palette-events': '#command-palette-events', 'which-one': '#which-one', rules: '#rules' },
		demos: { palette: '#demo-palette' }
	},
	'components/dialog': {
		sections: { question: '#question', task: '#task', detail: '#detail', 'dialog-props': '#props', 'dialog-snippets': '#dialog-snippets', 'dialog-events': '#dialog-events', 'which-one': '#which-one', rules: '#rules' },
		demos: { dialog: '#demo-dialog', 'dialog-stacked': '#demo-dialog-stacked', 'dialog-one': '#demo-dialog-one', 'dialog-task': '#demo-dialog-task', 'dialog-detail': '#demo-dialog-detail' }
	},
	'components/menus-and-dialogs': {
		sections: { menu: '#try-it', 'action-sheet': '#action-sheet', 'menu-props': '#props', 'menu-snippets': '#menu-snippets', 'menu-events': '#menu-events', 'which-one': '#which-one', rules: '#rules' },
		demos: { menu: '#try-it', 'action-sheet': '#demo-action-sheet' }
	},
	'components/side-panel': {
		sections: { 'side-panel': '#try-it', 'side-panel-props': '#props', 'side-panel-snippets': '#side-panel-snippets', 'which-one': '#which-one', rules: '#rules' },
		demos: { 'side-panel': '#demo-side-panel' }
	},
	'components/disclosure': {
		sections: { disclosure: '#try-it', closed: '#states', open: '#states', 'disclosure-props': '#props', 'disclosure-snippets': '#disclosure-snippets', rules: '#rules' },
		demos: { closed: '#states', open: '#states' }
	},
	'components/field': {
		sections: { field: '#try-it', types: '#types', 'start-and-end': '#start-and-end', numbers: '#numbers', answers: '#answers', 'password-and-search': '#password-and-search', 'field-props': '#props' },
		demos: { field: '#in-a-form', types: '#types', 'start-and-end': '#demo-start-and-end', numbers: '#demo-numbers', answers: '#demo-answers', 'password-and-search': '#demo-password-and-search' }
	},
	'components/locked-row': {
		sections: { 'locked-row': '#try-it', 'without-a-lock': '#without-a-lock' },
		demos: { 'locked-row': '#try-it', 'without-a-lock': '#demo-without-a-lock' }
	},
	'components/sheets': {
		sections: { sheet: '#try-it', task: '#task', 'list-of-actions': '#list-of-actions', detail: '#detail', 'sheet-states': '#states', medium: '#medium', expanded: '#expanded', section: '#section', 'delete-from-a-sheet': '#delete-from-a-sheet', movement: '#movement', 'sheet-rules': '#rules', 'sheet-props': '#props', 'which-one': '#which-one' },
		demos: { sheet: '#try-it', 'sheet-task': '#demo-sheet-task', 'nothing-to-save': '#demo-nothing-to-save', 'save-photo-states': '#states', 'save-photo': '#demo-save-photo', 'save-photo-busy': '#demo-save-photo-busy', 'save-photo-rejected': '#demo-save-photo-rejected', 'sheet-actions': '#demo-sheet-actions', 'head-action': '#demo-head-action', medium: '#demo-medium', expanded: '#demo-expanded', section: '#demo-section', delete: '#demo-delete', 'delete-disabled': '#demo-delete-disabled', 'delete-confirm': '#demo-delete-confirm' }
	},
	'components/surfaces': {
		sections: { card: '#try-it', 'opens-its-detail': '#opens-its-detail', 'card-with-actions': '#card-with-actions', 'card-props': '#props', 'card-snippets': '#card-snippets', 'card-events': '#card-events', 'which-one': '#which-one', rules: '#rules' },
		demos: { card: '#try-it', 'opens-its-detail': '#demo-opens-its-detail', 'card-with-actions': '#demo-card-with-actions' }
	},
	'components/breadcrumbs': {
		sections: { route: '#route', 'long-name': '#long-name', 'on-this-page': '#on-this-page', 'breadcrumbs-props': '#props' },
		demos: { route: '#demo-route', 'long-name': '#demo-long-name' }
	},
	'components/pagination': {
		sections: { pagination: '#try-it', 'in-a-narrow-place': '#in-a-narrow-place', 'pagination-props': '#props' },
		demos: { pagination: '#demo-under-a-list', 'in-a-narrow-place': '#demo-in-a-narrow-place' }
	},
	'components/tabs': {
		sections: { tabs: '#try-it', 'in-a-card': '#in-a-card', 'tabs-props': '#props' },
		demos: { tabs: '#demo-in-a-detail', 'in-a-card': '#demo-in-a-card' }
	},
	'components/steps': {
		sections: { vertical: '#vertical', 'when-it-stops': '#when-it-stops', horizontal: '#horizontal', compact: '#compact', 'one-step': '#one-step', 'steps-props': '#props' },
		demos: { vertical: '#demo-vertical', horizontal: '#demo-horizontal', compact: '#demo-compact', 'one-step': '#demo-one-step' }
	},
	'components/on-this-page': {
		sections: { 'progress-bar': '#progress-bar', pills: '#pills', contents: '#contents', 'rail-and-row': '#rail-and-row', 'on-this-page-props': '#on-this-page-props', 'contents-props': '#contents-props' },
		demos: { bar: '#demo-bar', pills: '#demo-pills', contents: '#contents' }
	},
	'components/navigation': {
		sections: { header: '#header', 'tab-bar': '#try-it', 'link-selector': '#link-selector', 'summary-bar': '#summary-bar', 'by-breakpoint': '#by-breakpoint', 'tab-bar-props': '#tab-bar-props', 'link-selector-props': '#link-selector-props', 'summary-bar-props': '#summary-bar-props', 'demo-summary-bar-states': '#demo-summary-bar-states' },
		demos: { header: '#demo-header', 'tab-bar': '#demo-tab-bar', 'link-selector': '#link-selector' }
	},
	'components/tab-screen': {
		sections: { 'tab-screen': '#try-it', 'demo-tab-screen-states': '#demo-tab-screen', 'tab-screen-props': '#props', 'tab-screen-snippets': '#tab-screen-snippets', 'tab-screen-events': '#tab-screen-events' },
		demos: { 'tab-screen-no-tabs': '#demo-tab-screen-no-tabs' }
	},
	'components/desktop': {
		sections: { 'side-navigation': '#side-navigation', 'view-dialog': '#view-dialog', 'toolbar-and-wide-rows': '#toolbar', 'week-view': '#week-view', 'side-nav-props': '#side-nav-props', 'toolbar-props': '#toolbar-props', 'wide-rows-props': 'components/table#props', 'demo-try-wide-rows': 'components/table#try-it', 'week-view-props': '#week-view-props' },
		demos: { 'side-navigation': '#demo-side-navigation', 'toolbar-and-wide-rows': '#demo-toolbar-and-table', 'week-view': '#demo-week-view', 'view-dialog': '#demo-view-dialog' }
	},
	'components/footer': {
		sections: { 'mini-footer': '#mini-footer', 'content-footer': '#content-footer', 'legal-text': '#legal-text' },
		demos: { 'mini-footer': '#demo-mini-footer', 'content-footer': '#demo-content-footer', 'legal-text': '#demo-legal-text' }
	},
	'components/inputs': {
		sections: { 'text-area': '#try-it', 'number-range-and-upload': '#stepper', 'editable-list': '#editable-list', upload: 'components/file-upload#try-it', 'upload-menu': 'components/file-upload#profile-photo', 'upload-form': 'components/file-upload#in-a-form', 'upload-crop': 'components/file-upload#framing-a-round-photo', 'code-field': '#code-field' },
		demos: {
			'text-area': '#try-it',
			'number-range-and-upload': '#stepper',
			'editable-list-states': '#demo-try-editable-list',
			'editable-list': '#demo-try-editable-list',
			'editable-list-error': '#demo-try-editable-list',
			'editable-list-empty': '#demo-try-editable-list',
			'editable-list-second-language': '#demo-editable-list-second-language',
			'try-upload': 'components/file-upload#try-it',
			'upload-menu': 'components/file-upload#profile-photo',
			'upload-form': 'components/file-upload#in-a-form',
			'upload-form-photo': 'components/file-upload#profile-photo',
			'upload-form-disabled': 'components/file-upload#states',
			'upload-crop': 'components/file-upload#framing-a-round-photo',
			'try-crop-frame': 'components/file-upload#framing-a-round-photo',
			'code-field': '#demo-try-code-input'
		}
	},
	'components/badges': {
		sections: { badge: '#try-it', 'badge-statuses': '#badge-statuses', 'badge-in-a-list': '#badge-in-a-list', 'badge-in-a-detail': '#badge-in-a-detail', 'badge-in-a-card': '#badge-in-a-card', 'badge-props': '#props' },
		demos: { badge: '#try-it', 'badge-statuses': '#demo-badge-statuses', 'badge-in-a-list': '#demo-badge-in-a-list', 'badge-in-a-detail': '#demo-badge-in-a-detail', 'badge-in-a-card': '#demo-badge-in-a-card' }
	},
	'components/figures': {
		sections: { figures: '#try-it', 'long-values': '#in-a-card', change: '#over-a-list', 'figures-props': '#props' },
		demos: { figures: '#try-it', 'long-values': '#demo-in-a-card', change: '#demo-over-a-list' }
	},
	'components/images': {
		sections: { ratios: '#ratios', 'radius-by-context': '#radius-by-context', 'on-and-without-an-image': '#on-and-without-an-image', 'loading-and-error': '#loading-and-error', 'lazy-image-props': '#props' },
		demos: { ratios: '#ratios', 'radius-by-context': '#demo-radius-by-context', 'on-and-without-an-image': '#demo-on-and-without-an-image', 'loading-and-error': '#demo-loading-and-error' }
	},
	'components/line-items': {
		sections: { 'line-items': '#try-it', read: '#read', edit: '#edit', 'not-available': '#not-available', 'slide-to-remove': '#slide-to-remove', 'line-items-rules': '#rules', 'swipe-remove-props': '#props' },
		demos: { read: '#demo-read', edit: '#demo-edit', 'not-available': '#demo-not-available', 'slide-to-remove': '#demo-slide-to-remove', 'removed-line': '#demo-removed-line' }
	},
	'components/meter': {
		sections: { meter: '#try-it', 'several-together': '#several-together', 'meter-props': '#props' },
		demos: { meter: '#demo-meter', 'several-together': '#demo-several-together' }
	},
	'components/page-dots': {
		sections: { 'position-dots': '#try-it', 'page-dots-props': '#props' },
		demos: { 'position-dots-first': '#demo-position-dots-first', 'position-dots-last': '#demo-position-dots-last' }
	},
	'components/qr-code': {
		sections: { 'qr-code': '#try-it', 'with-a-caption': '#with-a-caption', size: '#size', 'long-texts': '#long-texts', 'qr-code-props': '#props' },
		demos: { 'qr-code': '#demo-qr-code', 'with-a-caption': '#demo-with-a-caption', size: '#size' }
	},
	'components/time-left': {
		sections: { 'time-left': '#try-it', 'time-left-props': '#props' },
		demos: { 'time-left': '#demo-time-left' }
	},
	'components/feedback': {
		sections: { notice: '#try-it', 'empty-state': '#empty-state', 'state-head': '#state-head', 'loading-and-progress': '#loading-and-progress', 'notice-props': '#props' },
		demos: { notice: '#demo-notice', 'empty-state': '#empty-state', 'state-head': '#state-head' }
	},
	'components/progress': {
		sections: { progress: '#try-it', 'without-a-value': '#without-a-value', 'progress-props': '#props' },
		demos: { progress: '#demo-progress', 'without-a-value': '#demo-without-a-value' }
	},
	'components/toast': {
		sections: { toast: '#try-it', motion: '#motion', gestures: '#gestures', resting: '#resting', 'touch-and-hold': '#touch-and-hold', 'drag-up': '#drag-up', 'released-before-32': '#released-before-32', 'toast-props': '#props' },
		demos: { toast: '#states', motion: '#demo-motion', resting: '#demo-resting' }
	}
};

describe('the addresses a page had before its example to try', () => {
	it.each(Object.entries(HAD))('lead to the same topic in %s, in the page and from a screen of its own', async (path, { sections, demos }) => {
		const page = await openManual('start', { width: 1440, height: 900, reducedMotion: true });
		const home = page.raw.url();
		try {
			for (const [old, to] of [...Object.entries(sections).map(([id, now]) => [`?doc=${path}#${id}`, now]), ...Object.entries(demos).map(([id, now]) => [`?doc=${path}#demo-${id}`, now])]) {
				// `page#section` where it is now in another page
				const [there, section] = to.split('#');
				const now = `#${section}`;
				await page.raw.goto('about:blank');
				await page.raw.goto(new URL(old, home).href);
				await page.raw.waitForFunction(({ path, now }) => {
					const box = document.querySelector(now)?.getBoundingClientRect();
					return location.search === `?doc=${path}` && location.hash === now && box && box.top >= 0 && box.top < innerHeight;
				}, { path: there || path, now }, { timeout: 10000 }).catch(() => { throw new Error(`${old} does not lead to ${to}`); });
			}
			// Alone, an example is still drawn, or its address leads to its section
			for (const id of Object.keys(demos)) {
				await page.raw.goto('about:blank');
				await page.raw.goto(new URL(`?screen=${path}/${id}`, home).href);
				await page.raw.waitForFunction(({ path, id }) => {
					if (location.search.startsWith('?screen=')) return location.search.includes(`/${id}`) && document.querySelector('.telar')?.textContent?.trim() && !document.querySelector('.telar')!.textContent!.includes('No hay un ejemplo');
					const box = location.hash && document.querySelector(location.hash)?.getBoundingClientRect();
					return location.search === `?doc=${path}` && box && box.top >= 0 && box.top < innerHeight;
				}, { path: demos[id as keyof typeof demos].split('#')[0] || path, id }, { timeout: 10000 }).catch(() => { throw new Error(`?screen=${path}/${id} leads nowhere`); });
			}
		} finally {
			await page.close();
		}
	}, 120000);
});

describe('the addresses of the link that the page of Buttons told', () => {
	it('lead to the page of Link, at what tells it now, in the page and from a screen of its own', async () => {
		const page = await openManual('start', { width: 1440, height: 900, reducedMotion: true });
		const home = page.raw.url();
		try {
			for (const [old, now] of [['?doc=components/buttons#link', '#try-it'], ['?doc=components/buttons#demo-link', '#try-it'], ['?doc=components/buttons#demo-link-held', '#demo-when-it-is-held'], ['?screen=components/buttons/link', '#try-it'], ['?screen=components/buttons/link-held', '#when-it-is-held']]) {
				await page.raw.goto('about:blank');
				await page.raw.goto(new URL(old, home).href);
				await page.raw.waitForFunction((now) => {
					const box = document.querySelector(now)?.getBoundingClientRect();
					return location.search === '?doc=components/link' && location.hash === now && box && box.top >= 0 && box.top < innerHeight;
				}, now, { timeout: 10000 }).catch(() => { throw new Error(`${old} does not lead to ${now}`); });
			}
		} finally {
			await page.close();
		}
	}, 60000);
});

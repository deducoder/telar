// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mount, unmount, flushSync } from 'svelte';
import Fixture from '../../../tests/browser/fixtures/EditableListFixture.svelte';
import EditableList from '../EditableList.svelte';

let cmp: ReturnType<typeof mount> | undefined;

afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
});

const make = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `r${i + 1}`, name: `Option ${i + 1}`, amount: String(i * 10) }));

function render(props: Record<string, unknown> = {}) {
	const handlers = { onadd: vi.fn(), onremove: vi.fn(), onreorder: vi.fn(), onvalidate: vi.fn() };
	cmp = mount(EditableList, {
		target: document.body,
		props: {
			rows: make(3),
			nameLabel: 'Name',
			amountLabel: 'Adds to the price',
			prefix: '+$',
			moveLabel: 'Move',
			removeLabel: 'Remove',
			addLabel: 'Add answer',
			help: 'The first one is chosen. Up to 12.',
			announce: (row: { name: string }, position: number, total: number) => `${row.name}, position ${position} of ${total}`,
			...handlers,
			...props
		} as never
	});
	flushSync();
	return handlers;
}

const rows = () => [...document.querySelectorAll<HTMLElement>('.t-rep > .t-rep-row')];
const names = () => rows().map((row) => row.querySelector<HTMLInputElement>('input.t-input')!.value);
const add = () => document.querySelector<HTMLButtonElement>('.t-rep > .t-add > .t-btn')!;
const live = () => document.querySelector<HTMLElement>('[aria-live="polite"]')!;
const key = (el: Element, name: string) => {
	el.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
	flushSync();
};

describe('EditableList', () => {
	it('draws a row with the grip, a name field, an amount field with its prefix and a remove button', () => {
		render();
		expect(rows()).toHaveLength(3);
		const row = rows()[0];
		expect(row.querySelector('.t-grip')!.getAttribute('aria-label')).toBe('Move');
		const [name, amount] = row.querySelectorAll<HTMLInputElement>('input.t-input');
		expect(name.getAttribute('aria-label')).toBe('Name');
		expect(name.value).toBe('Option 1');
		expect(amount.getAttribute('aria-label')).toBe('Adds to the price');
		expect(amount.getAttribute('inputmode')).toBe('decimal');
		expect(row.querySelector('.t-affix > .pre')!.textContent).toBe('+$');
		const remove = row.querySelector('.t-iconbtn.t-iconbtn--plain.t-iconbtn--danger')!;
		expect(remove.getAttribute('aria-label')).toBe('Remove');
	});

	it('ends with the add button of Telar (t-add), tertiary small with icon, and the help under the list', () => {
		render();
		const button = add();
		expect(button.closest('.t-add')).not.toBeNull();
		expect(button.classList.contains('t-btn--text')).toBe(true);
		expect(button.classList.contains('t-btn--small')).toBe(true);
		expect(button.classList.contains('t-btn--icon')).toBe(true);
		expect(button.textContent).toContain('Add answer');
		expect(document.querySelector('.t-rep')!.lastElementChild).toBe(button.closest('.t-add'));
		expect(document.querySelector('.t-rep + .t-help')!.textContent).toBe('The first one is chosen. Up to 12.');
	});

	it('adds a row at the end and gives its name field the focus', async () => {
		const { onadd } = render();
		add().click();
		await new Promise((resolve) => setTimeout(resolve));
		expect(rows()).toHaveLength(4);
		expect(names()[3]).toBe('');
		expect(document.activeElement).toBe(rows()[3].querySelector('input.t-input'));
		expect(onadd).toHaveBeenCalledTimes(1);
		expect(onadd.mock.calls[0][0]).toMatchObject({ name: '', amount: '0' });
	});

	it('disables the add button when the rows reach the max of the product', () => {
		render({ max: 3 });
		expect(add().disabled).toBe(true);
		unmount(cmp!);
		document.body.innerHTML = '';
		render({ max: 4 });
		expect(add().disabled).toBe(false);
		add().click();
		flushSync();
		expect(add().disabled).toBe(true);
	});

	it('removes a row at once, with no dialog, and emits onremove with the row and where it was', () => {
		const { onremove } = render();
		rows()[1].querySelector<HTMLButtonElement>('.t-iconbtn')!.click();
		flushSync();
		expect(names()).toEqual(['Option 1', 'Option 3']);
		expect(document.querySelector('[role="dialog"], dialog')).toBeNull();
		expect(onremove).toHaveBeenCalledWith(expect.objectContaining({ id: 'r2', name: 'Option 2' }), 1);
	});

	it('has no grip when there is a single row', () => {
		render({ rows: make(1) });
		expect(document.querySelector('.t-grip')).toBeNull();
		expect(rows()).toHaveLength(1);
	});

	it('puts the danger border on the field with an error and its text under the row', () => {
		const list = make(3);
		(list[1] as Record<string, unknown>).error = { field: 'name', text: 'Write a name.' };
		render({ rows: list });
		const inputs = rows()[1].querySelectorAll<HTMLInputElement>('input.t-input');
		expect(inputs[0].classList.contains('is-error')).toBe(true);
		expect(inputs[0].getAttribute('aria-invalid')).toBe('true');
		expect(inputs[1].classList.contains('is-error')).toBe(false);
		const message = rows()[1].nextElementSibling!;
		expect(message.classList.contains('t-help--error')).toBe(true);
		expect(message.textContent).toContain('Write a name.');
		expect(inputs[0].getAttribute('aria-describedby')).toBe(message.id);
		expect(rows()[0].querySelector('.is-error')).toBeNull();
	});

	it('says when a person leaves a field, so the product can validate that row', () => {
		const { onvalidate } = render();
		const input = rows()[2].querySelector<HTMLInputElement>('input.t-input')!;
		input.focus();
		input.blur();
		expect(onvalidate).toHaveBeenCalledWith(expect.objectContaining({ id: 'r3' }));
	});

	it('writes what the person types into the row', () => {
		const list = make(2);
		render({ rows: list });
		const input = rows()[0].querySelector<HTMLInputElement>('input.t-input')!;
		input.value = 'Renamed';
		input.dispatchEvent(new Event('input', { bubbles: true }));
		flushSync();
		expect(list[0].name).toBe('Renamed');
	});

	it('reorders with the keyboard grip, announces the position and emits onreorder', async () => {
		const { onreorder } = render();
		const grip = () => document.querySelectorAll<HTMLButtonElement>('.t-grip');
		grip()[0].focus();
		key(grip()[0], ' ');
		key(grip()[0], 'ArrowDown');
		await Promise.resolve();
		expect(names()).toEqual(['Option 2', 'Option 1', 'Option 3']);
		expect(live().textContent).toBe('Option 1, position 2 of 3');
		key(grip()[1], 'Enter');
		expect(onreorder.mock.calls.at(-1)![0].map((row: { id: string }) => row.id)).toEqual(['r2', 'r1', 'r3']);
	});

	it('puts a row back with Escape', async () => {
		render();
		const grip = () => document.querySelectorAll<HTMLButtonElement>('.t-grip');
		grip()[2].focus();
		key(grip()[2], ' ');
		key(grip()[2], 'ArrowUp');
		await Promise.resolve();
		expect(names()).toEqual(['Option 1', 'Option 3', 'Option 2']);
		key(grip()[1], 'Escape');
		await Promise.resolve();
		expect(names()).toEqual(['Option 1', 'Option 2', 'Option 3']);
	});

	describe('without an amount field', () => {
		const nameOnly = { amountLabel: undefined, prefix: undefined };

		it('draws the grip, the name field and the remove button, and no amount', () => {
			render(nameOnly);
			for (const row of rows()) {
				expect(row.querySelectorAll('input')).toHaveLength(1);
				expect(row.querySelector('.t-affix')).toBeNull();
				expect(row.querySelector('.t-grip')).not.toBeNull();
				expect(row.querySelector('button[aria-label="Remove"]')).not.toBeNull();
			}
		});

		it('adds at the end with the focus in the name, and the new row has no amount', async () => {
			render({ ...nameOnly, rows: make(2) });
			add().click();
			flushSync();
			await new Promise((resolve) => setTimeout(resolve, 0));
			expect(rows()).toHaveLength(3);
			expect(rows()[2].querySelectorAll('input')).toHaveLength(1);
			expect(document.activeElement).toBe(rows()[2].querySelector('input'));
		});

		it('removes with onremove, orders with the keyboard and disables add at the max', () => {
			const handlers = render({ ...nameOnly, max: 3 });
			expect(add().disabled).toBe(true);
			rows()[1].querySelector<HTMLButtonElement>('button[aria-label="Remove"]')!.click();
			flushSync();
			expect(handlers.onremove).toHaveBeenCalledWith(expect.objectContaining({ id: 'r2' }), 1);
			expect(add().disabled).toBe(false);
			const grip = rows()[0].querySelector<HTMLElement>('.t-grip')!;
			key(grip, ' ');
			key(grip, 'ArrowDown');
			expect(names()).toEqual(['Option 3', 'Option 1']);
		});

		it('shows the error of the name under its row', () => {
			const withError = make(2).map((row, i) => (i === 0 ? { ...row, error: { field: 'name' as const, text: 'Name is required' } } : row));
			render({ ...nameOnly, rows: withError });
			expect(document.querySelector('.t-rep > .t-help--error')?.textContent).toContain('Name is required');
			expect(rows()[0].querySelector('input')?.getAttribute('aria-invalid')).toBe('true');
		});
	});
});

describe('EditableList in a form', () => {
	it('sends each field of each row with its name, in the order of the rows', () => {
		const form = document.body.appendChild(document.createElement('form'));
		cmp = mount(EditableList, {
			target: form,
			props: { rows: make(2), names: { name: 'option', amount: 'price' }, nameLabel: 'Name', amountLabel: 'Price', moveLabel: 'Move', removeLabel: 'Remove', addLabel: 'Add', help: 'Up to 12.', announce: () => '' } as never
		});
		flushSync();
		const data = new FormData(form);
		expect(data.getAll('option')).toEqual(['Option 1', 'Option 2']);
		expect(data.getAll('price')).toEqual(['0', '10']);
	});
});

describe('EditableList without rows', () => {
	it('shows its headers, one blank row ready to write and, under it, the add button', () => {
		render({ rows: [], headers: true });
		expect(document.querySelector('.t-rep-head')).not.toBeNull();
		expect(rows()).toHaveLength(1);
		expect(names()).toEqual(['']);
		expect(rows()[0].querySelector('.t-iconbtn--danger')).not.toBeNull();
		expect(document.querySelector('.t-rep')!.lastElementChild!.classList.contains('t-add')).toBe(true);
	});

	it('puts a new blank row when the last one is removed, never the headers or the add button alone', () => {
		const { onremove } = render({ rows: make(1), headers: true });
		rows()[0].querySelector<HTMLButtonElement>('.t-iconbtn--danger')!.click();
		flushSync();
		expect(onremove).toHaveBeenCalledOnce();
		expect(rows()).toHaveLength(1);
		expect(names()).toEqual(['']);
	});
});

describe('EditableList with headers', () => {
	it('names only the name when the list has no amount', () => {
		cmp = mount(Fixture, { target: document.body, props: { headers: '1', nameOnly: '1' } });
		flushSync();
		expect([...document.querySelectorAll('.t-rep-head > span:not(:empty)')].map((one) => one.textContent)).toEqual(['Name']);
	});
});

describe('EditableList with an error on a row', () => {
	it('turns its field red and says in one line which row and why', () => {
		const list = make(3);
		list[1] = { ...list[1], error: { field: 'amount', text: 'El monto no es un número' } } as never;
		render({ rows: list, errorLine: (position: number, text: string) => `Fila ${position}: ${text}` });
		const amount = rows()[1].querySelectorAll<HTMLInputElement>('input.t-input')[1];
		expect(amount.classList.contains('is-error')).toBe(true);
		const line = document.querySelector('.t-rep > .t-help--error')!;
		expect(line.textContent).toBe('Fila 2: El monto no es un número');
		expect(amount.getAttribute('aria-describedby')).toBe(line.id);
	});

	it('says only the text of the product without errorLine', () => {
		const list = make(2);
		list[0] = { ...list[0], error: { field: 'name', text: 'Falta el nombre' } } as never;
		render({ rows: list });
		expect(document.querySelector('.t-rep > .t-help--error')!.textContent).toBe('Falta el nombre');
	});
});

describe('EditableList with a name for its add button', () => {
	it('shows only the action and gives screen readers the name that says what it adds', () => {
		render({ addLabel: 'Add', addName: 'Add answer' });
		expect(add().textContent).toBe('Add');
		expect(add().getAttribute('aria-label')).toBe('Add answer');
	});
});

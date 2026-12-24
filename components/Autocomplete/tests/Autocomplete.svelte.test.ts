// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Field from '../../Field/Field.svelte';
import Autocomplete from '../Autocomplete.svelte';

let mounted: Record<string, unknown>[] = [];

afterEach(() => {
	for (const one of mounted) unmount(one);
	mounted = [];
	document.body.innerHTML = '';
});

const cities = ['Campeche', 'Ciudad de México', 'Comitán', 'Guadalajara', 'San Cristóbal de las Casas', 'San Juan Chamula', 'San Luis Potosí', 'San Miguel de Allende', 'Tuxtla Gutiérrez'].map((label) => ({ value: label.slice(0, 5).toLowerCase() + label.length, label }));
const valueOf = (label: string) => cities.find((one) => one.label === label)!.value;

/** A field that finds its options as a product writes it: its value is bound, and any prop can change afterwards. */
function draw(props: Record<string, unknown> = {}, component: unknown = Autocomplete, target: Element = document.body) {
	const state = $state<Record<string, unknown>>({
		id: 'city',
		label: 'Ciudad',
		options: cities,
		value: null,
		emptyLabel: (text: string) => `No hay ciudades con «${text}».`,
		countLabel: (count: number) => (count === 1 ? '1 ciudad' : `${count} ciudades`),
		clearLabel: 'Quitar la ciudad',
		...props
	});
	const bound = Object.fromEntries(Object.keys(state).map((key) => [key, undefined]));
	for (const key of Object.keys(bound)) Object.defineProperty(bound, key, { enumerable: true, get: () => state[key], set: (next) => (state[key] = next) });
	mounted.push(mount(component as never, { target, props: bound as never }));
	flushSync();
	return state;
}

const input = () => document.querySelector<HTMLInputElement>('#city')!;
const rows = () => [...document.querySelectorAll<HTMLElement>('.t-menu-wrap:not(.is-closed) [role="option"]')];
const names = () => rows().map((one) => one.textContent);
const isOpen = () => !!document.querySelector('.t-menu-wrap:not(.is-closed)');
const marks = () => rows().map((one) => one.querySelector('mark')?.textContent);

function press() {
	input().focus();
	input().click();
	flushSync();
}
function type(text: string) {
	input().focus();
	input().value = text;
	input().dispatchEvent(new InputEvent('input', { bubbles: true }));
	flushSync();
}
function pick(label: string) {
	rows().find((one) => one.textContent === label)!.click();
	flushSync();
}

const heard = () => document.querySelector('[role="status"].t-vh')!.textContent;
const none = () => document.querySelector('.t-menu-wrap:not(.is-closed) .t-autocomplete-none')?.textContent;
const eraser = () => document.querySelector<HTMLElement>('.t-fieldbtn:not(.is-out)');
const active = () => {
	const at = input().getAttribute('aria-activedescendant');
	const marked = rows().filter((one) => one.getAttribute('aria-selected') === 'true').map((one) => one.id);
	expect(marked).toEqual(at ? [at] : []);
	return at ? document.getElementById(at)!.textContent : undefined;
};
/** Presses a key in the field, and says whether the field took it. */
function key(name: string, more: KeyboardEventInit = {}) {
	const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...more });
	input().dispatchEvent(event);
	flushSync();
	return event.defaultPrevented;
}

describe('the options of an Autocomplete', () => {
	it('are all there when the field is pressed, in the order of the product, and not before', () => {
		draw();
		input().focus();
		flushSync();
		expect(isOpen()).toBe(false);
		expect(input().getAttribute('aria-expanded')).toBe('false');
		press();
		expect(names()).toEqual(cities.map((one) => one.label));
		expect(input().getAttribute('aria-expanded')).toBe('true');
		expect(document.getElementById(input().getAttribute('aria-controls')!)!.getAttribute('role')).toBe('listbox');
	});

	it.each([
		['mexico', ['Ciudad de México'], 'México'],
		['COMITÁN', ['Comitán'], 'Comitán'],
		['  san   j', ['San Juan Chamula'], 'San J'],
		['tu', ['Tuxtla Gutiérrez'], 'Tu']
	])('are the ones that have «%s», without looking at accents, case or spaces, with what matches marked', (text, found, matched) => {
		draw();
		type(text);
		expect(names()).toEqual(found);
		expect(marks()).toEqual([matched]);
	});

	it('are a list of the field for a screen reader: it is a combobox with a list of its same name', () => {
		draw();
		expect([input().getAttribute('role'), input().getAttribute('aria-autocomplete')]).toEqual(['combobox', 'list']);
		press();
		const list = document.querySelector('[role="listbox"]')!;
		expect(document.getElementById(list.getAttribute('aria-labelledby')!)!.textContent!.trim()).toBe('Ciudad');
		expect([...list.children].every((one) => one.getAttribute('role') === 'option')).toBe(true);
	});

	it('hand each focus and each click of the field to the product too', () => {
		const heard: string[] = [];
		draw({ onfocus: () => heard.push('focus'), onclick: () => heard.push('click') });
		press();
		expect([heard, isOpen()]).toEqual([['focus', 'click'], true]);
	});

	it('choose one with a press: the field says its name, the list goes and the focus stays', () => {
		const state = draw();
		type('san');
		expect(state.value).toBeNull();
		pick('San Luis Potosí');
		expect([state.value, input().value, isOpen()]).toEqual([valueOf('San Luis Potosí'), 'San Luis Potosí', false]);
		expect(document.activeElement).toBe(input());
		expect(input().hasAttribute('aria-controls')).toBe(false);
	});

	it('are all there again, with what is chosen selected to write over it, when the field that has one is pressed', () => {
		draw({ value: valueOf('Guadalajara') });
		expect(input().value).toBe('Guadalajara');
		press();
		expect(names()).toHaveLength(9);
		expect(marks()).toEqual(Array(9).fill(undefined));
		expect([input().selectionStart, input().selectionEnd]).toEqual([0, 'Guadalajara'.length]);
	});

	it('follow the product, which can change what is chosen and what there is', () => {
		const state = draw();
		type('san');
		state.value = valueOf('Comitán');
		flushSync();
		expect(input().value).toBe('Comitán');
		// One that is no longer offered keeps its name, which is still what is chosen
		state.options = cities.slice(0, 2);
		flushSync();
		expect(input().value).toBe('Comitán');
		state.value = null;
		flushSync();
		expect(input().value).toBe('');
	});

	it.each(['disabled', 'readonly'])('are not shown by a field that is %s', (prop) => {
		draw({ [prop]: true, value: valueOf('Comitán') });
		press();
		expect([isOpen(), input().value]).toEqual([false, 'Comitán']);
	});

	it('go with a field that is turned off while they show', () => {
		const state = draw({ disabled: false });
		press();
		state.disabled = true;
		flushSync();
		expect(isOpen()).toBe(false);
	});
});

describe('an Autocomplete with nothing that has what was typed', () => {
	it('says so in its list with the words of the product, and has no list of options', () => {
		draw();
		type(' xyz ');
		expect([names(), none()]).toEqual([[], 'No hay ciudades con «xyz».']);
		expect([input().getAttribute('aria-expanded'), input().hasAttribute('aria-controls'), input().hasAttribute('aria-activedescendant')]).toEqual(['false', false, false]);
		type('xyz');
		type('com');
		expect([names(), none()]).toEqual([['Comitán'], undefined]);
	});

	it('takes Enter, which chooses nothing and does not send its form', () => {
		const state = draw();
		type('xyz');
		expect(key('Enter')).toBe(true);
		expect([state.value, none(), input().value]).toEqual([null, 'No hay ciudades con «xyz».', 'xyz']);
	});

	it('tells a screen reader how many there are, or that there are none, only while the list shows', () => {
		draw();
		expect(heard()).toBe('');
		type('san');
		expect(heard()).toBe('4 ciudades');
		type('com');
		expect(heard()).toBe('1 ciudad');
		type('xyz');
		expect(heard()).toBe('No hay ciudades con «xyz».');
		key('Escape');
		expect(heard()).toBe('');
	});
});

describe('the keyboard of an Autocomplete', () => {
	it('opens the whole list with an arrow, goes round its options and chooses with Enter', () => {
		const state = draw();
		input().focus();
		expect(key('ArrowDown')).toBe(true);
		expect([names().length, active()]).toEqual([9, 'Campeche']);
		key('ArrowDown');
		expect(active()).toBe('Ciudad de México');
		key('ArrowUp');
		key('ArrowUp');
		expect(active()).toBe('Tuxtla Gutiérrez');
		key('ArrowDown');
		expect(active()).toBe('Campeche');
		expect(state.value).toBeNull();
		expect(key('Enter')).toBe(true);
		expect([state.value, input().value, isOpen()]).toEqual([valueOf('Campeche'), 'Campeche', false]);
	});

	it('goes from its end with the arrow up', () => {
		draw();
		input().focus();
		key('ArrowUp');
		expect(active()).toBe('Tuxtla Gutiérrez');
	});

	it('has the first option marked while a person types, so Enter chooses it', () => {
		const state = draw();
		type('san');
		expect(active()).toBe('San Cristóbal de las Casas');
		key('ArrowDown');
		expect(active()).toBe('San Juan Chamula');
		type('san l');
		expect(active()).toBe('San Luis Potosí');
		key('Enter');
		expect(state.value).toBe(valueOf('San Luis Potosí'));
	});

	it('opens at what is chosen, and marks nothing when the field has none', () => {
		draw({ value: valueOf('Guadalajara') });
		input().focus();
		key('ArrowDown');
		expect(active()).toBe('Guadalajara');
		key('ArrowDown');
		expect(active()).toBe('San Cristóbal de las Casas');
		document.body.innerHTML = '';
		draw();
		press();
		expect(active()).toBeUndefined();
	});

	it('closes only the list with Escape, and with Tab too, which chooses nothing', () => {
		const state = draw();
		const heard: string[] = [];
		const hear = (event: Event) => heard.push((event as KeyboardEvent).key);
		window.addEventListener('keydown', hear);
		type('san');
		expect(key('Escape')).toBe(true);
		expect([isOpen(), heard]).toEqual([false, []]);
		key('Escape');
		expect(heard).toEqual(['Escape']);
		type('san j');
		expect(key('Tab')).toBe(false);
		expect([isOpen(), state.value]).toEqual([false, null]);
		window.removeEventListener('keydown', hear);
	});

	it('marks the option under a mouse that moves, and none under a finger or a still mouse', () => {
		draw();
		press();
		const move = (at: number, pointerType: string, clientY: number) => {
			const event = new MouseEvent('pointermove', { bubbles: true, clientX: 40, clientY });
			Object.defineProperty(event, 'pointerType', { value: pointerType });
			rows()[at].dispatchEvent(event);
			flushSync();
		};
		move(1, 'touch', 60);
		move(2, 'touch', 100);
		expect(active()).toBeUndefined();
		move(2, 'mouse', 100);
		move(3, 'mouse', 100);
		expect(active()).toBeUndefined();
		move(3, 'mouse', 140);
		expect(active()).toBe('Guadalajara');
	});

	it('leaves the keys of the text to the text, and every one to an input method that is composing', () => {
		draw();
		type('san');
		for (const name of ['Home', 'End', 'ArrowLeft', 'ArrowRight']) expect(key(name)).toBe(false);
		expect(key('Enter', { isComposing: true })).toBe(false);
		expect(key('ArrowDown', { keyCode: 229 } as KeyboardEventInit)).toBe(false);
		expect([isOpen(), active()]).toEqual([true, 'San Cristóbal de las Casas']);
	});

	it('leaves Enter to its form with the list closed, and an arrow opens nothing in a field that only reads', () => {
		draw({ readonly: true });
		input().focus();
		expect(key('Enter')).toBe(false);
		key('ArrowDown');
		expect(isOpen()).toBe(false);
	});

	it('gives every key to the product too, after the field', () => {
		const seen: string[] = [];
		draw({ onkeydown: (event: KeyboardEvent) => seen.push(`${event.key} ${event.defaultPrevented}`) });
		type('san');
		key('ArrowDown');
		key('a');
		expect(seen).toEqual(['ArrowDown true', 'a false']);
	});
});

describe('leaving an Autocomplete', () => {
	function leave() {
		input().blur();
		flushSync();
	}

	it.each(['xyz', 'san', 'Guadalajar'])('with «%s» typed goes back to what was chosen', (text) => {
		const state = draw({ value: valueOf('Guadalajara') });
		type(text);
		leave();
		expect([input().value, state.value, isOpen()]).toEqual(['Guadalajara', valueOf('Guadalajara'), false]);
	});

	it('with a text that is no option and nothing chosen leaves the field empty', () => {
		const state = draw();
		type('xyz');
		leave();
		expect([input().value, state.value]).toEqual(['', null]);
	});

	it('with the whole name of an option chooses it, however it is written', () => {
		const state = draw({ value: valueOf('Guadalajara') });
		type(' ciudad de  mexico ');
		leave();
		expect([input().value, state.value]).toEqual(['Ciudad de México', valueOf('Ciudad de México')]);
	});

	it('with a name that two options share goes back too: nobody said which one', () => {
		const state = draw({ options: [{ value: 'a', label: 'Santiago' }, { value: 'b', label: 'Santiago' }, { value: 'c', label: 'Comitán' }], value: 'c' });
		type('santiago');
		leave();
		expect([input().value, state.value]).toEqual(['Comitán', 'c']);
	});

	it('with nothing typed leaves it with none, also with Enter', () => {
		const state = draw({ value: valueOf('Guadalajara') });
		type('');
		expect(names()).toHaveLength(9);
		leave();
		expect([input().value, state.value]).toEqual(['', null]);
		state.value = valueOf('Comitán');
		flushSync();
		type('');
		key('Enter');
		expect([input().value, state.value, isOpen()]).toEqual(['', null, false]);
	});

	it('takes what the browser writes on its own, as when it fills a form', () => {
		const state = draw();
		input().value = 'Comitán';
		input().dispatchEvent(new InputEvent('input', { bubbles: true }));
		flushSync();
		expect([state.value, isOpen()]).toEqual([valueOf('Comitán'), false]);
	});
});

describe('the button that empties an Autocomplete', () => {
	it('is there while the field says something, with the name the product gives it', () => {
		const state = draw();
		expect(eraser()).toBeNull();
		type('s');
		expect(eraser()!.getAttribute('aria-label')).toBe('Quitar la ciudad');
		type('');
		expect(eraser()).toBeNull();
		state.value = valueOf('Comitán');
		flushSync();
		expect(eraser()).not.toBeNull();
	});

	it('is not a stop of Tab: the field and it are one', () => {
		draw({ value: valueOf('Comitán') });
		expect(eraser()!.getAttribute('tabindex')).toBe('-1');
	});

	it('leaves it with none, with the whole list to choose from and the focus in the field', () => {
		const state = draw({ value: valueOf('Guadalajara') });
		type('san');
		key('ArrowDown');
		eraser()!.click();
		flushSync();
		expect([state.value, input().value, names().length, active()]).toEqual([null, '', 9, undefined]);
		expect(document.activeElement).toBe(input());
		expect(eraser()).toBeNull();
	});

	it.each(['disabled', 'readonly'])('is not in a field that is %s', (prop) => {
		draw({ value: valueOf('Comitán'), [prop]: true });
		expect(eraser()).toBeNull();
	});
});

describe('an Autocomplete whose options come from a server', () => {
	/** The options of a product that looks for them, which come when it says. */
	function search(props: Record<string, unknown> = {}) {
		const asked: string[] = [];
		const state = draw({ options: cities.slice(0, 2), searching: undefined, valueLabel: undefined, onsearch: (text: string) => asked.push(text), ...props });
		return { state, asked };
	}
	const give = (state: Record<string, unknown>, labels: string[], searching?: string) => {
		state.options = labels.map((label) => ({ value: label, label }));
		state.searching = searching;
		flushSync();
	};

	it('tells the product each text, once, and nothing before a person types', () => {
		const { asked } = search();
		press();
		expect(asked).toEqual([]);
		type('s');
		type('sa');
		type('sa ');
		key('ArrowDown');
		expect(asked).toEqual(['s', 'sa']);
	});

	it('shows what the product gives as it is, also what does not have the text', () => {
		const { state } = search();
		type('df');
		give(state, ['Ciudad de México', 'Durango']);
		expect(names()).toEqual(['Ciudad de México', 'Durango']);
		key('Enter');
		expect([state.value, input().value]).toEqual(['Ciudad de México', 'Ciudad de México']);
	});

	it('says that the product is looking while there is nothing to show, and that there is none only after', () => {
		const { state } = search();
		type('xyz');
		give(state, [], 'Buscando ciudades…');
		expect([names(), none(), heard()]).toEqual([[], 'Buscando ciudades…', 'Buscando ciudades…']);
		give(state, []);
		expect([none(), heard()]).toEqual(['No hay ciudades con «xyz».', 'No hay ciudades con «xyz».']);
	});

	it('keeps showing the options of before while the product looks, and Enter chooses none of them on its own', () => {
		const { state } = search();
		type('san');
		give(state, ['Campeche', 'Comitán'], 'Buscando ciudades…');
		expect([names(), active()]).toEqual([['Campeche', 'Comitán'], undefined]);
		key('Enter');
		expect([state.value, isOpen()]).toEqual([null, true]);
		give(state, ['San Juan Chamula']);
		expect(active()).toBe('San Juan Chamula');
	});

	it('keeps the name of what is chosen when a search leaves it out, and takes it from the product when it was never there', () => {
		const { state } = search({ value: 'far', valueLabel: 'Tuxtla Gutiérrez' });
		expect(input().value).toBe('Tuxtla Gutiérrez');
		type('com');
		give(state, ['Comitán']);
		pick('Comitán');
		give(state, ['Campeche']);
		expect(input().value).toBe('Comitán');
	});

	it('asks for everything again when the field is pressed after a search that was left', () => {
		const { asked } = search();
		type('san');
		input().blur();
		flushSync();
		expect(asked).toEqual(['san']);
		press();
		expect(asked).toEqual(['san', '']);
	});
});

describe('the name, the help and the answer of an Autocomplete', () => {
	const settings = { help: 'Donde entregas.', optional: 'opcional', error: 'Elige una ciudad.' };
	/** What the frame of a field draws around its control, without the ids of each one. */
	const frame = (target: Element) => {
		const copy = target.querySelector('.t-field')!.cloneNode(true) as Element;
		copy.querySelector('.t-label')!.nextElementSibling!.replaceWith('·');
		return copy.outerHTML.replace(/ (id|for)="[^"]*"/g, '').replace(/<!--.*?-->/g, '');
	};
	const answer = () => document.querySelector('.t-field [role="status"]:not(.t-vh)')!.textContent!.trim();
	const described = () => (input().getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean).map((id) => document.getElementById(id)!.textContent!.trim()).join(' ');
	async function leave() {
		input().focus();
		input().blur();
		await new Promise((done) => setTimeout(done));
		flushSync();
	}

	it.each([
		{ submitted: false },
		{ submitted: true },
		{ checking: 'Revisando…' },
		{ success: 'Llega mañana.' }
	])('are drawn as those of Field with %o', (more) => {
		const [mine, field] = [0, 1].map(() => document.body.appendChild(document.createElement('div')));
		draw({ ...settings, ...more }, Autocomplete, mine);
		draw({ ...settings, ...more, options: undefined, emptyLabel: undefined, countLabel: undefined }, Field, field);
		expect(frame(mine)).toBe(frame(field));
		const drawn = [mine, field].map((one) => one.querySelector('input')!.classList.value.split(' ').filter((name) => name !== 't-input'));
		expect(drawn[0]).toEqual(drawn[1]);
	});

	it('say the error after the field is left, in the place of the help, and mark the field', async () => {
		draw(settings);
		press();
		expect([answer(), described()]).toEqual(['Donde entregas.', 'Donde entregas.']);
		expect(input().hasAttribute('aria-invalid')).toBe(false);
		await leave();
		expect([answer(), described(), input().getAttribute('aria-invalid')]).toEqual(['Elige una ciudad.', 'Elige una ciudad.', 'true']);
		expect(input().classList.contains('is-error')).toBe(true);
	});

	it('go with what the product says of the field on its own', async () => {
		const note = document.body.appendChild(document.createElement('p'));
		note.id = 'note';
		note.textContent = 'Solo en México.';
		const state = draw({ ...settings, 'aria-describedby': 'note', 'aria-invalid': 'true' });
		expect([described(), input().getAttribute('aria-invalid')]).toEqual(['Donde entregas. Solo en México.', 'true']);
		state['aria-invalid'] = 'false';
		flushSync();
		expect(input().getAttribute('aria-invalid')).toBe('false');
		await leave();
		expect([described(), input().getAttribute('aria-invalid')]).toEqual(['Elige una ciudad. Solo en México.', 'true']);
	});

	it('tell the product too that the browser refuses the field', () => {
		let refused = 0;
		draw({ required: true, oninvalid: () => refused++ });
		expect(input().checkValidity()).toBe(false);
		expect(refused).toBe(1);
	});

	it('say the error when the form is sent, and start over when the product empties the field', async () => {
		const form = document.body.appendChild(document.createElement('form'));
		form.addEventListener('submit', (event) => event.preventDefault());
		const state = draw({ ...settings, value: valueOf('Comitán') }, Autocomplete, form);
		form.requestSubmit();
		flushSync();
		expect(answer()).toBe('Elige una ciudad.');
		state.value = null;
		flushSync();
		expect(answer()).toBe('Donde entregas.');
	});

	it('take what went well back when something else is typed or chosen', () => {
		draw({ value: valueOf('Comitán'), success: 'Llega mañana.' });
		expect(input().classList.contains('is-ok')).toBe(true);
		press();
		pick('Campeche');
		expect([answer(), input().classList.contains('is-ok')]).toEqual(['', false]);
	});
});

describe('what the form of an Autocomplete is sent with', () => {
	const form = (id = 'order') => {
		const one = document.body.appendChild(document.createElement('form'));
		one.id = id;
		return one;
	};
	const sent = (one: HTMLFormElement) => [...new FormData(one)];

	it('is the value of the option, not its name, and an empty one with none', () => {
		const order = form();
		const state = draw({ name: 'city' }, Autocomplete, order);
		expect(sent(order)).toEqual([['city', '']]);
		type('potosi');
		expect(sent(order)).toEqual([['city', '']]);
		key('Enter');
		expect(input().value).toBe('San Luis Potosí');
		expect(sent(order)).toEqual([['city', 'san l15']]);
		expect(state.value).toBe('san l15');
	});

	it('is nothing of a field that is off', () => {
		const order = form();
		const state = draw({ name: 'city', value: valueOf('Comitán'), disabled: true }, Autocomplete, order);
		expect(sent(order)).toEqual([]);
		state.disabled = false;
		flushSync();
		expect(sent(order)).toEqual([['city', valueOf('Comitán')]]);
	});

	it('goes with the form that the field names, out of it', () => {
		const [order, holder] = [form(), form('other')];
		draw({ name: 'city', value: valueOf('Comitán'), form: 'order' }, Autocomplete, holder);
		expect([sent(order), sent(holder)]).toEqual([[['city', valueOf('Comitán')]], []]);
		expect(input().form).toBe(order);
	});
});

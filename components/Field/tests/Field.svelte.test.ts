// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import { symbolMarkup, type Status } from '../../shared/status';
import Field from '../Field.svelte';

let mounted: Record<string, unknown> | undefined;

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

/** A field as a product writes it: its value is bound, and any prop can change afterwards. */
function draw(props: Record<string, unknown> = {}, target: Element = document.body) {
	const state = $state<Record<string, unknown>>({ label: 'Nombre', value: null, type: undefined, decimals: undefined, min: undefined, max: undefined, currency: undefined, action: undefined, help: undefined, error: undefined, checking: undefined, success: undefined, submitted: false, ...props });
	const bound = Object.fromEntries(Object.keys(state).map((key) => [key, undefined]));
	for (const key of Object.keys(bound)) Object.defineProperty(bound, key, { enumerable: true, get: () => state[key], set: (next) => (state[key] = next) });
	mounted = mount(Field as never, { target, props: bound as never });
	flushSync();
	return state;
}

const input = () => document.querySelector<HTMLInputElement>('input:not([type="hidden"])')!;
const status = () => document.querySelector<HTMLElement>('[role="status"]')!;
const text = (node: Element | null | undefined) => node?.textContent?.replace(/\s+/g, ' ').trim();
/** What a screen reader reads after the name of the field. */
const described = () => (input().getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean).map((id) => text(document.getElementById(id))).join(' ');

/** Writes at the end of the field, as the keys do: the browser asks first, and what is refused is not written. */
function type(...pieces: string[]) {
	input().focus();
	for (const data of pieces) {
		const inputType = data.length > 1 ? 'insertFromPaste' : 'insertText';
		if (!input().dispatchEvent(new InputEvent('beforeinput', { bubbles: true, cancelable: true, data, inputType }))) continue;
		input().value += data;
		input().dispatchEvent(new InputEvent('input', { bubbles: true, data, inputType }));
		flushSync();
	}
}

/** Leaves the whole field with another text, as selecting it all and writing over it. */
function write(all: string) {
	input().focus();
	input().value = '';
	input().dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
	flushSync();
	type(...all);
}

function leave() {
	input().focus();
	input().dispatchEvent(new Event('change', { bubbles: true }));
	input().blur();
	flushSync();
}

describe('Field', () => {
	it('carries its name, its help, whether it can be left empty and its count', () => {
		draw({ label: 'Apodo', help: 'Lo ven los demás.', optional: 'opcional', maxlength: 20, count: (written: number, max: number) => `${written} de ${max}` });
		expect(text(document.querySelector('.t-field > label.t-label'))).toBe('Apodo (opcional)');
		expect(input().labels![0]).toBe(document.querySelector('label'));
		expect(text(status())).toBe('Lo ven los demás.');
		expect(text(document.querySelector('.t-field-foot > .t-help'))).toBe('0 de 20');
		type(...'Anita');
		expect(text(document.querySelector('.t-field-foot > .t-help'))).toBe('5 de 20');
		expect(described()).toBe('Lo ven los demás. 5 de 20');
		expect(status().contains(document.querySelector('.t-field-foot > .t-help'))).toBe(false);
	});

	it('says nothing under it when it has nothing to say, and keeps the description of the product', () => {
		document.body.innerHTML = '<p id="mine">Mío</p>';
		draw({ 'aria-describedby': 'mine', id: 'own' });
		expect(document.querySelector('.t-help')).toBeNull();
		expect(described()).toBe('Mío');
		expect(document.querySelector('label')!.htmlFor).toBe('own');
	});

	it.each([
		['text', { type: 'text', inputMode: '' }, ''],
		['email', { type: 'email', inputMode: '' }, ''],
		['url', { type: 'url', inputMode: '' }, ''],
		['tel', { type: 'tel', inputMode: '' }, ''],
		['number', { type: 'text', inputMode: 'numeric' }, ''],
		['money', { type: 'text', inputMode: 'decimal' }, '$'],
		['percent', { type: 'text', inputMode: 'numeric' }, '%'],
		['password', { type: 'password', inputMode: '' }, ''],
		['search', { type: 'search', inputMode: '' }, 'icon']
	])('brings the keyboard and what goes inside of %s', (type, keyboard, inside) => {
		draw({ type });
		expect({ type: input().type, inputMode: input().getAttribute('inputmode') ?? '' }).toEqual(keyboard);
		const start = document.querySelector('.t-affix > :is(.pre, svg.t-ico)');
		const end = document.querySelector('.t-affix > .suf');
		expect([start?.matches('svg') ? 'icon' : text(start), text(end)].filter(Boolean).join()).toBe(inside);
	});

	it.each([
		['text', null],
		['email', 'email'],
		['url', 'url'],
		['tel', 'tel'],
		['number', 'off'],
		['money', 'off'],
		['percent', 'off'],
		['password', null],
		['search', 'off']
	])('asks the phone for what it has saved only where it helps, in %s, and the product can say another thing', (kind, filled) => {
		draw({ type: kind });
		expect(input().getAttribute('autocomplete')).toBe(filled);
		unmount(mounted!);
		draw({ type: kind, autocomplete: 'one-time-code' });
		expect(input().getAttribute('autocomplete')).toBe('one-time-code');
	});

	it('takes the decimal keyboard when a number has decimals, and the whole one for a currency that has none', () => {
		const state = draw({ type: 'number', decimals: 2 });
		expect(input().getAttribute('inputmode')).toBe('decimal');
		state.type = 'money';
		state.decimals = undefined;
		state.currency = 'JPY';
		flushSync();
		expect(input().getAttribute('inputmode')).toBe('numeric');
		expect(text(document.querySelector('.pre'))).toBe('¥');
	});

	it('writes the key of its currency at the end when there is more than one', () => {
		draw({ type: 'money', currency: 'USD', showCurrency: true });
		expect(text(document.querySelector('.pre'))).toBe('$');
		expect(text(document.querySelector('.suf'))).toBe('USD');
	});

	it('starts with an icon or a prefix, never both', () => {
		draw({ type: 'tel', prefix: '+52', icon: 'M0 0Z' });
		expect(text(document.querySelector('.t-affix > .pre'))).toBe('+52');
		expect(document.querySelector('.t-affix > svg')).toBeNull();
		unmount(mounted!);
		draw({ icon: 'M0 0Z' });
		expect(document.querySelector('.t-affix > svg.t-ico[aria-hidden="true"] > path')!.getAttribute('d')).toBe('M0 0Z');
	});

	it('ends in a unit or in one button of the product, never both', () => {
		const pressed: string[] = [];
		const state = draw({ suffix: 'kg' });
		expect(text(document.querySelector('.t-affix > .suf'))).toBe('kg');
		state.action = { icon: 'M0 0Z', label: 'Generar otro código', onclick: () => pressed.push('renew') };
		flushSync();
		expect(document.querySelector('.suf')).toBeNull();
		const buttons = document.querySelectorAll<HTMLButtonElement>('.t-affix--end > button.t-fieldbtn');
		expect([...buttons].map((one) => [one.type, one.getAttribute('aria-label')])).toEqual([['button', 'Generar otro código']]);
		buttons[0].click();
		expect(pressed).toEqual(['renew']);
	});

	it('calls the oninputcapture of the product and still takes what is written', () => {
		const oninputcapture = vi.fn();
		const state = draw({ type: 'money', oninputcapture });
		type('1250', 'a');
		expect(oninputcapture).toHaveBeenCalledTimes(1);
		expect(state.value).toBe(1250);
		// The piece still hears that this is a deletion, so it takes what is left of a number
		input().value = '125';
		input().dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
		flushSync();
		expect(oninputcapture).toHaveBeenCalledTimes(2);
		expect(state.value).toBe(125);
	});
});

describe('Field of a number, an amount or a percentage', () => {
	it.each(['number', 'money', 'percent'])('takes no letters while a %s is typed', (kind) => {
		const state = draw({ type: kind });
		type(...'1e2x');
		expect(input().value).toBe('12');
		expect(state.value).toBe(12);
	});

	it('puts back what was there when the browser writes letters without asking, as it does when it fills a form', async () => {
		const state = draw({ type: 'number' });
		type(...'12');
		input().value = '12 abc';
		input().dispatchEvent(new InputEvent('input', { bubbles: true }));
		await tick();
		expect(input().value).toBe('12');
		expect(state.value).toBe(12);
	});

	it('takes a pasted $1,250 with its sign, its commas and its key, and refuses a whole paste with other letters', () => {
		const state = draw({ type: 'money' });
		type('$1,250');
		expect(state.value).toBe(1250);
		write('');
		type('MXN 1,250.50 ');
		expect(state.value).toBe(1250.5);
		write('');
		type('12abc3');
		expect(input().value).toBe('');
		expect(state.value).toBeNull();
	});

	it('gives a number, a text in the other types and null when it is empty', () => {
		const amount = draw({ type: 'money' });
		type(...'80.5');
		expect(amount.value).toBe(80.5);
		write('');
		expect(amount.value).toBeNull();
		unmount(mounted!);
		const phone = draw({ type: 'tel' });
		type(...'55');
		expect(phone.value).toBe('55');
		write('');
		expect(phone.value).toBeNull();
	});

	it('never reads a typed comma as nothing: 12,50 is not 1250', () => {
		const state = draw({ type: 'money' });
		type(...'12,50');
		expect(state.value).toBeNull();
		write('12,500');
		expect(state.value).toBe(12500);
	});

	it('sends its number without its format, and what could not be read as it was written', () => {
		const form = document.body.appendChild(document.createElement('form'));
		draw({ type: 'money', name: 'amount' }, form);
		type('$1,250.5');
		expect(new FormData(form).getAll('amount')).toEqual(['1250.5']);
		write('1.2.3');
		expect(new FormData(form).getAll('amount')).toEqual(['1.2.3']);
	});

	it('shows the number the product puts, and is empty again when its form is reset', async () => {
		const form = document.body.appendChild(document.createElement('form'));
		const state = draw({ type: 'number', name: 'people' }, form);
		type(...'12');
		state.value = 7;
		flushSync();
		expect(input().value).toBe('7');
		form.reset();
		await new Promise((done) => setTimeout(done));
		flushSync();
		expect(input().value).toBe('');
		expect(state.value).toBeNull();
	});

	it.each([
		['number', '12500', '12,500'],
		['money', '1250.5', '1,250.50'],
		['percent', '1500', '1,500']
	])('writes the format of a %s on leaving, and never while it is typed', (kind, typed, written) => {
		draw({ type: kind });
		type(...typed);
		expect(input().value).toBe(typed);
		leave();
		expect(input().value).toBe(written);
		type('5');
		expect(input().value).toBe(`${written}5`);
	});

	it('reads the digits changed inside a format that is still there', () => {
		const state = draw({ type: 'number', value: 1250 });
		expect(input().value).toBe('1,250');
		input().focus();
		input().value = '1,25';
		input().dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
		flushSync();
		expect(state.value).toBe(125);
		leave();
		expect(input().value).toBe('125');
	});

	it('does not write the format when Enter confirms it, as the person is still in the field', () => {
		draw({ type: 'number' });
		type(...'12500');
		input().dispatchEvent(new Event('change', { bubbles: true }));
		flushSync();
		expect(input().value).toBe('12500');
	});

	it('shows a number of the product with all its decimals, without rounding it', () => {
		draw({ type: 'money', value: 1012.345 });
		expect(input().value).toBe('1,012.345');
	});
});

describe('Field with a number it cannot take', () => {
	const why = { format: 'Escribe una cantidad, como 1,250.00.', decimals: 'Usa hasta 2 decimales.', min: 'Lo menos es 10.', max: 'Lo más es 100.' };
	const invalidText = (reason: keyof typeof why) => why[reason];
	const wrong = () => ({ says: text(document.querySelector('.t-help--error')) ?? null, border: input().classList.contains('is-error'), invalid: input().getAttribute('aria-invalid') });
	const RIGHT = { says: null, border: false, invalid: null };

	it.each(['number', 'money', 'percent'])('says it when a %s has more decimals than it takes, and does not round', (kind) => {
		const state = draw({ type: kind, decimals: 2, invalidText });
		type(...'12.345');
		expect(wrong()).toEqual(RIGHT);
		leave();
		expect(wrong()).toEqual({ says: why.decimals, border: true, invalid: 'true' });
		expect(input().value).toBe('12.345');
		expect(state.value).toBe(12.345);
	});

	it.each(['number', 'money', 'percent'])('says it when a %s is under its min or over its max', (kind) => {
		const state = draw({ type: kind, min: 10, max: 100, invalidText });
		type(...'5');
		leave();
		expect(wrong().says).toBe(why.min);
		write('101');
		leave();
		expect(wrong().says).toBe(why.max);
		expect(state.value).toBe(101);
		write('100');
		leave();
		expect(wrong()).toEqual(RIGHT);
	});

	it('says it when it cannot be read, over the error of the product, and leaves it as it was written', () => {
		draw({ type: 'money', invalidText, error: 'Falta el monto.' });
		type(...'1.2.3');
		leave();
		expect(wrong().says).toBe(why.format);
		expect(input().value).toBe('1.2.3');
	});

	it('takes the error away as soon as it is corrected, and says no other until the field is left', () => {
		draw({ type: 'number', min: 10, invalidText });
		type(...'5');
		leave();
		type('0');
		expect(wrong()).toEqual(RIGHT);
		write('7');
		expect(wrong()).toEqual(RIGHT);
	});

	it('takes the minus sign only when its min is under zero', () => {
		const state = draw({ type: 'number' });
		type(...'-5');
		expect(state.value).toBe(5);
		unmount(mounted!);
		const cold = draw({ type: 'number', min: -20, invalidText });
		type(...'-5');
		expect(cold.value).toBe(-5);
		leave();
		expect(wrong()).toEqual(RIGHT);
	});
});

describe('the answer of a Field', () => {
	const answer = () => {
		const help = status().querySelector('.t-help');
		return help ? { says: text(help), tone: help.className.replace('t-help', '').trim(), symbol: help.querySelector('svg.t-ico[aria-hidden="true"]')?.innerHTML } : null;
	};
	/** The symbol of a status as the browser writes it. */
	const symbolOf = (one: Status) => {
		const drawn = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
		drawn.innerHTML = symbolMarkup(one);
		return drawn.innerHTML;
	};
	const send = (form: HTMLFormElement) => {
		form.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true }));
		flushSync();
	};

	it('says what is badly written on leaving, never while it is typed', () => {
		const state = draw({ type: 'email', error: 'Escribe un correo completo.' });
		type(...'ana@');
		expect(answer()).toBeNull();
		leave();
		expect(answer()!.says).toBe('Escribe un correo completo.');
		expect([input().classList.contains('is-error'), input().getAttribute('aria-invalid')]).toEqual([true, 'true']);
		state.error = undefined;
		flushSync();
		expect(answer()).toBeNull();
		expect(input().hasAttribute('aria-invalid')).toBe(false);
	});

	it('says it when its form is sent, and what a number has wrong too', () => {
		const form = document.body.appendChild(document.createElement('form'));
		draw({ type: 'email', error: 'Escribe un correo completo.' }, form);
		send(form);
		expect(answer()!.says).toBe('Escribe un correo completo.');
		unmount(mounted!);
		draw({ type: 'number', max: 10, invalidText: () => 'Lo más es 10.' }, form);
		type(...'11');
		send(form);
		expect(answer()!.says).toBe('Lo más es 10.');
	});

	it('says it when the browser does not send the form for this field', () => {
		draw({ type: 'email', error: 'Escribe un correo completo.' });
		input().dispatchEvent(new Event('invalid', { cancelable: true }));
		flushSync();
		expect(answer()!.says).toBe('Escribe un correo completo.');
	});

	it('says it with submitted, though nobody touched the field', () => {
		const state = draw({ error: 'Escribe tu nombre.' });
		expect(answer()).toBeNull();
		state.submitted = true;
		flushSync();
		expect(answer()!.says).toBe('Escribe tu nombre.');
		unmount(mounted!);
		draw({ type: 'number', value: 11, max: 10, invalidText: () => 'Lo más es 10.', submitted: true });
		expect(answer()!.says).toBe('Lo más es 10.');
	});

	it.each([
		['error', 'failed', 't-help--error'],
		['checking', 'running', 't-help--info'],
		['success', 'done', 't-help--success']
	] as const)('puts its %s in the place of the help, with the symbol and the tone of its status, where a screen reader hears it', (prop, one, tone) => {
		const state = draw({ help: 'Viene en tu invitación.', submitted: true });
		const region = status();
		state[prop] = 'La respuesta';
		flushSync();
		expect(answer()).toEqual({ says: 'La respuesta', tone, symbol: symbolOf(one) });
		expect(status()).toBe(region);
		expect(document.querySelectorAll('.t-help')).toHaveLength(1);
		expect(described()).toBe('La respuesta');
	});

	it('lets the error win, then what it checks and then the success', () => {
		const state = draw({ error: 'Mal', checking: 'Revisando…', success: 'Bien', submitted: true });
		expect(answer()!.says).toBe('Mal');
		state.error = undefined;
		flushSync();
		expect(answer()!.says).toBe('Revisando…');
		expect(input().classList.contains('is-ok')).toBe(false);
		state.checking = undefined;
		flushSync();
		expect(answer()!.says).toBe('Bien');
		expect(input().classList.contains('is-ok')).toBe(true);
	});

	it('drops the success when it is typed in again, until it is checked once more', () => {
		const state = draw({ help: 'Viene en tu invitación.', success: 'Tienes 10 %.' });
		expect(answer()!.says).toBe('Tienes 10 %.');
		type('X');
		expect(answer()!.says).toBe('Viene en tu invitación.');
		expect(input().classList.contains('is-ok')).toBe(false);
		state.checking = 'Revisando…';
		flushSync();
		state.checking = undefined;
		flushSync();
		expect(answer()!.says).toBe('Tienes 10 %.');
	});

	it('turns the symbol of what it checks, and no other', () => {
		const state = draw({ checking: 'Revisando…' });
		expect(status().querySelector('svg')!.classList.contains('t-ico--running')).toBe(true);
		state.checking = undefined;
		state.success = 'Bien';
		flushSync();
		expect(status().querySelector('svg')!.classList.contains('t-ico--running')).toBe(false);
	});
});

describe('the button a Field brings', () => {
	const button = () => document.querySelector<HTMLButtonElement>('.t-affix--end > button.t-fieldbtn')!;
	const away = () => button().classList.contains('is-out');

	it('clears a search, and is there only while it has text', () => {
		const heard: string[] = [];
		const state = draw({ type: 'search', oninput: (event: Event) => heard.push((event.currentTarget as HTMLInputElement).value) });
		expect(button().getAttribute('aria-label')).toBe('Borrar');
		expect(away()).toBe(true);
		type(...'mu');
		expect(away()).toBe(false);
		button().click();
		flushSync();
		expect([state.value, input().value, away()]).toEqual([null, '', true]);
		expect(document.activeElement).toBe(input());
		expect(heard).toEqual(['m', 'mu', '']);
	});

	it('does not clear a search that is off or only read', () => {
		draw({ type: 'search', value: 'mural', readonly: true });
		expect(away()).toBe(true);
	});

	/** The drawing that is seen: the other one waits in its place. */
	const eye = () => [...button().querySelectorAll('.t-swap > svg')].filter((one) => !one.classList.contains('is-out')).map((one) => one.innerHTML);

	it('shows and hides a password, draws what it will do and keeps the cursor in its place', () => {
		draw({ type: 'password', value: 'mural-2026' });
		expect(button().getAttribute('aria-label')).toBe('Mostrar');
		const show = eye();
		expect(show).toHaveLength(1);
		input().focus();
		input().setSelectionRange(2, 5);
		button().click();
		flushSync();
		expect([input().type, button().getAttribute('aria-label')]).toEqual(['text', 'Ocultar']);
		expect(eye()).toHaveLength(1);
		expect(eye()).not.toEqual(show);
		expect([input().selectionStart, input().selectionEnd]).toEqual([2, 5]);
		button().click();
		flushSync();
		expect([input().type, eye()]).toEqual(['password', show]);
	});

	it('hides the password again when its form is sent, or the product says so', () => {
		const form = document.body.appendChild(document.createElement('form'));
		const state = draw({ type: 'password', value: 'mural-2026' }, form);
		button().click();
		flushSync();
		form.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true }));
		flushSync();
		expect(input().type).toBe('password');
		button().click();
		flushSync();
		expect(input().type).toBe('text');
		state.submitted = true;
		flushSync();
		expect(input().type).toBe('password');
	});

	it('takes its names from the product', () => {
		draw({ type: 'password', showLabel: 'Mostrar NIP', hideLabel: 'Ocultar NIP' });
		expect(button().getAttribute('aria-label')).toBe('Mostrar NIP');
		unmount(mounted!);
		draw({ type: 'search', clearLabel: 'Quitar lo escrito' });
		expect(button().getAttribute('aria-label')).toBe('Quitar lo escrito');
	});
});

describe('Field with a value the product does not have yet, or empties', () => {
	it.each(['money', 'text', 'search'])('is empty with a bound value that is undefined, in %s', (kind) => {
		const state = draw({ type: kind, value: undefined });
		expect(input().value).toBe('');
		leave();
		expect(document.querySelector('.t-help--error')).toBeNull();
		type(...'12');
		expect(state.value).toBe(kind === 'money' ? 12 : '12');
	});
});

describe('Field reads a comma by where it came from, not by the keys it heard', () => {
	/** A change that comes with no `beforeinput`: an undo, the browser that fills a form, an extension. */
	const put = (all: string, inputType?: string) => {
		input().focus();
		input().value = all;
		input().dispatchEvent(inputType ? new InputEvent('input', { bubbles: true, inputType }) : new Event('input', { bubbles: true }));
		flushSync();
	};

	it.each([[undefined], ['historyUndo'], ['insertReplacementText']])('never reads 12,50 as 1250 when it arrives with no beforeinput (%s)', (inputType) => {
		const state = draw({ type: 'money', invalidText: (why: string) => why });
		put('12,50', inputType);
		expect(state.value).toBeNull();
		leave();
		expect([input().value, text(document.querySelector('.t-help--error'))]).toEqual(['12,50', 'format']);
	});

	it('does not take the comma of what the browser fills over a formatted number as one of its format', () => {
		const state = draw({ type: 'money', value: 1250 });
		put('1,25');
		expect(state.value).toBeNull();
	});

	it('forgives the commas of the format again once the one that was typed by mistake is deleted', () => {
		const state = draw({ type: 'money', value: 1250 });
		put('1,250', 'deleteContentBackward');
		type(',');
		expect(state.value).toBeNull();
		put('1,250', 'deleteContentBackward');
		put('1,25', 'deleteContentBackward');
		expect(state.value).toBe(125);
	});

	it('stays strict with the comma a person wrote, also where the format had one', () => {
		const state = draw({ type: 'money', value: 1250 });
		put('1', 'deleteContentBackward');
		type(...',25');
		expect(state.value).toBeNull();
	});
});

describe('Field that the product empties', () => {
	it('drops the text that could not be read, its error and what its form sends', () => {
		const form = document.body.appendChild(document.createElement('form'));
		const state = draw({ type: 'money', name: 'amount', invalidText: (why: string) => why }, form);
		type(...'12,50');
		leave();
		expect(text(document.querySelector('.t-help--error'))).toBe('format');
		state.value = undefined;
		flushSync();
		expect([input().value, document.querySelector('.t-help--error'), new FormData(form).get('amount')]).toEqual(['', null, '']);
	});

	it.each([['money', 80, null], ['text', 'Ana', null], ['text', 'Ana', '']])('is as if nobody had touched it: no error for what is missing, in %s', (kind, value, empty) => {
		const state = draw({ type: kind, value });
		state.error = 'Escribe este dato.';
		leave();
		expect(text(document.querySelector('.t-help--error'))).toBe('Escribe este dato.');
		state.value = empty;
		flushSync();
		expect(document.querySelector('.t-help--error')).toBeNull();
		input().focus();
		leave();
		expect(text(document.querySelector('.t-help--error'))).toBe('Escribe este dato.');
	});

	it('keeps saying what is missing when it is the person who empties it', () => {
		const state = draw({ type: 'text', value: 'Ana' });
		state.error = 'Escribe este dato.';
		leave();
		write('');
		expect(text(document.querySelector('.t-help--error'))).toBe('Escribe este dato.');
	});
});

describe('Field of a number that can be under zero', () => {
	it.each(['number', 'money', 'percent'])('leaves the whole keyboard, since the one of numbers of the iPhone has no minus sign, in %s', (kind) => {
		draw({ type: kind, min: -20 });
		expect(input().hasAttribute('inputmode')).toBe(false);
	});
});

describe('Field with more digits than a number keeps', () => {
	it.each([
		['99999999999999.99', 2, 'format'],
		['9007199254740991.4', 2, 'format'],
		['9007199254740993', 2, 'format'],
		['1.00000000000000001', 2, 'decimals'],
		['1.00000000000000001', 17, 'format']
	])('never changes nor rounds %s with %i decimals: it cannot be taken, for its %s', (written, decimals, why) => {
		const form = document.body.appendChild(document.createElement('form'));
		const state = draw({ type: 'number', name: 'n', decimals, invalidText: (reason: string) => reason }, form);
		type(...written);
		leave();
		expect([state.value, input().value, new FormData(form).get('n'), text(document.querySelector('.t-help--error'))]).toEqual([null, written, written, why]);
	});

	it.each([['9999999999999.99', 9999999999999.99], ['0.10', 0.1], ['007', 7], ['9007199254740991', 9007199254740991], ['.5', 0.5], ['12.500', 12.5]])('takes %s, which it keeps whole', (written, number) => {
		const state = draw({ type: 'number', decimals: 2, invalidText: (reason: string) => reason });
		type(...written);
		leave();
		expect([state.value, document.querySelector('.t-help--error')]).toEqual([number, null]);
	});
});

describe('Field with a number that is not one', () => {
	it.each([NaN, Infinity])('is empty with %s, sends nothing and can be typed in', (value) => {
		const form = document.body.appendChild(document.createElement('form'));
		const state = draw({ type: 'number', name: 'n', value }, form);
		expect([input().value, new FormData(form).get('n')]).toEqual(['', '']);
		type(...'12');
		expect([input().value, state.value]).toEqual(['12', 12]);
	});

	it('sends nothing when only spaces were written', () => {
		const form = document.body.appendChild(document.createElement('form'));
		draw({ type: 'number', name: 'n' }, form);
		type(' ', ' ');
		expect(new FormData(form).get('n')).toBe('');
	});
});

describe('the buttons of a Field are part of it', () => {
	const button = () => document.querySelector<HTMLButtonElement>('button.t-fieldbtn')!;
	const wrong = () => text(document.querySelector('.t-help--error'));
	const outside = () => {
		const other = document.body.appendChild(document.createElement('button'));
		other.focus();
		flushSync();
	};

	it.each([
		['password', {}],
		['text', { action: { icon: 'M0 0Z', label: 'Generar', onclick: () => {} } }]
	])('says no error while the focus goes from what is typed to its own button, and says it on leaving both, in %s', (kind, more) => {
		draw({ type: kind, error: 'Usa 8 caracteres.', ...more });
		type(...'mu');
		button().focus();
		button().click();
		flushSync();
		expect(wrong()).toBeUndefined();
		outside();
		expect(wrong()).toBe('Usa 8 caracteres.');
	});

	it('keeps the focus in the field while its button is pressed, also where a button takes no focus', () => {
		draw({ type: 'password' });
		input().focus();
		expect(button().dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))).toBe(false);
	});

	it('starts over when a search is cleared: its error goes with what was written', () => {
		draw({ type: 'search', error: 'Escribe 3 letras.' });
		type(...'mu');
		leave();
		expect(wrong()).toBe('Escribe 3 letras.');
		button().click();
		flushSync();
		expect(wrong()).toBeUndefined();
	});

	it('says the error when Enter confirms what is written', () => {
		draw({ type: 'number', max: 10, invalidText: () => 'Lo más es 10.' });
		type(...'11');
		input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
		flushSync();
		expect(wrong()).toBe('Lo más es 10.');
		expect(input().value).toBe('11');
	});
});

describe('Field of a form that is drawn after it', () => {
	it('says its error and hides its password when that form is sent, and starts over when it is reset', async () => {
		draw({ type: 'password', value: 'mural', form: 'late', error: 'Usa 8 caracteres.' });
		document.querySelector<HTMLButtonElement>('button.t-fieldbtn')!.click();
		flushSync();
		const form = document.createElement('form');
		form.id = 'late';
		document.body.append(form);
		form.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true }));
		flushSync();
		expect([input().type, text(document.querySelector('.t-help--error'))]).toEqual(['password', 'Usa 8 caracteres.']);
		form.dispatchEvent(new Event('reset', { bubbles: true }));
		// It waits to know that nobody stopped it
		await new Promise((done) => setTimeout(done, 5));
		flushSync();
		expect(document.querySelector('.t-help--error')).toBeNull();
	});

	it('does not answer to another form', () => {
		const other = document.body.appendChild(document.createElement('form'));
		draw({ error: 'Escribe tu nombre.' });
		other.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true }));
		flushSync();
		expect(document.querySelector('.t-help--error')).toBeNull();
	});
});

describe('Field of a number with maxlength', () => {
	it('counts what the person writes, without the commas of the format', () => {
		const state = draw({ type: 'number', maxlength: 5, count: (written: number, max: number) => `${written} de ${max}` });
		type(...'123456');
		expect(state.value).toBe(12345);
		leave();
		expect(input().value).toBe('12,345');
		expect(text(document.querySelector('.t-field-foot > .t-help'))).toBe('5 de 5');
		expect(input().hasAttribute('maxlength')).toBe(false);
		input().focus();
		input().value = '12,34';
		input().dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
		flushSync();
		type('9');
		expect(state.value).toBe(12349);
	});
});

describe('the eye of a password', () => {
	it('draws what it will do: an open eye while it is hidden, and a crossed one while it is seen', () => {
		draw({ type: 'password', value: 'mural' });
		/** How each drawing of Material Symbols starts: `visibility` and `visibility_off`. */
		const drawn = () => {
			const d = document.querySelector('.t-swap > svg:not(.is-out) > path')!.getAttribute('d')!;
			return d.startsWith('M607.5-372.5Q660-425') ? 'open' : d.startsWith('m644-428') ? 'crossed' : d;
		};
		expect([input().type, drawn()]).toEqual(['password', 'open']);
		document.querySelector<HTMLButtonElement>('.t-fieldbtn')!.click();
		flushSync();
		expect([input().type, drawn()]).toEqual(['text', 'crossed']);
	});
});

describe('Field tells a comma that was written from one of the format', () => {
	/** Changes the part from `from` to `to`, as the browser does: it asks, writes and leaves the cursor after what came in. */
	const put = (from: number, to: number, data: string, inputType: string) => {
		input().focus();
		input().setSelectionRange(from, to);
		input().dispatchEvent(new InputEvent('beforeinput', { bubbles: true, cancelable: true, data, inputType }));
		input().setRangeText(data, from, to, 'end');
		input().dispatchEvent(new InputEvent('input', { bubbles: true, data: inputType === 'insertFromPaste' ? null : data, inputType }));
		flushSync();
	};

	it.each([
		['12,500', 0, 6, '12,50', 'insertFromPaste'],
		['1,250', 0, 5, '1,25', 'insertFromPaste'],
		['1,250', 1, 5, ',5', 'insertFromPaste'],
		['12,500', 2, 6, ',5', 'insertCompositionText'],
		['1,250', 2, 5, '2,5', 'insertFromDrop']
	])('does not read a number in %s when what goes from %i to %i is %s (%s)', (was, from, to, data, inputType) => {
		const state = draw({ type: 'number', value: Number(was.replace(',', '')) });
		put(from, to, data, inputType);
		expect([input().value, state.value]).toEqual([was.slice(0, from) + data + was.slice(to), null]);
	});

	it('still forgives the commas of the format that are out of what changed', () => {
		const state = draw({ type: 'number', value: 1250000 });
		put(9, 9, '5', 'insertText');
		expect([input().value, state.value]).toEqual(['1,250,0005', 12500005]);
		put(2, 5, '7', 'insertFromPaste');
		expect([input().value, state.value]).toEqual(['1,7,0005', 170005]);
	});
});

describe('Field after an undo or a redo', () => {
	it.each(['historyUndo', 'historyRedo'])('reads the whole text as new (%s)', (inputType) => {
		const state = draw({ type: 'number', value: 12500 });
		input().focus();
		input().dispatchEvent(new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType }));
		input().value = '12,50';
		input().dispatchEvent(new InputEvent('input', { bubbles: true, inputType }));
		flushSync();
		expect(state.value).toBeNull();
	});
});

describe('Field with a group of thousands that starts with zero', () => {
	it.each(['0,250', '0,500', '00,250', '-0,500', '012,500'])('does not read %s, and says so', (written) => {
		const state = draw({ type: 'number', min: -1000, invalidText: (why: string) => why });
		type(...written);
		leave();
		expect([state.value, input().value, text(document.querySelector('.t-help--error'))]).toEqual([null, written, 'format']);
	});
});

describe('Field with spaces in a number', () => {
	it.each(['12 50', '$12 50', '12$50', '1,2 50', '1 25', '12.5 0'])('does not join the digits of %s', (written) => {
		const state = draw({ type: 'money' });
		type(written);
		expect(state.value).toBeNull();
	});

	it.each([['1 250', 1250], ['$ 1 250.50', 1250.5], ['  1250 ', 1250], ['1 250 000 MXN', 1250000], ['1\u00a0250', 1250], ['MXN$ 80', 80]])('reads %s', (written, number) => {
		const state = draw({ type: 'money' });
		type(written);
		expect(state.value).toBe(number);
	});

	it('forgives a space after the minus sign and the sign of the currency', () => {
		const state = draw({ type: 'money', min: -100 });
		type('- $ 50');
		expect(state.value).toBe(-50);
	});
});

describe('Field when the product has no words for what is wrong', () => {
	it.each([['no text', undefined], ['an empty text', () => ''], ['nothing', () => undefined]])('draws its error border (%s)', (_, invalidText) => {
		draw({ type: 'number', max: 10, invalidText });
		type(...'11');
		leave();
		expect([input().classList.contains('is-error'), input().getAttribute('aria-invalid'), input().validity.customError]).toEqual([true, 'true', true]);
	});
});

describe('Field that cannot be written in', () => {
	it.each(['disabled', 'readonly'])('says nothing of its number, also when its form is sent (%s)', (how) => {
		draw({ type: 'number', min: 10, value: 5, submitted: true, [how]: true });
		leave();
		expect(input().classList.contains('is-error')).toBe(false);
	});

	it('says nothing of its number inside a group that is disabled', () => {
		const form = document.body.appendChild(document.createElement('form'));
		const group = form.appendChild(document.createElement('fieldset'));
		group.disabled = true;
		draw({ type: 'number', min: 10, value: 5 }, group);
		form.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true }));
		flushSync();
		expect(input().classList.contains('is-error')).toBe(false);
	});
});

describe('Field in a form whose reset the product stops', () => {
	it('keeps its error, as its value stays', async () => {
		const form = document.body.appendChild(document.createElement('form'));
		draw({ type: 'number', max: 10, invalidText: () => 'Lo más es 10.' }, form);
		type(...'11');
		leave();
		form.addEventListener('reset', (event) => event.preventDefault());
		form.reset();
		await new Promise((done) => setTimeout(done, 5));
		flushSync();
		expect([input().value, text(document.querySelector('.t-help--error'))]).toEqual(['11', 'Lo más es 10.']);
	});
});

describe('Field with a number under zero that it would not let in', () => {
	it('lets it be deleted', () => {
		const state = draw({ type: 'number', value: -50 });
		input().focus();
		for (const rest of ['-5', '-', '']) {
			input().dispatchEvent(new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType: 'deleteContentBackward' }));
			input().value = rest;
			input().dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
			flushSync();
			expect([input().value, state.value]).toEqual([rest, rest === '-5' ? -5 : null]);
		}
	});
});

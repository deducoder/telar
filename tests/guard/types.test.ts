import { describe, expect, it } from 'vitest';
import removed from '../../check/removed.json';
import { codeErrors, stillTaken, typeErrors } from './types';
import { goneProps } from './removed';

describe('the props and the values that were removed', () => {
	const gone = goneProps(removed);

	it('are taken by no component any more: one that comes back is named here', () => {
		expect(gone).toEqual(expect.arrayContaining(['Card.end', 'OnThisPage.where', 'TextArea.invalid', 'RangeField.icon', 'RangeField.type.text', 'OptionGroup.kind.rows', 'RemovedPlace.shape.card', 'Notice.tone.ok', 'Toast.tone.error']));
		expect(stillTaken(gone)).toEqual([]);
	});

	it('are told apart from the ones that stay, in a component, in one of several forms and in the message of a Toast', () => {
		const stay = ['Card.title', 'Sheet.closeLabel', 'Sheet.header', 'RangeField.start', 'RangeField.type.money', 'Notice.tone.success', 'Toast.text', 'Toast.tone.danger'];
		expect(stillTaken(['Card.nothing', ...stay, 'Notice.tone.nothing', 'Toast.nothing'])).toEqual(stay);
	});
});

describe('the types of Sheet', () => {
	const zones = `label: '', header: text, children: text`;
	const drawn = `children: text, title: '', closeLabel: ''`;

	it('ask only for its name and its content with zones, or for the title and the close of the head that Telar draws', () => {
		const written = [`{ ${zones} }`, `{ ${zones}, open: true, size: 'full', footer: text, busy: true, backLabel: '', section: true, beforeclose: call, onclose: call }`, `{ ${drawn} }`, `{ ${drawn}, footer: text }`];
		const refused = [`{ header: text, children: text }`, `{ children: text, title: '' }`, `{ children: text, closeLabel: '' }`, `{ ${zones}, title: '' }`, `{ ${zones}, closeLabel: '' }`, `{ ${drawn}, header: text }`];
		const errors = typeErrors('Sheet', [...written, ...refused]);
		expect(written.filter((_, at) => errors[at].length)).toEqual([]);
		expect(refused.filter((_, at) => !errors[written.length + at].length)).toEqual([]);
	});

	it('take no longer the check, the question, the head action nor the subtitle, in either form', () => {
		const gone = [`subtitle: ''`, `doneLabel: ''`, `doneName: ''`, 'doneDisabled: true', 'onsubmit: call', `formaction: ''`, `formmethod: ''`, `headAction: { icon: '', label: '', onclick: call }`, 'dirty: true', `discardTitle: ''`, `discardMessage: ''`, `discardLabel: ''`, `keepLabel: ''`];
		const refused = gone.flatMap((one) => [`{ ${zones}, ${one} }`, `{ ${drawn}, ${one} }`]);
		const errors = typeErrors('Sheet', refused);
		expect(refused.filter((_, at) => !errors[at].length)).toEqual([]);
	});
});

describe('the types of SidePanel', () => {
	it('ask for its name and its content, take its zones, its width and `open`, and no longer anything of the fixed form', () => {
		const zones = `label: '', children: text`;
		const written = [`{ ${zones} }`, `{ ${zones}, open: true, width: 520, header: text, footer: text }`];
		const gone = [`title: ''`, `time: ''`, `optionsLabel: ''`, `viewLabel: ''`, `panelLabel: ''`, `closeLabel: ''`, 'status: text', 'actions: text', 'busy: true', `view: 'panel'`, `viewKey: ''`, `confirmation: { title: '', message: '', confirmLabel: '', cancelLabel: '' }`, 'onoptions: call', 'onview: call', 'onclose: call'];
		const refused = [`{ children: text }`, `{ label: '' }`, ...gone.map((one) => `{ ${zones}, ${one} }`), `{ ${zones}, title: '', optionsLabel: '', viewLabel: '', closeLabel: '' }`];
		const errors = typeErrors('SidePanel', [...written, ...refused]);
		expect(written.filter((_, at) => errors[at].length)).toEqual([]);
		expect(refused.filter((_, at) => !errors[written.length + at].length)).toEqual([]);
	});
});

describe('the types of Dialog', () => {
	it('ask for its name and its content, take its zones, and no longer anything of the question form', () => {
		const zones = `label: '', children: text`;
		const written = [`{ ${zones} }`, `{ ${zones}, open: true, role: 'alertdialog', width: 560, header: text, footer: text, beforeclose: call }`];
		const gone = [`title: ''`, `message: ''`, 'message: text', `confirmLabel: ''`, `cancelLabel: ''`, 'destructive: true', `id: ''`, `formaction: ''`, `formmethod: 'post'`, 'onconfirm: call', 'oncancel: call', 'internalQuestion: true'];
		const refused = [`{ children: text }`, `{ label: '' }`, ...gone.map((one) => `{ ${zones}, ${one} }`), `{ title: '', message: '', confirmLabel: '' }`];
		const errors = typeErrors('Dialog', [...written, ...refused]);
		expect(written.filter((_, at) => errors[at].length)).toEqual([]);
		expect(refused.filter((_, at) => !errors[written.length + at].length)).toEqual([]);
	});
});

describe('the types of HeadPill', () => {
	it('ask for its name and its content, and no longer take a list of actions', () => {
		const refused = [`{ children: text }`, `{ label: '' }`, `{ label: '', actions: [] }`, `{ label: '', children: text, actions: [] }`];
		const [written, ...errors] = typeErrors('HeadPill', [`{ label: '', children: text }`, ...refused]);
		expect(written).toEqual([]);
		expect(refused.filter((_, at) => !errors[at].length)).toEqual([]);
	});
});

describe('the types of the code a product copies', () => {
	const code = (inside: string) => `<script>\n  import Menu from '@deducoder/telar/components/Menu.svelte';\n</script>\n\n<Menu label="Uno" items={[]}>${inside}</Menu>`;

	it('take each named snippet of a component as the prop of its name, and only the rest of what is inside as its content', () => {
		const [named, unknown, loose] = codeErrors([code('\n\t{#snippet trigger()}Opciones{/snippet}\n'), code('{#snippet trigger()}a{/snippet}{#snippet foot()}b{/snippet}'), code('{#snippet trigger()}a{/snippet}<b>b</b>')]);
		expect(named).toEqual([]);
		expect(unknown.join()).toContain('foot');
		expect(loose.join()).toContain('children');
	});

	it('are read in each one of a list, with what it holds and a text with a value in it', () => {
		const chips = (props: string) => `<script>\n\timport Chip from '@deducoder/telar/components/Chip.svelte';\n\tlet tags = $state([{ name: 'Uno', count: 1 }]);\n\tconst seen = $derived(tags.filter((one) => one.count));\n</script>\n\n{#each seen as tag (tag.name)}<Chip ${props} />{/each}`;
		const [right, unknown, other] = codeErrors([chips('label={tag.name} removeLabel="Quitar {tag.name}" onremove={() => {}}'), chips('label={tag.title}'), chips('label={tag.name} count={tag.name}')]);
		expect(right).toEqual([]);
		expect(unknown.join()).toContain('title');
		expect(other.join()).toContain('number');
	});
});

describe('the types of IconButton', () => {
	it('ask for its name and its icon, and refuse one without its name', () => {
		const written = [`{ label: '', children: text }`, `{ label: '', children: text, variant: 'float', danger: true, large: true, busy: true, disabled: true, id: '', onclick: call }`, `{ label: '', children: text, href: '/', target: '_blank', rel: 'noopener' }`];
		const refused = [`{ children: text }`, `{ children: text, 'aria-label': '' }`, `{ label: '' }`, `{ label: '', children: text, variant: 'plain' }`, `{ label: '', children: text, class: 't-iconbtn' }`];
		const errors = typeErrors('IconButton', [...written, ...refused]);
		expect(written.filter((_, at) => errors[at].length)).toEqual([]);
		expect(refused.filter((_, at) => !errors[written.length + at].length)).toEqual([]);
	});
});

describe('the types of Tooltip', () => {
	it('take the text of what is inside, or the name of the button it draws, never the two', () => {
		const written = [`{ text: '', children: text }`, `{ label: '', children: text }`, `{ label: '', children: text, buttonClass: '', onclick: call, disabled: true }`];
		const refused = [`{ children: text }`, `{ text: '' }`, `{ text: '', label: '', children: text }`, `{ text: '', buttonClass: '', children: text }`, `{ text: '', onclick: call, children: text }`];
		const errors = typeErrors('Tooltip', [...written, ...refused]);
		expect(written.filter((_, at) => errors[at].length)).toEqual([]);
		expect(refused.filter((_, at) => !errors[written.length + at].length)).toEqual([]);
	});
});

describe('the types of Chip', () => {
	it('take what filters or what is removed, never the two', () => {
		const written = [`{ label: '' }`, `{ label: '', pressed: true, count: 0, size: 'small', disabled: true, start: text }`, `{ label: '', onremove: call, removeLabel: '' }`, `{ label: '', onremove: call, removeLabel: '', size: 'default', disabled: true, start: text }`];
		const refused = [`{}`, `{ pressed: true }`, `{ label: '', onremove: call }`, `{ label: '', removeLabel: '' }`, `{ label: '', pressed: true, onremove: call, removeLabel: '' }`, `{ label: '', count: 1, onremove: call, removeLabel: '' }`, `{ label: '', size: 'large' }`];
		const errors = typeErrors('Chip', [...written, ...refused]);
		expect(written.filter((_, at) => errors[at].length)).toEqual([]);
		expect(refused.filter((_, at) => !errors[written.length + at].length)).toEqual([]);
	});
});

describe('the types of Link', () => {
	it('ask for where it leads and what it says, and take what a link takes but its class', () => {
		const written = [`{ href: '', children: text }`, `{ href: '', children: text, target: '_blank', rel: 'noopener', download: true, inline: true, id: '', onclick: call }`];
		const refused = [`{ children: text }`, `{ href: '' }`, `{ href: '', children: text, class: 't-link' }`, `{ href: '', children: text, disabled: true }`];
		const errors = typeErrors('Link', [...written, ...refused]);
		expect(written.filter((_, at) => errors[at].length)).toEqual([]);
		expect(refused.filter((_, at) => !errors[written.length + at].length)).toEqual([]);
	});
});

describe('the types of Slider', () => {
	const range = `label: '', range: true, startLabel: '', endLabel: ''`;
	const errorsOf = (written: string[], refused: string[]) => {
		const errors = typeErrors('Slider', [...written, ...refused]);
		expect(written.filter((_, at) => errors[at].length)).toEqual([]);
		expect(refused.filter((_, at) => !errors[written.length + at].length)).toEqual([]);
	};

	it('take one value or a range, with a name for each of its ends, never the two', () => {
		errorsOf(
			[`{ label: '' }`, `{ label: '', value: 5, name: '', size: 'small', origin: 3, marks: true, min: 1, max: 10, step: 'any', type: 'money', decimals: 0, currency: 'USD', valuePlace: 'thumb', buttons: true, decreaseLabel: '', increaseLabel: '', valueText: (value) => String(value), help: '', error: '', disabled: true, onchange: (value) => void value }`, `{ label: '', values: [1, { value: 's', label: '' }], value: 's' }`, `{ ${range}, start: 1, end: 5, startName: '', endName: '', minGap: 2, separator: 'a', marks: [1, { value: 2, label: '' }], startText: '', endText: '', onchange: (start, end) => void [start, end] }`],
			[`{}`, `{ label: '', step: 'none' }`, `{ label: '', size: 'large' }`, `{ label: '', start: 1 }`, `{ label: '', minGap: 1 }`, `{ label: '', range: true }`, `{ ${range}, value: 1 }`, `{ ${range}, valuePlace: 'thumb' }`, `{ ${range}, buttons: true }`, `{ ${range}, origin: 1 }`, `{ ${range}, name: '' }`, `{ label: '', startName: '' }`]
		);
	});
});

describe('the types of AppBar', () => {
	it('ask for the title, and take the actions as a list or as the buttons of the product', () => {
		const written = [`{ title: '' }`, `{ title: '', subtitle: '', status: text, back: { href: '', label: '', name: '' }, actions: text }`, `{ title: '', actions: [{ label: '', icon: '', onclick: call }, { label: '', icon: '', href: '' }], moreLabel: '', actionsLabel: '' }`];
		const refused = ['{}', `{ title: '', back: { href: '' } }`, `{ title: '', back: { label: '' } }`, `{ title: '', status: '' }`, `{ title: '', actions: [{ label: '', onclick: call }] }`, `{ title: '', actions: [{ icon: '', onclick: call }] }`];
		const errors = typeErrors('AppBar', [...written, ...refused]);
		expect(written.filter((_, at) => errors[at].length)).toEqual([]);
		expect(refused.filter((_, at) => !errors[written.length + at].length)).toEqual([]);
	});
});

describe('the types of ActionBar', () => {
	it('ask for its actions, each one with its icon and its name, and for the name of the bar', () => {
		const action = `{ label: '', icon: '' }`;
		const written = [`{ actions: [${action}], label: '' }`, `{ actions: [{ label: '', icon: '', onclick: call, disabled: true }], label: '', open: true, moreLabel: '', scroller: undefined }`];
		const refused = [`{ actions: [${action}] }`, `{ label: '' }`, `{ actions: [{ label: '' }], label: '' }`, `{ actions: [{ icon: '' }], label: '' }`, `{ actions: [{ label: '', icon: '', href: '' }], label: '' }`];
		const errors = typeErrors('ActionBar', [...written, ...refused]);
		expect(written.filter((_, at) => errors[at].length)).toEqual([]);
		expect(refused.filter((_, at) => !errors[written.length + at].length)).toEqual([]);
	});
});

describe('the types of Table', () => {
	it('ask for its columns and for rows with their `id`, and know what each kind of column is', () => {
		const written = [`{ columns: [{ key: 'name', label: '' }], rows: [{ id: '1', name: '' }] }`, `{ kind: 'group', title: '', columns: [{ key: 'total', label: '', type: 'number', format: (value: number) => String(value) }], rows: [], total: { label: '', value: '' } }`, `{ columns: [], rows: [{ id: '1', path: '' }], href: (row) => row.path, onopen: call, current: '1', sort: { by: 'path', down: true }, selected: ['1'], texts: { chosen: (count) => String(count) }, loading: true, actions: [{ label: '', icon: '', onclick: call, disabled: true }] }`];
		const refused = [`{ columns: [] }`, `{ rows: [] }`, `{ columns: [{ label: '' }], rows: [] }`, `{ columns: [{ key: '', label: '', type: 'date' }], rows: [] }`, `{ columns: [], rows: [{ name: '' }] }`, `{ columns: [], rows: [], empty: 'Nada' }`, `{ columns: [], rows: [], kind: 'cards' }`, `{ columns: [], rows: [], total: '$420' }`, `{ columns: [], rows: [], sort: 'price' }`, `{ columns: [], rows: [], actions: [{ label: '' }] }`];
		const errors = typeErrors('Table', [...written, ...refused]);
		expect(written.filter((_, at) => errors[at].length)).toEqual([]);
		expect(refused.filter((_, at) => !errors[written.length + at].length)).toEqual([]);
	});
});

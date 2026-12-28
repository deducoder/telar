import { describe, expect, it } from 'vitest';
import { typeErrors } from './types';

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

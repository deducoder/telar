import { describe, expect, it } from 'vitest';
import { typeErrors } from './types';

/** A component with the zones of the product and a fixed form that leaves: what each one asks for, and what it takes from the other. */
interface Forms {
	component: string;
	/** What is enough with zones. */
	zones: string;
	/** What else it takes with zones. */
	more: string;
	/** The whole fixed form. */
	fixed: string;
	/** What the fixed form cannot go without, as it is written in `fixed`. */
	asked: string[];
	/** The names that only the fixed form has. */
	leaving: string[];
}

const forms: Forms[] = [
	{
		component: 'Sheet',
		zones: `label: '', header: text, children: text`,
		more: `open: true, size: 'full', footer: text, busy: true, backLabel: '', section: true, beforeclose: call, onclose: call`,
		fixed: `children: text, title: '', closeLabel: ''`,
		asked: [`title: ''`, `closeLabel: ''`],
		leaving: [`title: ''`, `closeLabel: ''`, `subtitle: ''`, `doneLabel: ''`, `doneName: ''`, 'doneDisabled: true', 'onsubmit: call', `formaction: ''`, `formmethod: ''`, `headAction: { icon: '', label: '', onclick: call }`, 'dirty: true', `discardTitle: ''`, `discardMessage: ''`, `discardLabel: ''`, `keepLabel: ''`]
	}
];

describe.each(forms)('the types of $component', ({ component, zones, more, fixed, asked, leaving }) => {
	it('ask only for its name and its content with zones, and tell what only the fixed form has', () => {
		const written = [`{ ${zones} }`, `{ ${zones}, ${more} }`, `{ ${fixed} }`, ...leaving.map((one) => `{ ${fixed.replace(`, ${one}`, '')}, ${one} }`)];
		const refused = [`{ ${zones.replace(`label: '', `, '')} }`, ...asked.map((one) => `{ ${fixed.replace(`, ${one}`, '')} }`), ...leaving.flatMap((one) => [`{ ${zones}, ${one} }`, `{ ${zones}, header: text, ${one} }`]), `{ ${fixed}, header: text }`];
		const errors = typeErrors(component, [...written, ...refused]);
		expect(written.filter((_, at) => errors[at].length)).toEqual([]);
		expect(refused.filter((_, at) => !errors[written.length + at].length)).toEqual([]);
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

describe('the types of HeadPill', () => {
	it('ask for its name and its content, and no longer take a list of actions', () => {
		const refused = [`{ children: text }`, `{ label: '' }`, `{ label: '', actions: [] }`, `{ label: '', children: text, actions: [] }`];
		const [written, ...errors] = typeErrors('HeadPill', [`{ label: '', children: text }`, ...refused]);
		expect(written).toEqual([]);
		expect(refused.filter((_, at) => !errors[at].length)).toEqual([]);
	});
});

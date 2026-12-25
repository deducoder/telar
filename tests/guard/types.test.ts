import { describe, expect, it } from 'vitest';
import { typeErrors } from './types';

/** A component with the zones of the product and a fixed form that leaves: what each one asks for, and what it takes from the other. */
interface Forms {
	component: string;
	/** What is enough with zones. */
	zones: string;
	/** The whole fixed form. */
	fixed: string;
	/** What the fixed form cannot go without, as it is written in `fixed`. */
	asked: string[];
	/** The names that only the fixed form has. */
	leaving: string[];
}

const forms: Forms[] = [
	{
		component: 'SidePanel',
		zones: `label: '', children: text`,
		fixed: `label: '', children: text, title: '', optionsLabel: '', viewLabel: '', closeLabel: ''`,
		asked: [`optionsLabel: ''`, `viewLabel: ''`, `closeLabel: ''`],
		leaving: [`time: ''`, `optionsLabel: ''`, `viewLabel: ''`, `panelLabel: ''`, `closeLabel: ''`, 'status: text', 'actions: text', 'busy: true', `view: 'panel'`, `viewKey: ''`, `confirmation: { title: '', message: '', confirmLabel: '', cancelLabel: '' }`, 'onoptions: call', 'onview: call', 'onclose: call']
	}
];

describe.each(forms)('the types of $component', ({ component, zones, fixed, asked, leaving }) => {
	it('ask only for its name and its content with zones, and tell what only the fixed form has', () => {
		const written = [`{ ${zones} }`, `{ ${zones}, open: true, width: 520, header: text, footer: text }`, `{ ${fixed} }`, ...leaving.map((one) => `{ ${fixed.replace(`, ${one}`, '')}, ${one} }`)];
		const refused = [...asked.map((one) => `{ ${fixed.replace(`, ${one}`, '')} }`), ...leaving.flatMap((one) => [`{ ${zones}, ${one} }`, `{ ${zones}, header: text, ${one} }`]), `{ ${fixed}, header: text }`];
		const errors = typeErrors(component, [...written, ...refused]);
		expect(written.filter((_, at) => errors[at].length)).toEqual([]);
		expect(refused.filter((_, at) => !errors[written.length + at].length)).toEqual([]);
	});
});

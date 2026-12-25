/** What a class of Telar belongs to, by the start of its name: the component that draws it. A class that is not here goes by its own family (`t-row`). */
const OWNERS: [prefix: string, component: string][] = [
	['t-code-input', 'CodeInput'],
	['t-code', 'CodeDisplay'],
	['t-badge', 'Badge'],
	['t-btn', 'Button'],
	['t-iconbtn', 'Button'],
	['t-card', 'Card'],
	['t-cardgrid', 'Card'],
	['t-check', 'Checkbox'],
	['t-checkline', 'Checkbox'],
	['t-contents', 'Contents'],
	['t-crumbs', 'Breadcrumbs'],
	['t-dialog', 'Dialog'],
	['t-fab', 'Fab'],
	['t-field', 'Field'],
	['t-fieldbtn', 'Field'],
	['t-help', 'Field'],
	['t-input', 'Field'],
	['t-label', 'Field'],
	['t-figs', 'Figures'],
	['t-notice', 'Notice'],
	['t-qrgrid', 'QrCode'],
	['t-qrtile', 'QrCode'],
	['t-removed', 'RemovedPlace'],
	['t-sheet', 'Sheet'],
	['t-stepper', 'Stepper'],
	['t-sumbar', 'SummaryBar'],
	['t-toast', 'Toast'],
	['t-week', 'WeekView']
];

/** The names of a state are drawn by `Badge`. */
const STATES = ['attention', 'running', 'waiting', 'paused'];

/**
 * What an item of the changelog is about: the first name of Telar it has between backticks. A prop is about its component (`Card.total`),
 * and a class about the component that draws it, or its own family when none does. An item that names none is about the whole package.
 */
export function subject(item: string): string {
	for (const [, name] of item.matchAll(/`([^`]+)`/g)) {
		if (name === 'telar-check') return name;
		if (STATES.includes(name)) return 'Badge';
		if (name.startsWith('--')) return 'tokens';
		const component = /^[A-Z][a-z]+(?:[A-Z][a-z]+)*(?=$|\.)/.exec(name)?.[0];
		if (component) return component;
		const family = /^t-[a-z]+(?:-input)?/.exec(name)?.[0];
		if (family) return OWNERS.find(([prefix]) => prefix === family)?.[1] ?? family;
	}
	return '';
}

/** Where a subject goes in its list: what is about the whole package, the components, the classes of none, the tokens and `telar-check`, each group from A to Z. */
const place = (of: string) => `${of === '' ? 0 : of === 'tokens' ? 3 : of === 'telar-check' ? 4 : of.startsWith('t-') ? 2 : 1} ${of}`;

export const compareSubjects = (a: string, b: string): number => {
	const [x, y] = [place(subject(a)), place(subject(b))];
	return x < y ? -1 : x > y ? 1 : 0;
};

/** The items that go before the one above them, each with both subjects. */
export const outOfOrder = (items: string[]): string[] =>
	items.flatMap((item, at) => (at > 0 && compareSubjects(items[at - 1], item) > 0 ? [`${subject(item) || 'the package'} goes before ${subject(items[at - 1])}: ${item}`] : []));

/** Whether a line tells something that is not installed: the manual, its playground, the repository or its tests. */
export const notInstalled = (line: string): boolean => /\bmanual (de|del) |\b(el|del|al) manual\b|playground|repositorio|\btests\/|galer[ií]a/i.test(line);

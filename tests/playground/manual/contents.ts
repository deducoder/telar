import type { PageSection } from '../../../components/OnThisPage/OnThisPage.svelte';

/** An address-safe name for a heading: lowercase, without accents, words joined by one dash. */
export const slug = (text: string): string =>
	text
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '') || 'section';

/** The address of a heading: the slug of its title, numbered while another one has it. */
export function headingId(title: string, taken: (id: string) => boolean): string {
	const base = slug(title);
	let id = base;
	for (let n = 2; taken(id); n++) id = `${base}-${n}`;
	return id;
}

/** Whether a heading belongs to an example (a state of a gallery, a demo of a page of components or its table of states, a frame in a mode of its own) and not to the page. */
const inExample = (heading: Element, root: Element): boolean => {
	const frame = heading.parentElement?.closest('[data-state], [data-theme], [data-demo], [data-stage]');
	return !!frame && root.contains(frame);
};

/**
 * The sections of a page, read from its own headings: the h2 are sections and the h3 sub-sections, in the order of the page. The list is never
 * written by hand, so a page that changes its headings changes its list. A heading with no `id` gets one made of its text (the same text, the
 * same id, with a number when a title repeats), which is what the jump and the address of a section name.
 */
export function readHeadings(root: HTMLElement): PageSection[] {
	const sections: PageSection[] = [];
	const taken = new Set<string>();
	for (const heading of root.querySelectorAll<HTMLElement>('h2, h3')) {
		// The link of a heading to itself (`a.anchor`) is not part of its title
		const clone = heading.cloneNode(true) as HTMLElement;
		clone.querySelectorAll('a.anchor').forEach((one) => one.remove());
		const title = (clone.textContent ?? '').replace(/\s+/g, ' ').trim();
		if (!title || inExample(heading, root)) continue;
		if (!heading.id) heading.id = headingId(title, (id) => taken.has(id) || !!document.getElementById(id));
		taken.add(heading.id);
		sections.push({ id: heading.id, title, ...(heading.tagName === 'H3' ? { sub: true } : {}) });
	}
	return sections;
}

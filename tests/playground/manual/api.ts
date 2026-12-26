import { sectionsOf } from '../../guard/readme-sections';

/** A table of the API of a component, or a paragraph that goes with it. The cells and the paragraph are HTML: their code is `<code>`. */
export type ApiBlock = { head: string[]; rows: string[][] } | { text: string };

/** One heading of the API of a component (`Props`, `Snippets` or `Events`) and what its README writes under it. */
export interface ApiPart {
	heading: string;
	blocks: ApiBlock[];
}

/** What a product writes to use a component. `Internal props` are not public, so the manual does not show them. */
const PUBLIC = ['Props', 'Snippets', 'Events'];

/** A text of a README as HTML: what is between backticks is code, and a pipe a table escapes is a pipe. */
const html = (text: string): string =>
	text
		.trim()
		.replaceAll('\\|', '|')
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replace(/`([^`]+)`/g, '<code>$1</code>');

const cellsOf = (line: string): string[] => line.split(/(?<!\\)\|/).slice(1, -1).map(html);

/** The API of a component, read from its README, which is its only source: the manual repeats no prop by hand. */
export function apiOf(readme: string): ApiPart[] {
	return sectionsOf(readme)
		.filter(({ heading }) => PUBLIC.includes(heading))
		.map(({ heading, text }) => ({
			heading,
			blocks: text.split(/\n{2,}/).map((block) => {
				if (!block.startsWith('|')) return { text: html(block) };
				const [head, , ...rows] = block.trim().split('\n');
				return { head: cellsOf(head), rows: rows.map(cellsOf) };
			})
		}));
}

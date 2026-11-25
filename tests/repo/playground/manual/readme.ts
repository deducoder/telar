import readme from '../../../../README.md?raw';

/** Over this many characters, the description of a piece stops at the end of its first sentence. */
export const LONG = 240;

/** The paragraphs of the section of a component in the README (`### Name`), without its code blocks. */
function paragraphs(name: string): string[] {
	const start = readme.split('\n').findIndex((line) => line === `### ${name}`);
	if (start < 0) return [];
	const lines = readme.split('\n').slice(start + 1);
	const end = lines.findIndex((line) => /^#{1,3} /.test(line));
	return (end < 0 ? lines : lines.slice(0, end))
		.join('\n')
		.replace(/```[\s\S]*?```/g, '')
		.split(/\n{2,}/)
		.map((paragraph) => paragraph.trim())
		.filter(Boolean);
}

/**
 * What the README says a piece is: the first paragraph of prose of its section, as it is written there, skipping the line that names
 * the texts the product passes. When it is long, it stops at the first full stop, never in the middle of a sentence. A piece with no
 * section of its own (those that are only CSS) has none.
 */
export function describePiece(name: string): string | undefined {
	const first = paragraphs(name).find((paragraph) => !/^Textos? del producto/.test(paragraph));
	if (!first) return undefined;
	if (first.length <= LONG) return first;
	const stop = first.search(/\.(\s|$)/);
	return stop < 0 ? first : first.slice(0, stop + 1);
}

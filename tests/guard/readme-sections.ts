/** The sections of a README, each with its heading and its text. */
export function sectionsOf(readme: string): { heading: string; text: string }[] {
	return readme
		.split(/^## /m)
		.slice(1)
		.map((part) => ({ heading: part.slice(0, part.indexOf('\n')), text: part.slice(part.indexOf('\n') + 1).trim() }));
}

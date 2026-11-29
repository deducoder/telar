// The reader of `CHANGELOG.md` for the manual. It knows what that file writes: its title, paragraphs, `## ` versions, their
// `### ` lists, items with one level under them, and `code` and links inside a line. Anything else fails, so the page never
// leaves out a line, or shows as written a bold, an image or an address between angles, without anyone seeing it. It also runs on the server (`sections.ts`).

export interface ChangeItem {
	text: string;
	/** What is told under it: how it was, how it is and what to check. */
	details: string[];
}

export interface ChangeVersion {
	title: string;
	lists: { title: string; items: ChangeItem[] }[];
}

export function parseChangelog(text: string): { intro: string[]; versions: ChangeVersion[] } {
	const intro: string[] = [];
	const versions: ChangeVersion[] = [];
	const [first, ...lines] = text.split('\n');
	if (first !== '# Changelog') throw new Error(`CHANGELOG.md starts with "# Changelog", not with "${first}"`);
	for (const line of lines) {
		if (!line.trim()) continue;
		if (/\*\*|!\[|<https?:/.test(line.replace(/``.+?``|`[^`]+`/g, ''))) throw new Error(`The manual does not know how to show this line of CHANGELOG.md: ${line}`);
		const version = versions.at(-1);
		const list = version?.lists.at(-1);
		const item = list?.items.at(-1);
		let found: RegExpExecArray | null;
		if ((found = /^## (.+)$/.exec(line))) versions.push({ title: found[1], lists: [] });
		else if (version && (found = /^### (.+)$/.exec(line))) version.lists.push({ title: found[1], items: [] });
		else if (list && (found = /^- (.+)$/.exec(line))) list.items.push({ text: found[1], details: [] });
		else if (item && (found = /^ {2}- (.+)$/.exec(line))) item.details.push(found[1]);
		else if (!version && /^[A-Za-zÁÉÍÓÚÑ¿`]/.test(line)) intro.push(line);
		else throw new Error(`The manual does not know how to show this line of CHANGELOG.md: ${line}`);
	}
	return { intro, versions };
}

export type Piece = { text: string; href?: string } | { code: string };

/** A line cut into its plain text, its code (between one or two backticks) and its links. */
export function inline(line: string): Piece[] {
	const marked = /``(.+?)``|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;
	const pieces: Piece[] = [];
	let from = 0;
	for (const found of line.matchAll(marked)) {
		if (found.index > from) pieces.push({ text: line.slice(from, found.index) });
		const [whole, double, single, label, href] = found;
		pieces.push(label ? { text: label, href } : { code: (double ?? single).trim() });
		from = found.index + whole.length;
	}
	if (from < line.length) pieces.push({ text: line.slice(from) });
	return pieces;
}

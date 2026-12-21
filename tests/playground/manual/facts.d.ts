declare module 'virtual:manual-facts' {
	/** What each page declares as `page`, by its path under `pages/` without the extension. */
	export const pages: Record<string, import('./pages').PageInfo>;
	/** What each piece declares as `piece`, by the name of its file. */
	export const pieces: Record<string, import('../PiecePage.svelte').Piece>;
	/** The sections of each page, by its path. */
	export const sections: Record<string, import('./sections').SectionFact[]>;
	/** The version of the package, which the manual shows. */
	export const version: string;
}

/** The groups of the menu, in its order: what a product uses, and then the documentation of the system. */
export type Group = 'Start' | 'Components' | 'Foundations';
export const groups: Group[] = ['Start', 'Components', 'Foundations'];

/** The families the pages of a group are read in, in the order of the menu: this is the only list of them. A page names its own in `family`. */
export const families: Record<Exclude<Group, 'Start'>, string[]> = {
	Components: ['Acciones y entrada', 'Contenido', 'Avisos', 'Superficies', 'Navegación', 'Estructura'],
	Foundations: ['Color', 'Tipografía', 'Forma y movimiento', 'Pantallas y accesibilidad', 'Contrato']
};

/** The page the manual opens with. */
export const home = 'start';

/** The sections that changed their name, by their page: the address each one had leads to the one it has now. */
export const renamedSections: Record<string, Record<string, string>> = { 'foundations/motion': { '#ya-esta': '#en-su-lugar' } };

/**
 * The address of a page of the manual: the links of the menu and of the pages are all made here. It carries the mode only while the
 * address of the view asked for one (`view`); otherwise the page opens in the saved choice or the system, as the person left it.
 */
export const address = (path: string, view?: 'light' | 'dark') => `?doc=${path}${view ? `&theme=${view}` : ''}`;

/** The groups of the menu, in the order the canvas gives them. */
export type Group = 'Start' | 'Foundations' | 'Components';
export const groups: Group[] = ['Start', 'Foundations', 'Components'];

/** The families the pages of a group are read in, in the order of the menu: this is the only list of them. A page names its own in `family`. */
export const families: Record<Exclude<Group, 'Start'>, string[]> = {
	Foundations: ['Color', 'Tipografía', 'Forma y movimiento', 'Pantallas y accesibilidad', 'Contrato'],
	Components: ['Acciones y entrada', 'Contenido', 'Capas y avisos', 'Estructura']
};

/** The page the manual opens with. */
export const home = 'start';

/**
 * The address of a page of the manual: the links of the menu and of the pages are all made here. It carries the mode only while the
 * address of the view asked for one (`view`); otherwise the page opens in the saved choice or the system, as the person left it.
 */
export const address = (path: string, view?: 'light' | 'dark') => `?doc=${path}${view ? `&theme=${view}` : ''}`;

/** The address of an example of a page of components on a screen of its own (`path` is the page, `id` the example): what the phone opens full screen. */
export const screenAddress = (path: string, id: string, view?: 'light' | 'dark') => `?screen=${path}/${id}${view ? `&theme=${view}` : ''}`;

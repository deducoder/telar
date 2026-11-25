/** The groups of the menu, in the order the canvas gives them. */
export type Group = 'Start' | 'Foundations' | 'Components';
export const groups: Group[] = ['Start', 'Foundations', 'Components'];

/** The page the manual opens with. */
export const home = 'start';

/** The address of a page of the manual: the links of the menu and of the pages are all made here. */
export const address = (path: string, mode: 'light' | 'dark') => `?doc=${path}&theme=${mode}`;

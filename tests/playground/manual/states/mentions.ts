const named = [
	'señalad[oa]s?', 'presionad[oa]s?', 'elegid[oa]s?', 'foco', 'esperando', 'apagad[oa]s?', 'revisando', 'comprobad[oa]s?', 'error(es)?',
	// The same, in other words
	'al (señalar|presionar)(l[oa]s?)?', 'mientras espera', 'desactivad[oa]s?', 'deshabilitad[oa]s?', 'hover', '(con el )?cursor encima', 'pasar el (cursor|puntero)'
];
/** Whether a text names a state of a piece as a person sees it: a page that does leads to the page of the states. To keep a finger on a link (`mantener presionado`) is not one. */
export const namesAState = (text: string) => new RegExp(`(?<![\\p{L}]|manten(er|iendo) )(${named.join('|')})(?![\\p{L}])`, 'iu').test(text);

import source from '../../../../tokens/tokens.json';

export type Mode = 'light' | 'dark';
export const modes: Mode[] = ['light', 'dark'];

/** How a person reads a mode on a page of the manual (the controls are in Spanish, as in the canvas). */

export type MotionToken = { name: string; value: string | number | Record<string, string>; usage?: string };

export type TextStyle = {
	name: string;
	family: string;
	fontSize: string;
	lineHeight: string;
	fontWeight: number;
	fontStyle?: string;
	letterSpacing?: string;
	fontVariantNumeric?: string;
	/** The size on a phone, `44/48`. */
	mobile?: string;
	/** The size on a computer, `32/40`. */
	desktop?: string;
};

/** What the manual reads of `tokens/tokens.json` for type, space, layout, radius and motion. */
export type FoundationTokens = {
	type: {
		families: { serif: string; sans: string; mono: string };
		roles: { 'font-title': string; 'font-text': string };
		interface: TextStyle[];
		editorial: TextStyle[];
		data: TextStyle[];
		readingMeasure: { characters: number; maxWidth: string };
		minSize: string;
	};
	radius: { name: string; value: string; usage?: string }[];
	size: { touchMin: string; control: { touch: string; mouse: string }; controlSmall: { touch: string; mouse: string }; controlBar: { touch: string; mouse: string } };
	spacing: { name: string; value: string }[];
	motion: {
		product: MotionToken[];
		editorial: MotionToken[];
		reduced: { move: string; duration: string };
		maxProduct: string;
	};
	layout: {
		baseline: string;
		alignment: string;
		breakpoints: { name: string; min?: string; max?: string; columns: number; margin: string; gutter: string; container: string; section: string; navigation: string }[];
		proximity: { inside: string; between: string; groups: string; titleToContent: string; sections: { mobile: string; tablet: string; desktop: string } };
	};
};

/** The tokens of the repository, read when the manual is built: a change in `tokens/tokens.json` is a change of every page that reads this. */
export const tokens = source as unknown as FoundationTokens;

/** A font token the manual lists: its name as a CSS variable, the font stack it holds and the family a person reads first. */
export interface Voice {
	token: string;
	value: string;
	/** `IBM Plex Serif`: the first family of the stack, without quotes. */
	name: string;
}

/** The first family of a font stack, as it is read: `"IBM Plex Serif", Georgia, serif` is `IBM Plex Serif`. */
export const familyName = (stack: string): string => stack.split(',')[0].trim().replace(/^"|"$/g, '');

const reference = (input: FoundationTokens, written: string): string => {
	const found = written.match(/^\{([a-z]+)\}$/);
	return found ? input.type.families[found[1] as 'serif' | 'sans' | 'mono'] : written;
};

/** The three voices of Typography: Voice (`--font-title`), Interface (`--font-text`) and Code (`--font-mono`), with the stack each one holds. */
export function voices(input: FoundationTokens): Voice[] {
	const stacks = [
		{ token: '--font-title', value: reference(input, input.type.roles['font-title']) },
		{ token: '--font-text', value: reference(input, input.type.roles['font-text']) },
		{ token: '--font-mono', value: input.type.families.mono }
	];
	return stacks.map((one) => ({ ...one, name: familyName(one.value) }));
}

const variables: Record<string, string> = { 'font-title': 'var(--font-title)', 'font-text': 'var(--font-text)', serif: 'var(--font-serif)', sans: 'var(--font-sans)', mono: 'var(--font-mono)' };

/** `28/36`: the size and the line height of a style as the canvas writes them. */
export const sizeOf = (style: Pick<TextStyle, 'fontSize' | 'lineHeight'>): string => `${parseFloat(style.fontSize)}/${parseFloat(style.lineHeight)}`;

/** The CSS a sample takes for a style: its font, its size and line height (the phone ones when `phone`), its weight and its spacing. */
export function sample(style: TextStyle, phone = false): Record<string, string> {
	const [size, line] = phone && style.mobile ? style.mobile.split('/').map((one) => `${one}px`) : [style.fontSize, style.lineHeight];
	return {
		'font-family': variables[style.family],
		'font-size': size,
		'line-height': line,
		'font-weight': String(style.fontWeight),
		'font-style': style.fontStyle ?? 'normal',
		'letter-spacing': style.letterSpacing ?? 'normal',
		'font-variant-numeric': style.fontVariantNumeric ?? 'normal'
	};
}

/** The scales of Type scale, in the order the canvas gives them. */
export const scales = (input: FoundationTokens): { name: 'interface' | 'editorial' | 'data'; styles: TextStyle[] }[] => [
	{ name: 'interface', styles: input.type.interface },
	{ name: 'editorial', styles: input.type.editorial },
	{ name: 'data', styles: input.type.data }
];

/** The widest a phone is, from the first breakpoint of Layout: the sizes of the editorial scale that have a phone size take it under this. */
export const phoneMax = (input: FoundationTokens): string => input.layout.breakpoints[0].max!;

export interface Step {
	/** `space-4`, as the CSS variable is named without its dashes. */
	name: string;
	/** `16px`, as the token holds it. */
	value: string;
	px: number;
}

/** The steps of the space scale, in the order of the tokens: a new step of `tokens.json` is a new row. */
export const steps = (input: FoundationTokens): Step[] => input.spacing.map((one) => ({ name: one.name, value: one.value, px: parseFloat(one.value) }));

export interface Radius {
	/** `radius-card`, as the CSS variable is named without its dashes. */
	name: string;
	/** `card`: what the canvas calls it next to the number. */
	short: string;
	value: string;
	px: number;
	usage: string;
}

/** The five radii of the tokens, from the roundest to the least round, as the tokens list them. */
export const radii = (input: FoundationTokens): Radius[] =>
	input.radius.map((one) => ({ name: one.name, short: one.name.replace(/^radius-/, ''), value: one.value, px: parseFloat(one.value), usage: one.usage ?? '' }));

/**
 * The radius of a piece inside another: the one outside minus the margin, so the two curves run parallel. When that is not in the scale it is
 * the nearest one above it (28 with a margin of 16 asks for 12, which does not exist, and takes 16). The pill is never a nested one.
 */
export function nested(input: FoundationTokens, outer: string, margin: number): Radius {
	const scale = radii(input).filter((one) => one.short !== 'pill');
	const from = scale.find((one) => one.name === outer);
	if (!from) throw new Error(`There is no radius ${outer}`);
	const wanted = from.px - margin;
	const found = scale.filter((one) => one.px >= wanted).sort((a, b) => a.px - b.px)[0];
	return found ?? scale.sort((a, b) => a.px - b.px)[0];
}

export interface Breakpoint {
	name: string;
	/** `< 600`, `600–1023` or `≥ 1024`, as the canvas writes the width. */
	range: string;
	min?: number;
	max?: number;
	columns: number;
	margin: number;
	gutter: number;
	/** The width of the container in pixels, or `undefined` when it takes the whole width. */
	container?: number;
	section: number;
	navigation: string;
}

/** The breakpoints of Layout in the order of the tokens, with their sizes as numbers. */
export const breakpoints = (input: FoundationTokens): Breakpoint[] =>
	input.layout.breakpoints.map((one) => {
		const min = one.min ? parseFloat(one.min) : undefined;
		const max = one.max ? parseFloat(one.max) : undefined;
		return {
			name: one.name,
			range: min === undefined ? `< ${max! + 1}` : max === undefined ? `≥ ${min}` : `${min}–${max}`,
			min,
			max,
			columns: one.columns,
			margin: parseFloat(one.margin),
			gutter: parseFloat(one.gutter),
			container: one.container.endsWith('px') ? parseFloat(one.container) : undefined,
			section: parseFloat(one.section),
			navigation: one.navigation
		};
	});

/** The breakpoint a width falls in. */
export const breakpointOf = (input: FoundationTokens, width: number): Breakpoint => {
	const all = breakpoints(input);
	return all.find((one) => (one.min === undefined || width >= one.min) && (one.max === undefined || width <= one.max)) ?? all[0];
};

/** The four jumps of proximity, in pixels: they never change with the width, except the one between sections. */
export const proximity = (input: FoundationTokens) => {
	const given = input.layout.proximity;
	return { inside: parseFloat(given.inside), between: parseFloat(given.between), groups: parseFloat(given.groups), titleToContent: parseFloat(given.titleToContent), sections: { mobile: parseFloat(given.sections.mobile), tablet: parseFloat(given.sections.tablet), desktop: parseFloat(given.sections.desktop) } };
};

/** A duration in milliseconds: `150ms` is 150 and `4s` is 4000. */
export const milliseconds = (value: string): number => (value.endsWith('ms') ? parseFloat(value) : parseFloat(value) * 1000);

export interface MotionRow {
	/** The CSS variable, `--ease-out`; the toast holds two (`--toast-info`, `--toast-error`) and is read as `toast`. */
	token: string;
	/** What the token holds, as the canvas reads it: `cubic-bezier(.32,.72,0,1)`, `150ms`, `4s · 5s`. */
	value: string;
	usage: string;
}

/** The tokens of one group of motion, product or editorial, in the order of `tokens.json`. */
export const motionRows = (input: FoundationTokens, group: 'product' | 'editorial'): MotionRow[] =>
	input.motion[group].map((one) => ({ token: typeof one.value === 'object' ? one.name : `--${one.name}`, value: typeof one.value === 'object' ? Object.values(one.value).join(' · ') : String(one.value), usage: one.usage ?? '' }));

const curveNames = ['ease-out', 'ease-fold', 'ease-in', 'spring'];
const durationNames = ['motion-fast', 'motion-base', 'motion-exit', 'motion-slide'];
const find = (input: FoundationTokens, name: string) => {
	const one = input.motion.product.find((token) => token.name === name);
	if (!one) throw new Error(`There is no motion token ${name}`);
	return one;
};

/** The four curves the canvas compares, with the value each holds. */
export const curves = (input: FoundationTokens) => curveNames.map((name) => ({ name, value: String(find(input, name).value) }));

/** The durations of the states, the entrances and the long trips, with their milliseconds. */
export const durations = (input: FoundationTokens) => durationNames.map((name) => ({ name, value: String(find(input, name).value), ms: milliseconds(String(find(input, name).value)) }));

/** What `prefers-reduced-motion` asks: the displacement goes to 0 and every duration to 120 ms, and the bounce goes away. */
export const reduced = (input: FoundationTokens) => ({ move: parseFloat(input.motion.reduced.move), ms: milliseconds(input.motion.reduced.duration) });

/** A shared moment of motion: what a piece does while a finger is on it, the same in every family. */
export type MotionMoment = 'Toque' | 'Arrastre';

/** A piece of Telar that moves: its name in the manual, the component or the class that draws it, and the moments it has. */
export type MotionPiece = { name: string; piece: string; moments: MotionMoment[]; note?: string };

/** A rule is a short title and its whole explanation, as every rule of the manual. */
export type MotionRule = [title: string, text: string];

/** The id of a family or a moment, which names its section and the figure that shows it. */
export type MotionKind = 'already-there' | 'appears' | 'transforms' | 'points' | 'waits' | 'touch' | 'drag';

/** A family of motion: how a piece appears. Each piece is in one family; its moments are told apart, once for all. */
export type MotionFamily = { id: MotionKind; name: string; what: string; rules: MotionRule[]; pieces: MotionPiece[] };

// The families and the moments decided for Telar (12 Motion): a family says how a piece enters and leaves, a moment what it does under a finger
export const motionFamilies: MotionFamily[] = [
	{
		id: 'already-there',
		name: 'En su lugar',
		what: 'No aparece: ya está en la pantalla. Solo se mueve en sus momentos de toque y de arrastre.',
		rules: [['Sin entrada ni salida', 'No tiene entrada ni salida propias: lo que hace lo dicen sus momentos.']],
		pieces: [
			{ name: 'Botón', piece: 'Button', moments: ['Toque'] },
			{ name: 'Botón de ícono', piece: 'IconButton', moments: ['Toque'] },
			{ name: 'Botón que copia', piece: 'CopyButton', moments: ['Toque'], note: 'Su ícono sigue el patrón Entrada y salida de una acción, y su texto solo se desvanece.' },
			{ name: 'Parte de arriba de una pantalla', piece: 'AppBar', moments: ['Toque'], note: 'Con `sticky`, al desplazar sus botones cambian de fondo y el título se desvanece hacia el centro. Si le hace falta lugar, la pastilla se junta en el menú.' },
			{ name: 'Campo', piece: 'Field', moments: ['Toque'], note: 'Su botón de borrar y su ojo siguen el patrón Entrada y salida de una acción; su ayuda y su error cambian sin animación.' },
			{ name: 'Calendario', piece: 'Calendar', moments: ['Toque'], note: 'Al ir a los años o a los meses cambia como las secciones de una hoja; a otro mes, solo se desplazan los días.' },
			{ name: 'Deslizador', piece: 'Slider', moments: ['Toque', 'Arrastre'], note: 'El círculo, el color de la barra y las marcas llegan juntos a cada salto. Al presionarlo, el círculo crece un poco.' },
			{ name: 'Filtro o etiqueta', piece: 'Chip', moments: ['Toque'], note: 'Al encenderlo, su palomita llega en el lugar que ya tenía y el texto se corre un poco: el ancho no cambia.' },
			{ name: 'Grupo de filtros o etiquetas', piece: 'ChipGroup', moments: ['Toque'], note: 'El que se quita se desvanece en su lugar y después los demás se deslizan para cerrar el hueco.' },
			{ name: 'Color de la marca', piece: 't-swatch', moments: ['Toque'] },
			{ name: 'Fila', piece: 't-row', moments: ['Toque'] },
			{ name: 'Tabla', piece: 'Table', moments: ['Toque'], note: 'Al ordenar, las filas cambian sin animación. En un teléfono, cuando su título se va con la lista, sus botones llegan arriba y `AppBar` les deja el lugar.' },
			{ name: 'Opción', piece: 't-choice', moments: ['Toque'] },
			{ name: 'Enlace', piece: 'Link', moments: ['Toque'] },
			{ name: 'Páginas de una lista', piece: 'Pagination', moments: ['Toque'], note: 'Sus números cambian de lugar de una página a otra, así que ninguna marca viaja entre ellos.' },
			{ name: 'Interruptor', piece: 't-switch', moments: ['Toque'] },
			{ name: 'Ruta de la página', piece: 'Breadcrumbs', moments: ['Toque'], note: 'Al cambiar de nivel va en dos tiempos: primero se desvanece lo que sale y después la ruta se desliza a su lugar con lo nuevo.' },
			{ name: 'Cambio de modo', piece: 'Theme', moments: ['Toque'], note: 'El ícono del botón sigue el patrón Entrada y salida de una acción, y la página se desvanece en 90 ms, como en el cambio de pestaña.' },
			{ name: 'Quitar deslizando', piece: 'SwipeRemove', moments: ['Toque', 'Arrastre'] },
			{ name: 'Ordenar', piece: 'Sortable', moments: ['Toque', 'Arrastre'] },
			{ name: 'Ordenar enlaces', piece: 'SortableLinks', moments: ['Toque', 'Arrastre'] },
			{ name: 'Recortar foto', piece: 'CropFrame', moments: ['Arrastre'] }
		]
	},
	{
		id: 'appears',
		name: 'Aparece',
		what: 'Aparece de la nada, aunque esté anclado como el menú a su botón: llega entero desde donde vive y se va por el mismo camino, más rápido.',
		rules: [
			['Entra frenando', 'Entra con `--ease-out` en `--motion-base`; lo que cruza la pantalla, como la hoja, en `--motion-slide`.'],
			['Llega 8 px desde lo que lo ancla', 'Se desplaza 8 px alejándose de lo que lo ancla, o desde su borde si vive pegado a uno.'],
			['Sale por donde entró', 'Sale por donde entró, acelerando y más rápido: `--motion-fast` con `--ease-in`, o `--motion-exit` si cruza la pantalla.'],
			['Sin rebote', 'Nunca rebota al aparecer, y lo que entra animado sale animado.']
		],
		pieces: [
			{ name: 'Menú', piece: 'Menu', moments: ['Toque'] },
			{ name: 'Caja de un botón', piece: 'Popover', moments: ['Toque'], note: 'Llega como un menú, con su flecha.' },
			{ name: 'Menú al mantener', piece: 'HoldMenu', moments: ['Toque'] },
			{ name: 'Fecha', piece: 'DatePicker', moments: ['Toque'], note: 'Su calendario llega como un menú.' },
			{ name: 'Hora', piece: 'TimePicker', moments: ['Toque', 'Arrastre'], note: 'Su panel llega como un menú. Sus columnas se deslizan con el desplazamiento del dispositivo, sin tokens.' },
			{ name: 'Lista de un campo', piece: 'Autocomplete', moments: ['Toque'], note: 'Llega como un menú. Cuando cambian sus opciones, la orilla de abajo va a su nuevo lugar en el tiempo de --motion-base; las opciones cambian sin animación.' },
			{ name: 'Lista de opciones', piece: 'Select', moments: ['Toque'], note: 'Llega como un menú. La del navegador, donde sale, se mueve como él la mueve.' },
			{ name: 'Diálogo', piece: 'Dialog', moments: ['Toque'] },
			{ name: 'Paleta de comandos', piece: 'CommandPalette', moments: ['Toque'] },
			{ name: 'Hoja', piece: 'Sheet', moments: ['Toque', 'Arrastre'], note: 'Sus secciones cambian con los patrones de abajo.' },
			{ name: 'Panel de escritorio', piece: 'Layer', moments: ['Toque'] },
			{ name: 'Barra de resumen', piece: 'SummaryBar', moments: ['Toque'] },
			{ name: 'Barra de acciones', piece: 'ActionBar', moments: ['Toque'], note: 'Con pestañas, primero se van ellas y luego llega la barra. Al bajar por la página se encoge y sus íconos se desvanecen.' },
			{ name: 'Campos que abre una opción', piece: 't-opens', moments: [] },
			{ name: 'Campos de una opción en su grupo', piece: 't-line-fields', moments: [], note: 'Primero se estira su lugar y luego aparecen; al cerrar, salen primero.' },
			{ name: 'Error de un interruptor', piece: 't-line-error', moments: [], note: 'Igual que los campos de una opción, bajando 4 px.' },
			{ name: 'Aviso de ayuda', piece: 'Tooltip', moments: [] },
			{ name: 'Regreso flotante', piece: 'ScrollBack', moments: ['Toque'] }
		]
	},
	{
		id: 'transforms',
		name: 'Se transforma',
		what: 'Nace de una pieza que se ve y es parte de ella: su forma crece desde ella con sus esquinas, como el aviso desde su ícono, y lo de adentro llega entero cuando el borde ya pasó.',
		rules: [
			['Crece desde su origen', 'La forma crece desde su origen con sus esquinas, nunca escalando.'],
			['Lo de adentro llega entero', 'Lo de adentro llega entero `--motion-stagger` después; nada se ve cortado por el borde.'],
			['Sale primero lo de adentro', 'Entra en `--motion-base` con `--ease-out`; sale primero lo de adentro y luego la forma, en `--motion-fast` con `--ease-in`.'],
			['Sin rebote ni texto escalado', 'Nunca rebota y nunca escala texto.']
		],
		pieces: [
			{ name: 'Aviso', piece: 'Toast', moments: ['Toque', 'Arrastre'] },
			{ name: 'Lugar de lo quitado', piece: 'RemovedPlace', moments: ['Toque'] },
			{ name: 'Sección que se pliega', piece: 'Disclosure', moments: ['Toque'] },
			{ name: 'Navegación lateral que se pliega', piece: 'SideNav', moments: ['Toque'] },
			{ name: 'Pasos de un proceso', piece: 'Steps', moments: [], note: 'Su símbolo sigue el patrón Entrada y salida de una acción; su línea se llena hacia el siguiente paso y, al terminar, el verde recorre los pasos en orden.' },
			{ name: 'Puntos de posición', piece: 'PageDots', moments: [] }
		]
	},
	{
		id: 'points',
		name: 'Señala',
		what: 'Ya está en la pantalla, pero tiene un momento propio: viaja a la nueva opción estirándose, con el borde de adelante primero, y llega con un rebote corto porque lo empujó tu toque.',
		rules: [['Se estira al viajar', 'El borde de adelante sale primero y el de atrás 60 ms después.'], ['Llega con el resorte', 'Llega con `--spring` en `--motion-slide`.'], ['Con menos movimiento, salta', 'Con movimiento reducido salta sin estirarse.']],
		pieces: [
			{ name: 'Pestañas', piece: 'TabBar', moments: ['Toque'] },
			{ name: 'Pestañas con contenido', piece: 'Tabs', moments: ['Toque'], note: 'Lo que se ve debajo sigue el patrón Cambio de contenido.' },
			{ name: 'Grupo de opciones', piece: 'OptionGroup', moments: ['Toque'] },
			{ name: 'Selector de enlaces', piece: 'LinkSelector', moments: ['Toque'] }
		]
	},
	{
		id: 'waits',
		name: 'Espera',
		what: 'Aparece mientras algo carga y se repite mientras dura.',
		rules: [['Solo mientras espera', 'Solo mientras dura la espera: el esqueleto late en `--motion-pulse`, el indicador da una vuelta en `--motion-spin` y la barra de un avance que no sabe cuánto falta cruza su pista en `--motion-pulse`.'], ['Con menos movimiento, quieto', 'Con movimiento reducido no se repite nada.']],
		pieces: [
			{ name: 'Esqueleto', piece: 'Skeleton', moments: [] },
			{ name: 'Indicador de carga', piece: 't-spin', moments: [] },
			{ name: 'Avance de un archivo', piece: 'FileUpload', moments: [], note: 'Su barra y su anillo avanzan con un recorte, sin cambiar de tamaño.' },
			{ name: 'Avance', piece: 'Progress', moments: [], note: 'Solo se repite mientras no se sabe cuánto falta. Cuando se sabe, su barra avanza con un recorte, sin cambiar de tamaño.' }
		]
	}
];

/** The shared moments, each with its rules, which hold the same in every family. */
export const motionMoments: { id: MotionKind; name: MotionMoment; what: string; rules: MotionRule[] }[] = [
	{
		id: 'touch',
		name: 'Toque',
		what: 'Mientras el dedo está encima. Le pasa a todo lo que se toca, de cualquier familia.',
		rules: [
			['Cambia su fondo', 'Cambia color o fondo en `--motion-fast` con `--ease-out`.'],
			['Se hunde al presionar', 'Todo botón, de cualquier nivel, y todo ícono que se presiona se hunde a `--press-scale` (0.97) y regresa sin rebote.'],
			['Filas y enlaces, solo color', 'Filas, opciones y enlaces solo cambian de color.']
		]
	},
	{
		id: 'drag',
		name: 'Arrastre',
		what: 'Mientras el dedo arrastra y cuando lo suelta. Le pasa a la pieza que se puede arrastrar, sea de la familia que sea: la hoja aparece, el aviso se transforma, la línea está en su lugar, y las tres se arrastran igual.',
		rules: [
			['Va con el dedo', 'Con el dedo abajo va 1:1 con él, sin transición.'],
			['Se resiste en el límite', 'Donde puede ir más allá se resiste a un cuarto; donde no tiene a dónde ir, no se mueve.'],
			['Al soltarla, el resorte', 'Al soltarla, si regresa o se queda, llega con `--spring` en `--motion-slide`; si se va, acelera, y su salida es la de su familia.'],
			['Lo demás le abre espacio', 'Lo que le abre espacio se mueve con `--ease-out` en `--motion-base`.'],
			['Solo rebota la posición', 'Solo rebota la posición, nunca el color, la opacidad ni el tamaño del texto. Es el único momento en que algo rebota al soltarse.']
		]
	}
];

/** The pieces that have a moment, in the order of their families. */
export const piecesWith = (moment: MotionMoment) => motionFamilies.flatMap((family) => family.pieces.filter((one) => one.moments.includes(moment)));

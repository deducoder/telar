/** The eight statuses and their symbols: one source for the Badge, the Notice, the Toast and the manual. The shape says the status and the tone reinforces it. */
export type Status = 'done' | 'running' | 'waiting' | 'scheduled' | 'paused' | 'failed' | 'attention' | 'disabled';
export type StatusTone = 'success' | 'info' | 'warning' | 'danger' | 'muted';

export interface Shape {
	tag: 'path' | 'circle' | 'rect';
	d?: string;
	cx?: number;
	cy?: number;
	r?: number;
	x?: number;
	y?: number;
	width?: number;
	height?: number;
	fill?: string;
	stroke?: string;
	'stroke-width'?: number;
	'stroke-opacity'?: number;
	'stroke-linecap'?: string;
}

export interface StatusSymbol {
	tone: StatusTone;
	viewBox: string;
	shapes: Shape[];
	/** What the symbol is, to tell it in the manual. */
	form: string;
	/** Whether it comes from Material Symbols (outlined) or is drawn with the same stroke. */
	source: 'material' | 'drawn';
}

const MATERIAL = '0 -960 960 960';
const DRAWN = '0 0 24 24';
// As large as the circles of Material Symbols: 20 of 24, its stroke included
const ring = (extra: Partial<Shape> = {}): Shape => ({ tag: 'circle', cx: 12, cy: 12, r: 9, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, ...extra });

export const STATUS_SYMBOLS: Record<Status, StatusSymbol> = {
	done: {
		tone: 'success',
		viewBox: MATERIAL,
		source: 'material',
		form: 'check_circle',
		shapes: [{ tag: 'path', d: 'm424-296 282-282-56-56-226 226-114-114-56 56 170 170Zm56 216q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z' }]
	},
	running: {
		tone: 'info',
		viewBox: DRAWN,
		source: 'drawn',
		form: 'anillo con arco y punto',
		shapes: [
			ring({ 'stroke-opacity': 0.3 }),
			{ tag: 'path', d: 'M12 3a9 9 0 0 1 9 9', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round' },
			{ tag: 'circle', cx: 12, cy: 12, r: 4, fill: 'currentColor' }
		]
	},
	waiting: { tone: 'muted', viewBox: DRAWN, source: 'drawn', form: 'anillo vacío', shapes: [ring()] },
	scheduled: {
		tone: 'muted',
		viewBox: MATERIAL,
		source: 'material',
		form: 'schedule',
		shapes: [{ tag: 'path', d: 'm612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-400Zm0 320q133 0 226.5-93.5T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 133 93.5 226.5T480-160Z' }]
	},
	paused: {
		tone: 'muted',
		viewBox: DRAWN,
		source: 'drawn',
		form: 'dos barras en anillo',
		shapes: [ring(), { tag: 'rect', x: 9, y: 8, width: 2, height: 8, fill: 'currentColor' }, { tag: 'rect', x: 13, y: 8, width: 2, height: 8, fill: 'currentColor' }]
	},
	failed: {
		tone: 'danger',
		viewBox: MATERIAL,
		source: 'material',
		form: 'cancel',
		shapes: [{ tag: 'path', d: 'm336-280 144-144 144 144 56-56-144-144 144-144-56-56-144 144-144-144-56 56 144 144-144 144 56 56ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z' }]
	},
	// Material Symbols calls `error` the circle with an exclamation mark and `cancel` the cross in a circle. They are only the names of
	// the drawings: in Telar the exclamation mark is always a warning, and the cross is the error (`failed`)
	attention: {
		tone: 'warning',
		viewBox: MATERIAL,
		source: 'material',
		form: 'error',
		shapes: [{ tag: 'path', d: 'M508.5-291.5Q520-303 520-320t-11.5-28.5Q497-360 480-360t-28.5 11.5Q440-337 440-320t11.5 28.5Q463-280 480-280t28.5-11.5ZM440-440h80v-240h-80v240Zm40 360q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z' }]
	},
	disabled: {
		tone: 'muted',
		viewBox: MATERIAL,
		source: 'material',
		form: 'block',
		shapes: [{ tag: 'path', d: 'M324-111.5Q251-143 197-197t-85.5-127Q80-397 80-480t31.5-156Q143-709 197-763t127-85.5Q397-880 480-880t156 31.5Q709-817 763-763t85.5 127Q880-563 880-480t-31.5 156Q817-251 763-197t-127 85.5Q563-80 480-80t-156-31.5ZM480-160q54 0 104-17.5t92-50.5L228-676q-33 42-50.5 92T160-480q0 134 93 227t227 93Zm252-124q33-42 50.5-92T800-480q0-134-93-227t-227-93q-54 0-104 17.5T284-732l448 448ZM480-480Z' }]
	}
};

/** The status whose symbol a message carries in each tone. `ok` and `error` are the names that success and danger had: they go in v0.16.0. `info` has a symbol of its own. */
export const TONE_STATUS = { success: 'done', warning: 'attention', danger: 'failed', ok: 'done', error: 'failed' } as const satisfies Record<string, Status>;

const attribute = ([name, value]: [string, string | number]) => ` ${name}="${value}"`;

/** The inside of the `svg` of a status: its shapes as markup. They are the constants above, never text of a person. */
export function symbolMarkup(status: Status): string {
	return STATUS_SYMBOLS[status].shapes
		.map(({ tag, ...attrs }) => `<${tag}${Object.entries(attrs as Record<string, string | number>).map(attribute).join('')}></${tag}>`)
		.join('');
}

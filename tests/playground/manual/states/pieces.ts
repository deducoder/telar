import type { States } from '../attempt';
import { stateNames, type StateName } from './states';

type Props = Record<string, unknown>;
/** How a piece is fixed in a state: with the class of the pointer or the keyboard, or with its props. */
export interface Fixed {
	held?: string;
	props?: Props;
}
type Has = Partial<Record<StateName, Fixed>>;

/** A piece as the page of the states draws it. */
export interface StatedPiece {
	/** The component it is, when Telar has one for it. */
	of?: string;
	name: string;
	/** The page that presents it. */
	path: string;
	/** Its example to try (`docs/<file>.svelte`), whose table of states says how each one is fixed; without it, `Drawn.svelte` draws it by its key. */
	file?: string;
	/** The column of that table it is drawn as. */
	form?: string;
	/** What it is drawn with besides that column. */
	props?: Props;
	/** It is a field, a bar or a row: its boxes are wider. */
	wide?: boolean;
	/** The states that no table says, besides rest. */
	also?: Has;
}

const touched: Has = { Señalado: { held: 'is-hover' }, Presionado: { held: 'is-active' }, Foco: { held: 'is-focus' } };
const chosen: Has = { Elegido: { props: { chosen: true } } };
const answered: Has = { Revisando: { props: { checking: 'Revisando…' } }, Comprobado: { props: { success: 'Se puede.' } }, Error: { props: { error: 'No se puede.' } } };
const off: Has = { Apagado: { props: { off: true } } };

/** Every piece that answers, by the family a person looks for it in. */
export const families: { name: string; pieces: Record<string, StatedPiece> }[] = [
	{
		name: 'Acciones',
		pieces: {
			button: { of: 'Button', name: 'Button', path: 'components/buttons', file: 'buttons/try-button', form: 'Tonal' },
			'button-filled': { of: 'Button', name: 'Button primario', path: 'components/buttons', file: 'buttons/try-button', form: 'Primaria' },
			'button-removes': { of: 'Button', name: 'Button que quita algo', path: 'components/buttons', file: 'buttons/try-button', form: 'Quita algo' },
			'icon-button': { of: 'IconButton', name: 'IconButton', path: 'components/icon-button', file: 'icon-button/try-icon-button', form: 'Tonal' },
			'icon-button-float': { of: 'IconButton', name: 'IconButton flotante', path: 'components/icon-button', file: 'icon-button/try-icon-button', form: 'Flotante' },
			'copy-button': { of: 'CopyButton', name: 'CopyButton', path: 'components/copy-button', file: 'copy-button/try-copy-button', form: 'Con texto', wide: true },
			link: { of: 'Link', name: 'Link', path: 'components/link', file: 'link/try-link', form: 'Suelto', wide: true },
			'link-inline': { of: 'Link', name: 'Link en un párrafo', path: 'components/link', file: 'link/try-link', form: 'En un párrafo', wide: true },
			'action-bar': { of: 'ActionBar', name: 'ActionBar', path: 'components/action-bar', file: 'action-bar/try-action-bar', form: 'Con tres acciones', wide: true }
		}
	},
	{
		name: 'Campos',
		pieces: {
			field: { of: 'Field', name: 'Field', path: 'components/field', file: 'field/try-field', form: 'Texto', wide: true },
			'text-area': { of: 'TextArea', name: 'TextArea', path: 'components/inputs', file: 'inputs/try-text-area', form: 'Con algo escrito', wide: true },
			'code-input': { of: 'CodeInput', name: 'CodeInput', path: 'components/inputs', wide: true, also: { Foco: { held: 'is-on' }, ...answered } },
			autocomplete: { of: 'Autocomplete', name: 'Autocomplete', path: 'components/autocomplete', file: 'autocomplete/try-autocomplete', form: 'Con una elegida', wide: true },
			select: { of: 'Select', name: 'Select', path: 'components/select', file: 'select/try-select', form: 'Campo', wide: true },
			'date-picker': { of: 'DatePicker', name: 'DatePicker', path: 'components/date-picker', file: 'date-picker/try-date-picker', form: 'Con una fecha', wide: true },
			day: { of: 'Calendar', name: 'Día del calendario', path: 'components/date-picker', also: { ...touched, ...chosen, ...off } },
			'time-picker': { of: 'TimePicker', name: 'TimePicker', path: 'components/time-picker', file: 'time-picker/try-time-picker', form: 'Con una hora', wide: true },
			'range-field': { of: 'RangeField', name: 'RangeField', path: 'components/range-field', file: 'range-field/try-range-field', form: 'Con un inicio y un fin', wide: true },
			stepper: {
				of: 'Stepper', name: 'Stepper',
				path: 'components/inputs',
				wide: true,
				also: { ...touched, ...off, ...answered }
			},
			slider: { of: 'Slider', name: 'Slider', path: 'components/slider', file: 'slider/try-slider', form: 'Normal', wide: true },
			'file-upload': { of: 'FileUpload', name: 'FileUpload', path: 'components/file-upload', file: 'file-upload/try-file-upload', form: 'Archivos', wide: true },
			'file-upload-photo': { of: 'FileUpload', name: 'FileUpload de una foto', path: 'components/file-upload', file: 'file-upload/try-file-upload', form: 'Una foto' }
		}
	},
	{
		name: 'Elegir',
		pieces: {
			checkbox: { of: 'Checkbox', name: 'Checkbox', path: 'components/checkbox', file: 'checkbox/try-checkbox', form: 'Sin marcar', props: { label: 'Avisarme' }, also: { Elegido: { props: { checked: true } } } },
			choice: { of: 'Choice', name: 'Choice', path: 'components/choice', file: 'choice/try-choice', form: 'Una', wide: true, also: { Elegido: { props: { choice: 'b' } } } },
			switch: { of: 'Switch', name: 'Switch', path: 'components/switch', file: 'switch/try-switch', form: 'Sin encender', wide: true, also: { Elegido: { props: { checked: true } } } },
			options: { of: 'OptionGroup', name: 'OptionGroup', path: 'components/selection', file: 'selection/try-option-group', form: 'Segmentado', wide: true, also: { Elegido: { props: { value: 'semana', name: undefined } } } },
			swatches: { of: 'OptionGroup', name: 'OptionGroup de muestras', path: 'components/selection', file: 'selection/try-option-group', form: 'Muestras', also: { Elegido: { props: { value: 'verde', name: undefined } } } },
			tiles: { of: 'OptionGroup', name: 'OptionGroup de mosaicos', path: 'components/selection', file: 'selection/try-option-group', form: 'Mosaicos', wide: true, also: { Elegido: { props: { value: 'sans', name: undefined } } } },
			days: { of: 'Days', name: 'Days', path: 'components/selection', also: { ...touched, ...chosen } },
			chip: { of: 'Chip', name: 'Chip', path: 'components/chip', file: 'chip/try-chip', form: 'Sin encender', also: { Elegido: { props: { pressed: true } } } },
			'chip-x': { of: 'Chip', name: 'Chip que se quita', path: 'components/chip', file: 'chip/try-chip', form: 'Se quita' }
		}
	},
	{
		name: 'Listas y menús',
		pieces: {
			list: { of: 'List', name: 'List', path: 'components/lists', file: 'lists/try-list', form: 'Abre algo', wide: true },
			card: { of: 'Card', name: 'Card que se abre', path: 'components/surfaces', file: 'surfaces/try-card', form: 'Abre su detalle', wide: true },
			table: { of: 'Table', name: 'Table', path: 'components/table', file: 'table/try-table', form: 'Cosas sueltas', wide: true },
			grip: { of: 'Grip', name: 'Asa de Sortable', path: 'components/lists', also: touched },
			'menu-option': { of: 'Menu', name: 'Opción de un Menu', path: 'components/menus-and-dialogs', wide: true, also: { ...touched, ...chosen, ...off } },
			'menu-removes': { of: 'Menu', name: 'Opción que borra', path: 'components/menus-and-dialogs', wide: true, also: { ...touched, ...off } },
			option: { of: 'Select', name: 'Opción de un Select', path: 'components/select', wide: true, also: { ...touched, Foco: { held: 'is-hover is-focus' }, ...chosen, ...off } },
			'option-found': { of: 'Autocomplete', name: 'Opción de Autocomplete', path: 'components/autocomplete', wide: true, also: { Señalado: { props: { chosen: true } }, Presionado: { held: 'is-active' } } },
			disclosure: { of: 'Disclosure', name: 'Disclosure', path: 'components/disclosure', file: 'disclosure/try-disclosure', form: 'Con cuántas hay', wide: true },
			'swipe-remove': { of: 'SwipeRemove', name: 'SwipeRemove', path: 'components/line-items', wide: true, also: touched },
			notice: { of: 'Notice', name: 'Notice que hace algo', path: 'components/feedback', file: 'feedback/try-notice', form: 'Con acción', wide: true, also: { Esperando: { props: { busy: true } } } }
		}
	},
	{
		name: 'Navegación',
		pieces: {
			'side-nav': { of: 'SideNav', name: 'SideNav', path: 'components/desktop', wide: true, also: { ...touched, ...chosen } },
			tabs: { of: 'Tabs', name: 'Tabs', path: 'components/tabs', wide: true, also: { ...touched, ...chosen } },
			'tab-bar': { of: 'TabBar', name: 'TabBar', path: 'components/navigation', wide: true, also: { ...touched, ...chosen } },
			breadcrumbs: { of: 'Breadcrumbs', name: 'Breadcrumbs', path: 'components/breadcrumbs', also: touched },
			pagination: { of: 'Pagination', name: 'Pagination', path: 'components/pagination', also: { ...touched, ...chosen, ...off } },
			footer: { name: 'Footer', path: 'components/footer', also: touched }
		}
	}
];
export const pieces: Record<string, StatedPiece> = Object.assign({}, ...families.map((family) => family.pieces));

/** What a table calls with the word of its piece. */
const ownNames: Record<string, StateName> = { Subiendo: 'Esperando', 'Una apagada': 'Apagado' };

/** The components that answer as a piece of the page, because it is what they are made of: `BottomAction` is a filled `Button`. */
export const within: Record<string, string[]> = {
	AddButton: ['button'],
	RemovedPlace: ['button'],
	Popover: ['button'],
	BottomAction: ['button-filled'],
	SummaryBar: ['button-filled'],
	AppBar: ['icon-button'],
	HeadPill: ['icon-button'],
	CodeBlock: ['icon-button'],
	CropFrame: ['icon-button'],
	CropLayer: ['icon-button'],
	ScrollBack: ['icon-button'],
	Dialog: ['icon-button'],
	Sheet: ['icon-button'],
	SidePanel: ['icon-button'],
	Toolbar: ['field', 'icon-button'],
	EditableList: ['field', 'icon-button', 'grip'],
	NumberPair: ['stepper'],
	Upload: ['file-upload-photo'],
	TimeColumns: ['day'],
	ChipGroup: ['chip'],
	WeekView: ['options', 'icon-button'],
	WideRows: ['table'],
	Board: ['options'],
	LinkSelector: ['tabs'],
	ListItem: ['list'],
	SortableLinks: ['list', 'grip'],
	Sortable: ['grip'],
	OptionalList: ['disclosure'],
	CommandPalette: ['menu-option'],
	HoldMenu: ['menu-option'],
	Contents: ['side-nav'],
	OnThisPage: ['side-nav'],
	DesktopShell: ['side-nav'],
	AppShell: ['tab-bar'],
	TabScreen: ['tab-bar']
};
/** The components that are only looked at, or that only hold others. */
export const still = ['Avatar', 'AvatarGroup', 'Badge', 'Divider', 'FieldFrame', 'Figures', 'FlowScreen', 'Identity', 'Layer', 'LazyImage', 'Meter', 'PageDots', 'Progress', 'QrCode', 'RangeBox', 'SearchShortcut', 'Skeleton', 'Steps', 'Theme', 'TimeLeft', 'Toast', 'Tooltip'];

/** The states of a piece, how each one is fixed and what is drawn at rest: from its table, when it has one. */
export function statesOf(piece: StatedPiece, table?: States): { has: Has; props: Props; control: string } {
	const form = table?.forms.find(({ name }) => name === piece.form);
	const rows = (table?.rows ?? []).filter(({ name }) => !form?.without?.includes(name)).map(({ name, held, props }) => [ownNames[name] ?? name, { held, props: typeof props === 'function' ? props(form!.props) : props }] as const);
	const has: Has = { Reposo: {}, ...Object.fromEntries(rows.filter(([name]) => stateNames.includes(name as StateName))), ...piece.also };
	return { has, props: { ...form?.props, ...piece.props }, control: table?.control ?? '[data-one]' };
}

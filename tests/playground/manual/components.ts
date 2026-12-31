/** A component board of the canvas and the page of the manual that shows it. The canvas is not in the repository, so its boards are listed here. */
export interface Board {
	/** The title of the board in the canvas: `02 Selection`. */
	board: string;
	/** The address of its page (`components/selection`). */
	path: string;
}

/** The boards of the canvas that hold components, in the order of the canvas. 10 Docs is the frame of the manual itself, whose pieces a product can use too. */
export const boards: Board[] = [
	{ board: '01 Buttons', path: 'components/buttons' },
	{ board: '02 Selection', path: 'components/selection' },
	{ board: '03 Inputs', path: 'components/inputs' },
	{ board: '04 Lists', path: 'components/lists' },
	{ board: '04b Line items', path: 'components/line-items' },
	{ board: '04c Disclosure', path: 'components/disclosure' },
	{ board: '04d Locked row', path: 'components/locked-row' },
	{ board: '05 Surfaces', path: 'components/surfaces' },
	{ board: '05b Sheets', path: 'components/sheets' },
	{ board: '06 Navigation', path: 'components/navigation' },
	{ board: '06b Footer', path: 'components/footer' },
	{ board: '07 Feedback', path: 'components/feedback' },
	{ board: '07c Toast', path: 'components/toast' },
	{ board: '08 Images', path: 'components/images' },
	{ board: '09 Desktop', path: 'components/desktop' },
	{ board: '10 Docs', path: 'components/on-this-page' }
];

/** The pages of components the canvas does not draw: their pieces name them as a board, and their page names none of the canvas. */
export const offCanvas: Board[] = [
	{ board: 'Command palette', path: 'components/command-palette' },
	{ board: 'Icon button', path: 'components/icon-button' },
	{ board: 'Copy button', path: 'components/copy-button' },
	{ board: 'Action bar', path: 'components/action-bar' },
	{ board: 'Link', path: 'components/link' },
	{ board: 'Field', path: 'components/field' },
	{ board: 'DatePicker', path: 'components/date-picker' },
	{ board: 'TimePicker', path: 'components/time-picker' },
	{ board: 'RangeField', path: 'components/range-field' },
	{ board: 'Slider', path: 'components/slider' },
	{ board: 'Autocomplete', path: 'components/autocomplete' },
	{ board: 'Chip', path: 'components/chip' },
	{ board: 'Table', path: 'components/table' },
	{ board: 'File upload', path: 'components/file-upload' },
	{ board: 'Avatar', path: 'components/avatar' },
	{ board: 'Figures', path: 'components/figures' },
	{ board: 'Badges', path: 'components/badges' },
	{ board: 'Page dots', path: 'components/page-dots' },
	{ board: 'Time left', path: 'components/time-left' },
	{ board: 'QR code', path: 'components/qr-code' },
	{ board: 'Menus', path: 'components/menus-and-dialogs' },
	{ board: 'Popover', path: 'components/popover' },
	{ board: 'Dialog', path: 'components/dialog' },
	{ board: 'Side panel', path: 'components/side-panel' },
	{ board: 'App bar', path: 'components/app-bar' },
	{ board: 'Tab screen', path: 'components/tab-screen' },
	{ board: 'Steps', path: 'components/steps' },
	{ board: 'Tabs', path: 'components/tabs' },
	{ board: 'Progress', path: 'components/progress' },
	{ board: 'Skeleton', path: 'components/skeleton' },
	{ board: 'Meter', path: 'components/meter' },
	{ board: 'Tooltip', path: 'components/tooltip' },
	{ board: 'Pagination', path: 'components/pagination' },
	{ board: 'Breadcrumbs', path: 'components/breadcrumbs' },
	{ board: 'Choice', path: 'components/choice' },
	{ board: 'Select', path: 'components/select' },
	{ board: 'Checkbox', path: 'components/checkbox' },
	{ board: 'Switch', path: 'components/switch' },
	{ board: 'Divider', path: 'components/divider' }
];

/** The boards of Foundations where the canvas draws a few pieces (the icon, the screens of a flow, the place of a detail): they have a page of their own in Foundations, not in Components. */
export const foundationBoards = ['13 Iconography', '15b Screen flows', '09b Detail sheet'];


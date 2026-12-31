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

/** The pages that are now in another place: the address each one had leads to the one it has now. */
export const movedPages: Record<string, string> = { 'components/detail-sheet': 'foundations/detail-sheet' };

/**
 * The sections that changed their name or are now a part of another, by the page they are or were in: the address each one had leads
 * to the one it has now, in the same page (`#section`) or in another (`page#section`).
 */
export const renamedSections: Record<string, Record<string, string>> = {
	'components/autocomplete': { '#autocomplete': '#try-it', '#demo-autocomplete': '#try-it', '#answers': '#states', '#demo-answers': '#states', '#autocomplete-props': '#props' },
	'components/buttons': {
		'#how-many': 'foundations/screens-and-order#how-many-buttons',
		'#create-in-the-header': 'foundations/screens-and-order#create-in-the-header',
		// What each of these drew is now an option of an example to try, or the table of states
		'#variants': '#try-it',
		'#demo-variants': '#try-it',
		'#demo-states': '#states',
		'#demo-sizes': '#sizes',
		'#demo-bottom-action-states': '#bottom-action',
		'#demo-bottom-action': '#bottom-action',
		'#bottom-action-quiet': '#bottom-action',
		'#demo-bottom-action-quiet': '#bottom-action',
		'#bottom-action-busy': '#bottom-action',
		'#demo-bottom-action-busy': '#bottom-action',
		'#bottom-action-disabled': '#bottom-action',
		'#demo-bottom-action-disabled': '#bottom-action',
		'#link': 'components/link#try-it',
		'#demo-link': 'components/link#try-it',
		'#link-held': 'components/link#when-it-is-held',
		'#demo-link-held': 'components/link#demo-when-it-is-held'
	},
	'components/copy-button': { '#copy-button': '#try-it', '#demo-copy-button': '#copy-and-paste', '#copy-button-props': '#props' },
	'components/disclosure': { '#disclosure': '#try-it', '#closed': '#states', '#demo-closed': '#states', '#open': '#states', '#demo-open': '#states', '#disclosure-props': '#props' },
	'components/breadcrumbs': { '#breadcrumbs-props': '#props' },
	'components/on-this-page': { '#demo-contents': '#contents' },
	'components/pagination': { '#pagination': '#try-it', '#demo-pagination': '#demo-under-a-list', '#pagination-props': '#props' },
	'components/tabs': { '#tabs': '#try-it', '#demo-tabs': '#demo-in-a-detail', '#tabs-props': '#props' },
	'components/steps': { '#steps-props': '#props' },
	// WideRows gave its place to Table
	'components/desktop': {
		'#toolbar-and-wide-rows': '#toolbar',
		'#demo-toolbar-and-wide-rows': '#demo-toolbar-and-table',
		'#try-wide-rows': 'components/table#try-it',
		'#demo-try-wide-rows': 'components/table#try-it',
		'#wide-rows-props': 'components/table#props'
	},
	'components/field': { '#field': '#try-it', '#demo-field': '#in-a-form', '#demo-types': '#types', '#field-props': '#props' },
	'components/inputs': {
		'#text-area': '#try-it',
		'#demo-text-area': '#try-it',
		'#number-range-and-upload': '#stepper',
		'#demo-number-range-and-upload': '#stepper',
		'#demo-editable-list-states': '#demo-try-editable-list',
		'#editable-list-states': '#demo-try-editable-list',
		'#demo-editable-list': '#demo-try-editable-list',
		'#demo-editable-list-error': '#demo-try-editable-list',
		'#editable-list-error': '#demo-try-editable-list',
		'#demo-editable-list-empty': '#demo-try-editable-list',
		'#editable-list-empty': '#demo-try-editable-list',
		// Upload gave its place to File upload, with the way to frame a photo
		'#upload': 'components/file-upload#try-it',
		'#demo-try-upload': 'components/file-upload#try-it',
		'#try-upload': 'components/file-upload#try-it',
		'#upload-menu': 'components/file-upload#profile-photo',
		'#demo-upload-menu': 'components/file-upload#profile-photo',
		'#upload-form': 'components/file-upload#in-a-form',
		'#demo-upload-form': 'components/file-upload#in-a-form',
		'#upload-form-photo': 'components/file-upload#profile-photo',
		'#demo-upload-form-photo': 'components/file-upload#profile-photo',
		'#upload-form-disabled': 'components/file-upload#states',
		'#demo-upload-form-disabled': 'components/file-upload#states',
		'#upload-crop': 'components/file-upload#framing-a-round-photo',
		'#demo-upload-crop': 'components/file-upload#framing-a-round-photo',
		'#demo-try-crop-frame': 'components/file-upload#framing-a-round-photo',
		'#try-crop-frame': 'components/file-upload#framing-a-round-photo',
		'#demo-code-field': '#demo-try-code-input'
	},
	'components/checkbox': { '#checkbox': '#try-it', '#demo-checkbox': '#try-it', '#checkbox-props': '#props' },
	'components/badges': { '#badge': '#try-it', '#demo-badge': '#try-it', '#badge-props': '#props' },
	'components/figures': { '#figures': '#try-it', '#demo-figures': '#try-it', '#long-values': '#in-a-card', '#demo-long-values': '#demo-in-a-card', '#change': '#over-a-list', '#demo-change': '#demo-over-a-list', '#figures-props': '#props' },
	'components/images': { '#demo-ratios': '#ratios', '#lazy-image-props': '#props' },
	'components/line-items': { '#line-items': '#try-it', '#line-items-rules': '#rules', '#swipe-remove-props': '#props' },
	'components/meter': { '#meter': '#try-it', '#meter-props': '#props' },
	'components/page-dots': { '#position-dots': '#try-it', '#page-dots-props': '#props' },
	'components/qr-code': { '#qr-code': '#try-it', '#demo-size': '#size', '#qr-code-props': '#props' },
	'components/time-left': { '#time-left': '#try-it', '#time-left-props': '#props' },
	'components/feedback': { '#notice': '#try-it', '#demo-empty-state': '#empty-state', '#demo-state-head': '#state-head', '#notice-props': '#props' },
	'components/progress': { '#progress': '#try-it', '#progress-props': '#props' },
	'components/toast': { '#toast': '#try-it', '#demo-toast': '#states', '#toast-props': '#props' },
	'components/switch': { '#switch': '#try-it', '#demo-switch': '#try-it', '#switch-props': '#props' },
	'components/choice': { '#one': '#try-it', '#demo-one': '#try-it', '#choice-props': '#props' },
	'components/selection': { '#demo-days-of-the-week': '#days-of-the-week' },
	'components/date-picker': { '#date-picker': '#try-it', '#demo-date-picker': '#try-it', '#error-and-optional': '#states', '#demo-error-and-optional': '#states', '#date-picker-props': '#props' },
	'components/lists': { '#link-row-states': '#states', '#demo-link-row-states': '#states' },
	'components/locked-row': {
		'#locked-row': '#try-it',
		'#demo-locked-row': '#try-it',
		'#locked-screen': 'foundations/screens-and-order#locked-row-in-a-screen',
		'#in-settings': 'foundations/screens-and-order#locked-row-in-a-screen'
	},
	// The Summary bar drew each of its states in an example of its own; without `demo-`, the address of one on a screen of its own
	'components/tab-screen': {
		'#tab-screen': '#try-it',
		'#demo-tab-screen-states': '#demo-tab-screen',
		'#tab-screen-props': '#props'
	},
	'components/navigation': {
		'#tab-bar': '#try-it',
		'#demo-link-selector': '#link-selector',
		// The head of a screen has a page of its own
		'#header-actions': 'components/app-bar#your-own-buttons',
		'#demo-header-pill': 'components/app-bar#try-it',
		'#header-pill': 'components/app-bar#try-it',
		'#demo-header-one': 'components/app-bar#try-it',
		'#header-one': 'components/app-bar#try-it',
		'#demo-header-open': 'components/app-bar#demo-your-own-buttons',
		'#header-open': 'components/app-bar#demo-your-own-buttons',
		'#demo-header-long': 'components/app-bar#with-a-long-title',
		'#header-long': 'components/app-bar#with-a-long-title',
		'#demo-summary-bar-2': '#demo-summary-bar',
		'#demo-summary-bar-3': '#demo-summary-bar-states',
		'#demo-summary-bar-4': '#demo-summary-bar-desktop',
		'#summary-bar-2': '#demo-summary-bar',
		'#summary-bar-3': '#demo-summary-bar-states',
		'#summary-bar-4': '#demo-summary-bar-desktop'
	},
	'components/command-palette': { '#how-to-use': '#try-it', '#command-palette-props': '#props' },
	'components/dialog': { '#dialog-props': '#props' },
	'components/menus-and-dialogs': { '#menu': '#try-it', '#demo-menu': '#try-it', '#menu-props': '#props' },
	'components/range-field': { '#range-field': '#try-it', '#demo-range-field': '#try-it', '#range-field-props': '#props' },
	'components/sheets': {
		'#sheet': '#try-it',
		'#demo-sheet': '#try-it',
		'#sheet-states': '#states',
		'#demo-save-photo-states': '#states',
		'#save-photo-states': '#states',
		'#sheet-rules': '#rules',
		'#sheet-props': '#props',
		'#a-row-opens-a-sheet': 'foundations/screens-and-order#a-row-opens-a-sheet',
		'#4-options-live-in-the-row': 'foundations/screens-and-order#options-live-in-the-row',
		'#where-each-action-goes': 'foundations/screens-and-order#where-each-action-goes',
		// The states of the sheet had a number in their title
		'#1-medium': '#medium',
		'#demo-1-medium': '#demo-medium',
		'#2-expanded': '#expanded',
		'#demo-2-expanded': '#demo-expanded',
		'#3-section': '#section',
		'#demo-3-section': '#demo-section'
	},
	'components/side-panel': { '#side-panel': '#try-it', '#side-panel-props': '#props' },
	'components/surfaces': { '#card': '#try-it', '#demo-card': '#try-it', '#card-props': '#props' },
	'components/time-picker': { '#time-picker': '#try-it', '#demo-time-picker': '#try-it', '#error-and-optional': '#states', '#demo-error-and-optional': '#states', '#time-picker-props': '#props' },
	'foundations/detail-sheet': {
		'#1-medium': '#states',
		'#2-long': '#states',
		'#3-busy': '#states',
		'#4-confirm-reject': '#states',
		'#5-decided': '#states',
		'#6-one-action': '#states',
		'#7-options-from-the-card': '#states'
	},
	'foundations/motion': { '#ya-esta': '#en-su-lugar' },
	'foundations/screen-flows': {
		'#with-subtitle': '#title-and-subtitle',
		'#title-only': '#title-and-subtitle',
		'#with-notice': '#title-and-subtitle',
		'#high-line-112': '#three-content-lines',
		'#middle-line-176': '#three-content-lines',
		'#low-line-240': '#three-content-lines',
		'#waiting': '#status-in-its-tone',
		'#needs-attention': '#status-in-its-tone',
		'#done': '#status-in-its-tone',
		'#failed': '#status-in-its-tone',
		'#terms-screen': '#legal-and-what-s-new',
		'#what-s-new-sheet': '#legal-and-what-s-new'
	}
};

/**
 * The address of a page of the manual: the links of the menu and of the pages are all made here. It carries the mode only while the
 * address of the view asked for one (`view`); otherwise the page opens in the saved choice or the system, as the person left it.
 */
export const address = (path: string, view?: 'light' | 'dark') => `?doc=${path}${view ? `&theme=${view}` : ''}`;

/** The address something of the manual has now, when the one given (`href`) is of a page or a section that moved; nothing when it did not. The rest of it, as the mode, stays. */
export function addressNow(href: string): string | undefined {
	const url = new URL(href);
	const doc = url.searchParams.get('doc') ?? home;
	const page = movedPages[doc] ?? doc;
	const section = renamedSections[page]?.[url.hash];
	if (page === doc && !section) return;
	const [path, hash] = (section ?? url.hash).split('#');
	url.searchParams.set('doc', path || page);
	// As `address` writes it, with the bar of the path as it is
	url.search = url.search.replaceAll('%2F', '/');
	url.hash = hash ?? '';
	return url.href;
}

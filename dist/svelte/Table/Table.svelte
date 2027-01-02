<script lang="ts" module>
	import type { Status } from '../shared/status';
	import type { Chosen, Filter } from './filter';

	export type { Filter } from './filter';

	/** What a cell of a `status` column holds: its symbol and tone come from `status`, and `label` is its name. */
	export interface CellStatus {
		status: Status;
		label: string;
	}

	export interface Column<R = any> {
		/** The property of each row that it shows. */
		key: string;
		/** Its header. */
		label: string;
		/** A `number` goes at the right. A `status` holds `{ status, label }`. */
		type?: 'text' | 'number' | 'status';
		/** How its value is written: `$1,450`. The rows are sorted by the value, not by this text. */
		format?: (value: any, row: R) => string;
	}

	/** By the `key` of which column, and whether from the last one to the first. */
	export interface Sort {
		by: string;
		down?: boolean;
	}

	/** What it says by itself. */
	export interface Texts {
		/** The button that sorts, on a phone. */
		sort: string;
		/** The button that starts choosing, on a phone. */
		pick: string;
		/** The checkbox of all, seen on a phone while none is chosen. */
		all: string;
		/** The checkbox of a row, by its name. */
		one: (name: string) => string;
		/** How many are chosen of how many there are. */
		chosen: (count: number, of: number) => string;
		/** The button that ends choosing, on a phone. */
		done: string;
		/** The X that leaves none chosen. */
		stop: string;
		/** What a screen reader calls the actions of what is chosen. */
		actions: string;
		/** The button that opens the other actions, when they are four or more. */
		more: string;
		/** The button that goes back to the start of the table, on a phone, by what the table is called. */
		top: (name: string) => string;
		/** How many rows the filters leave of how many there are, in the place of `count`. */
		left: (count: number, of: number) => string;
		/** The button that filters, on a phone. */
		filter: string;
		/** The same button while a filter is on. */
		filtering: string;
		/** When the filters leave no row. */
		nothing: string;
		/** The button that takes every filter off, when they leave no row. */
		clear: string;
		/** The header of what can be done with each row, which is only heard. */
		does: string;
		/** The ⋮ of a row on a phone, which has all that can be done with it: receives its name. */
		act: (name: string) => string;
		/** The X of what opens in a sheet. */
		close: string;
		/** The button that applies the filters of a sheet: receives how many rows they leave. */
		see: (count: number) => string;
	}

	/** Something that can be done with what is chosen, as in `ActionBar`. */
	export interface Action {
		label: string;
		/** Path data of a 960-unit icon, as in `t-ico`. */
		icon: string;
		onclick?: () => void;
		/** It does not apply to what is chosen: it is drawn off in its place. */
		disabled?: boolean;
	}

	/** Something that can be done with one row, without opening it. */
	export interface RowAction extends Action {
		/** It removes something: in the color of danger. */
		danger?: boolean;
	}

	const TEXTS: Texts = {
		sort: 'Ordenar',
		pick: 'Elegir varias',
		all: 'Elegir todo',
		one: (name) => `Elegir ${name}`,
		chosen: (count, of) => `${count} de ${of} elegidos`,
		done: 'Listo',
		stop: 'Dejar de elegir',
		actions: 'Con lo elegido',
		more: 'Más',
		top: (name) => `Ir al inicio de ${name}`,
		left: (count, of) => `${count} de ${of}`,
		filter: 'Filtrar',
		filtering: 'Filtrar, con filtros puestos',
		nothing: 'Nada con estos filtros',
		clear: 'Quitar filtros',
		does: 'Acciones',
		act: (name) => `Acciones de ${name}`,
		close: 'Cerrar',
		see: (count) => `Ver ${count} ${count === 1 ? 'fila' : 'filas'}`
	};
</script>

<script lang="ts" generics="R extends { id: string; [key: string]: any }">
	import { tick, type Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import '../shared/hold.js';
	import ActionBar from '../ActionBar/ActionBar.svelte';
	import Badge from '../Badge/Badge.svelte';
	import Button from '../Button/Button.svelte';
	import Choice from '../Choice/Choice.svelte';
	import IconButton from '../IconButton/IconButton.svelte';
	import Menu from '../Menu/Menu.svelte';
	import Select from '../Select/Select.svelte';
	import Sheet from '../Sheet/Sheet.svelte';
	import Skeleton from '../Skeleton/Skeleton.svelte';
	import { warnOnce } from '../shared/deprecated';
	import { leaveTo } from '../shared/focusable';
	import { reach } from '../shared/reach.svelte';
	import { scrollerOf } from '../shared/scroller';
	import { lineOf, takeLine } from '../shared/top-line.svelte';
	import { asideOf } from './aside';
	import { filtersOn, leftBy } from './filter';
	import { follow } from './follow';
	import { ordered } from './order';

	interface Props {
		/** The first one is the name of each row. */
		columns: Column<R>[];
		/** The data of the product, each one with its `id`. */
		rows: R[];
		/** `rows` for what is on its own, as products or people. `group` for records of one same thing, as the sales of a day. */
		kind?: 'rows' | 'group';
		/** Over the table, which it also names for a screen reader. */
		title?: string;
		/** What a screen reader calls it when it has no `title`. */
		label?: string;
		/** How many there are: «5 en total». Only in `rows`. */
		count?: string;
		/** The sum, as the last row, under the last column of numbers. Only in `group`. With filters, `value` is a function of the rows they leave. */
		total?: { label: string; value: string | ((rows: R[]) => string) };
		/** By what it is filtered, the same as in `Toolbar`: only the rows they leave are seen. */
		filters?: Filter<R>[];
		/** What is chosen in each filter, by its `key`; `null` or nothing while all are seen. */
		chosen?: Chosen;
		/** Where the detail of a row is: the whole row is touched, and has an arrow at its end. A row without it opens nothing. */
		href?: (row: R) => string | undefined;
		/** When a row is touched, instead of following its link. Without `href`, each row is a button. */
		onopen?: (row: R) => void;
		/** The `id` of the row that is open now, as beside a `SidePanel`. */
		current?: string;
		/** How it is sorted. Without it, the rows are in the order of the product until a header is touched. */
		sort?: Sort;
		/** The `id` of the rows that are chosen. With it, each row has its checkbox. */
		selected?: string[];
		/** What can be done with what is chosen: in the line of the title when there is room, and in an `ActionBar` on a phone. */
		actions?: Action[];
		/** What can be done with each row, at its end: each one is its icon, with its name when it is pointed at. On a phone they are in one menu. */
		rowActions?: (row: R) => RowAction[];
		/** With a mouse, what can be done with a row is seen only when it is pointed at, or when the keyboard is in it. */
		quiet?: boolean;
		/** How what its buttons open comes on a phone: a menu beside the button, or a sheet from below. With more room it is always a menu. */
		menus?: 'menu' | 'sheet';
		/** Its data is on its way: with no rows yet it shows the form of four. The ones it already has stay. */
		loading?: boolean;
		/** What it says with no rows: why there are none and what to do. Without them there is nothing to sort nor to choose. */
		empty?: Snippet;
		/** It takes the height of its place and only its list scrolls, under a title and headers that stay: for a screen of a computer that is all the table. Its place has a height. */
		fill?: boolean;
		/** Its own texts, each one apart. */
		texts?: Partial<Texts>;
	}

	const ARROW = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';
	const PICK = 'M222-200 80-342l56-56 85 85 170-170 56 57-225 226Zm0-320L80-662l56-56 85 85 170-170 56 57-225 226Zm298 240v-80h360v80H520Zm0-320v-80h360v80H520Z';
	const X = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';
	const DOWN = 'M440-800v487L216-537l-56 57 320 320 320-320-56-57-224 224v-487h-80Z';
	const SORT = 'M320-440v-287L217-624l-57-56 200-200 200 200-57 56-103-103v287h-80ZM600-80 400-280l57-56 103 103v-287h80v287l103-103 57 56L600-80Z';
	const DOTS = 'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z';
	const FILTER = 'M400-240v-80h160v80H400ZM240-440v-80h480v80H240ZM120-640v-80h720v80H120Z';
	const UP = 'M440-160v-487L216-423l-56-57 320-320 320 320-56 57-224-224v487h-80Z';

	let { columns, rows, kind = 'rows', title, label, count, total, filters = [], chosen = $bindable({}), href, onopen, current, sort = $bindable(), selected = $bindable(), actions = [], rowActions, quiet = false, menus = 'menu', loading = false, empty, fill = false, texts }: Props = $props();

	/** How wide the name of each row that has not arrived is drawn, in %: as different as names are. */
	const FORMS = [62, 48, 70, 54];

	const uid = $props.id();
	const say = $derived({ ...TEXTS, ...texts });
	const group = $derived(kind === 'group');
	/** The rows that its filters leave, which are the ones that are seen. */
	const left = $derived(leftBy(rows, filters, chosen));
	const filtered = $derived(filtersOn(filters, chosen).length > 0);
	/** Its filters have rows to leave. */
	const cut = $derived(filtered && rows.length > 0);
	/** There is nothing to choose, nor a total of it. */
	const none = $derived(!left.length);
	/** Its first rows have not arrived: a table that has them already is not drawn again while it asks for more. */
	const waits = $derived(loading && !rows.length);
	const blank = $derived(none && !waits);
	/** There are rows, and the filters leave none of them. */
	const lost = $derived(none && cut);
	/** How many there are, or how many are left. */
	const counts = $derived(cut ? say.left(left.length, rows.length) : group ? undefined : count);
	/** Where the total goes. */
	const sum = $derived(columns.findLastIndex((column) => column.type === 'number'));
	const opens = $derived(!!(href || onopen));
	// The state of a row that opens is only its symbol, as in a list: its name is in the detail
	const TRACKS = $derived({ text: 'minmax(0,1fr)', number: 'minmax(min(104px,12cqi),max-content)', status: opens ? 'max-content' : 'minmax(0,1fr)' });
	const tracks = $derived((selected && !blank ? 'var(--t-table-check) ' : '') + columns.map(({ type = 'text' }, at) => (at ? TRACKS[type] : 'minmax(0,1.5fr)')).join(' ') + (rowActions ? ' max-content' : ''));
	/** How many the row with the most has, so the data of all of them ends at the same place. While they arrive there is room for two. */
	const most = $derived(rowActions && rows.length ? Math.max(...rows.map((row) => rowActions(row).length)) : 2);

	let root = $state<HTMLElement>();
	/** The table is laid out as on a phone, the same width as in telar.css. */
	const narrow = () => !!root && root.getBoundingClientRect().width < 600;
	let small = $state(false);
	let scroller = $state<HTMLElement>();
	/** How much wider than the table the line of the page is when there are other things beside it, in px. */
	const BESIDE = 96;
	/** The line of an `AppBar` is of all the page and not of this table, which is only a part of it: it stays. */
	let beside = $state(false);
	/** How wide each pill is, what the page leaves at each side of the table, and the room at the top of the box that scrolls it. */
	let widths = $state({ up: 0, acts: 0, all: 0, done: 0, left: 0, right: 0, pad: 0 });
	function measure() {
		small = narrow();
		scroller = scrollerOf(root!);
		const over = line?.getBoundingClientRect().width ?? 0;
		beside = small && over > root!.getBoundingClientRect().width + BESIDE;
		if (!small) return;
		const wide = (part: string) => root!.querySelector(`.t-table-${part}`)?.getBoundingClientRect().width ?? 0;
		const [here, around] = [root!, scroller ?? document.documentElement].map((one) => one.getBoundingClientRect());
		widths = { up: wide('up'), acts: wide('acts'), all: wide('all'), done: wide('done'), left: here.left - around.left, right: around.right - here.right, pad: scroller ? parseFloat(getComputedStyle(scroller).paddingTop) : 0 };
	}
	$effect(() => {
		// The parts it measures come and go with the rows and with what can be chosen
		void [blank, !selected];
		const over = line;
		if (!root || !head || typeof ResizeObserver === 'undefined') return;
		const watch = new ResizeObserver(measure);
		for (const one of [root, ...head.querySelectorAll('.t-table-up,.t-table-acts,.t-table-all,.t-table-done')]) watch.observe(one);
		if (over) watch.observe(over);
		return () => watch.disconnect();
	});

	let head = $state<HTMLElement>();
	/** The title has gone under the list, and its place is taken by a way back to it. */
	let over = $state(false);
	let near = $state(false);
	let has = $state(false);
	let following: ReturnType<typeof follow> | undefined;
	$effect(() => {
		void scroller;
		if (!small || beside || blank || !root || !head) return;
		const mine = (following = follow(root, head, (now) => ({ over, near, has } = now)));
		return () => {
			mine.stop();
			following = undefined;
		};
	});
	$effect(() => {
		void [sorted.length, widths.pad, barred];
		following?.look();
	});
	/** What the line at the top belongs to: the box that scrolls, or the page. */
	const page = $derived(small ? (scroller ?? document.documentElement) : undefined);
	const line = $derived(page && lineOf(page));
	const barred = $derived(!!line && !beside);
	// An `AppBar` gives its place to the title that arrives, and to what is being chosen
	$effect(() => {
		if (page && !beside && (has || choosing)) return takeLine(page);
	});
	function toStart() {
		root?.querySelector<HTMLElement>('.t-table-acts .t-iconbtn')?.focus({ preventScroll: true });
		following?.start();
	}
	/** The box of the list scrolls by itself, and its rows are under the headers. */
	let box = $state<HTMLElement>();
	let passed = $state(false);
	/** Its rows do not fit in its place, which changes as they come and go. */
	let spills = $state(false);
	$effect(() => {
		if (!fill || !box || typeof ResizeObserver === 'undefined') return;
		const list = box;
		const watch = new ResizeObserver(() => (spills = list.scrollHeight > list.clientHeight));
		for (const one of [list, ...list.children]) watch.observe(one);
		return () => watch.disconnect();
	});
	const content = reach();
	/** What an `ActionBar` covers the end of: the box of the list when it is what scrolls. */
	const covered = $derived(fill && small && box && spills ? box : scroller);
	// As in `ActionBar`: up to three are in view. With more, the first two, and a menu has the others
	const seen = $derived(actions.length > 3 ? actions.slice(0, 2) : actions);
	const rest = $derived(actions.slice(seen.length));

	// On a phone choosing starts and ends with a button, so it goes on with none chosen. With room, it is only having some
	let began = $state(false);
	const here = $derived(left.filter((row) => selected?.includes(row.id)).length);
	/** Also the ones that a search or a filter leaves out: what is done with what is chosen takes them too. */
	const many = $derived(selected?.length ?? 0);
	const choosing = $derived(!!selected && !none && ((small && began) || many > 0));
	$effect.pre(() => {
		if (!small) began = false;
	});
	// The checkboxes come and go on a phone, and what is in the rows moves aside
	const aside = $derived(root && asideOf(root));
	let was = false;
	$effect.pre(() => {
		if (choosing === was) return;
		was = choosing;
		if (small && aside) tick().then(aside());
	});
	/** What is chosen was changed here, and not by the product. */
	let mine = false;
	$effect.pre(() => {
		if (!mine && (none || !selected?.length)) {
			began = false;
			// An action left nothing chosen, and it goes with the line it was in
			if (root?.querySelector('.t-table-chosen')?.contains(document.activeElement)) focusOn(back());
		}
		mine = false;
	});
	function choose(ids: string[]) {
		mine = true;
		selected = ids;
		began = narrow();
	}
	const toggle = (id: string) => choose(selected?.includes(id) ? selected.filter((one) => one !== id) : [...(selected ?? []), id]);
	function toggleAll() {
		const all = left.map((row) => row.id);
		const others = (selected ?? []).filter((id) => !all.includes(id));
		choose(here === left.length ? others : [...others, ...all]);
	}
	const focusOn = (selector: string) => tick().then(() => root?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true }));
	/** Where choosing starts. */
	const back = () => (blank ? '.t-table-empty' : narrow() ? '.t-table-acts .t-iconbtn:not([aria-haspopup])' : 'thead .t-check');
	function start() {
		began = true;
		focusOn('.t-table-all .t-check');
	}
	function stop() {
		choose([]);
		began = false;
		focusOn(back());
	}
	/** While rows are chosen on a phone, a touch anywhere in one chooses it, also over its link. */
	function touched(event: MouseEvent, row: R) {
		if (!choosing || !narrow() || (event.target as Element).closest('.t-check')) return;
		event.preventDefault();
		event.stopPropagation();
		toggle(row.id);
	}

	const phone = $derived(menus === 'sheet' ? new MediaQuery('max-width: 599.98px') : undefined);
	/** In a narrow table of a computer there is room for a menu. */
	const below = $derived(small && !!phone?.current);
	/** What the sheet has, which stays while it leaves: by what to sort or to filter, or what can be done with a row. */
	let asks = $state.raw<'sort' | 'filter' | { row: R }>('sort');
	let asking = $state(false);
	function ask(what: typeof asks) {
		asks = what;
		asking = true;
	}
	/** The row as it is now. One that left is still written while its sheet goes. */
	const asked = $derived.by(() => {
		if (typeof asks === 'string') return;
		const { row } = asks;
		return rows.find(({ id }) => id === row.id) ?? row;
	});
	$effect.pre(() => {
		if (!below || (asked && !rows.includes(asked))) asking = false;
	});
	/** What is marked in the sheet of the filters, which filters nothing until its button is touched. */
	let draft = $state.raw<Chosen>({});
	const would = $derived(asks === 'filter' ? leftBy(rows, filters, draft).length : 0);
	/** With no row of the product there is nothing to lose, and they can be taken off. */
	const unseen = $derived(!would && rows.length > 0);
	/** With more options than these, one of a filter is chosen from a list that unfolds. */
	const IN_SIGHT = 6;
	/** What a field has while its filter is off. */
	const ALL = '';
	const mark = (key: string, value?: string | null) => (draft = { ...draft, [key]: value || null });
	function answer(does?: () => void) {
		asking = false;
		does?.();
	}

	type Held = { id: string; line: number; at: number };
	/** The action of a row, or the ⋮ of all of them, that has the focus. */
	let held: (Held & { button: HTMLElement }) | undefined;
	const usable = (one: HTMLElement) => one.isConnected && !one.matches(':disabled');
	function reached({ target, currentTarget }: FocusEvent, { id }: R, line: number) {
		const all = [...(currentTarget as HTMLElement).querySelectorAll<HTMLElement>('.t-iconbtn')];
		// The options of its menu are in the same cell
		const at = Math.max(all.indexOf(target as HTMLElement), 0);
		held = { button: all[at], id, line, at };
		const one = held;
		// A layer that it opens gives the focus back to the one that took its place
		leaveTo(one.button, () => heir(one));
	}
	function gone({ target, currentTarget, relatedTarget }: FocusEvent) {
		const one = held;
		if (relatedTarget && (currentTarget as HTMLElement).contains(relatedTarget as Node)) return;
		// What goes off or away did not leave the focus: it lost it
		queueMicrotask(() => {
			if (one && held === one && (relatedTarget || (usable(one.button) && document.activeElement !== target))) held = undefined;
		});
	}
	/** Who takes the focus of one that went: the same one of its row or of the row in its place, or what is nearest. */
	function heir({ id, line, at }: Held): HTMLElement | null | undefined {
		const cells = [...(root?.querySelectorAll('tbody .t-table-go') ?? [])];
		const now = sorted.findIndex((row) => row.id === id);
		const cell = cells[now < 0 ? Math.min(line, cells.length - 1) : now];
		const all = [...(cell?.querySelectorAll<HTMLElement>('.t-iconbtn') ?? [])];
		if (all[at] && usable(all[at])) return all[at];
		// Another one, and never the one that removes: the key may still be down
		const safe = all.filter((one) => usable(one) && !one.matches('.t-iconbtn--danger')).sort((a, b) => Math.abs(all.indexOf(a) - at) - Math.abs(all.indexOf(b) - at));
		return safe[0] ?? cell?.parentElement?.querySelector<HTMLElement>('.t-table-open') ?? root?.querySelector<HTMLElement>('.t-table-empty');
	}
	$effect(() => {
		void (rowActions && sorted.map((row) => rowActions(row)));
		if (!held || usable(held.button)) return;
		const now = document.activeElement;
		if (!now || now === document.body || now === held.button) heir(held)?.focus({ preventScroll: true });
	});

	const valueOf = (row: R, column: Column<R>): any => row[column.key];
	const orders = $derived(columns.map((column) => ({ value: column.key, label: column.label, checked: column.key === sort?.by, mark: sort?.down ? DOWN : UP })));
	const by = $derived(columns.find((column) => column.key === sort?.by));
	const sorted = $derived(by ? ordered(left, (row) => (by.type === 'status' ? valueOf(row, by)?.label : valueOf(row, by)), sort?.down) : left);
	function turn(key: string) {
		sort = { by: key, down: sort?.by === key && !sort.down };
	}
	// Every filter is in one menu, each one with the option that takes it off
	const ways = $derived(
		filters.flatMap(({ key, all, options }, at) => [
			{ value: `${at}`, label: all, checked: chosen[key] == null, separated: at > 0 },
			...options.map((one, place) => ({ value: `${at}-${place}`, label: one.label, icon: one.icon, off: one.disabled, reason: one.detail, checked: chosen[key] === one.value }))
		])
	);
	function filter(way: string) {
		const [at, place] = way.split('-').map(Number);
		chosen = { ...chosen, [filters[at].key]: filters[at].options[place]?.value ?? null };
	}
	function unfilter() {
		chosen = { ...chosen, ...Object.fromEntries(filters.map(({ key }) => [key, null])) };
		focusOn(narrow() ? '.t-table-acts .t-iconbtn' : 'thead :is(.t-check,.t-table-sort)');
	}
	/** What a phone says under the name: the rest of the texts, and the state when its symbol is not in view. */
	const under = (row: R) =>
		columns
			.map((column, at) => (!at || at === sum ? '' : column.type !== 'status' ? written(row, column) : opens ? '' : (valueOf(row, column)?.label ?? '')))
			.filter(Boolean)
			.join(' · ');
	/** There is something to say under the name. */
	const lined = $derived(columns.some((column, at) => at > 0 && at !== sum && (column.type !== 'status' || !opens)));
	function written(row: R, column: Column<R>): string {
		const value = valueOf(row, column);
		if (column.format) return column.format(value, row);
		return value === undefined || value === null ? '' : String(value);
	}

	/** A link that is opened in another tab, or saved, is the business of the browser. */
	function open(event: MouseEvent, row: R) {
		if (!onopen || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		onopen(row);
	}

	$effect(() => {
		if (!title && !label) warnOnce('Table', 'it needs `title`, or `label` when its title is not seen: without one of them a screen reader does not say what the table is.');
	});
</script>

{#snippet name(text: string)}<span>{text}</span>{#if !rowActions}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ARROW} /></svg>{/if}{/snippet}
<!-- Seen on a phone, where the cells it is made of are only heard -->
{#snippet more(row: R)}{@const text = under(row)}{#if text}<small aria-hidden="true">{text}</small>{/if}{/snippet}

{#snippet asker(name: string, icon: string, onclick: () => void, on = false)}<button type="button" class={['t-iconbtn t-iconbtn--plain', on && 'is-filtered']} aria-haspopup="dialog" aria-label={name} {onclick}>{@render drawing(icon)}</button>{/snippet}
{#snippet drawing(path: string)}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={path} /></svg>{/snippet}
{#snippet ofAll()}<input type="checkbox" class="t-check" aria-label={say.all} disabled={none} checked={here > 0 && here === left.length} indeterminate={many > 0 && here < left.length} onchange={toggleAll} />{/snippet}

<!-- Its parts say their role because its boxes are laid out by the stylesheet, and a browser would no longer say they are a table -->
<!-- svelte-ignore a11y_no_redundant_roles -->
<div class={['t-table', group && 't-table--group', opens && 't-table--opens', rowActions && 't-table--acts', quiet && 't-table--quiet', blank && 't-table--blank', fill && 't-table--fill', beside && 't-table--beside', fill && passed && 'is-under', choosing && 'is-choosing', over && 'is-over', barred && (near || choosing) && 'is-near']} bind:this={root} style:--t-table-cols={tracks} style:--t-table-most={rowActions && most}>
	<div
		class={['t-table-head', !title && !counts && !selected && !filters.length && 't-table-head--bare']}
		bind:this={head}
		style:--t-table-pad="{widths.pad}px"
		style:--t-table-start="{choosing ? widths.all : widths.up}px"
		style:--t-table-end="{choosing ? widths.done : widths.acts}px"
		style:--t-table-l="{widths.left}px"
		style:--t-table-r="{widths.right}px"
	>
		<!-- What is touched over the list is on a surface: one for each side, that changes its width when choosing starts -->
		<span class="t-table-pill t-table-pill--start" aria-hidden="true"></span>
		<span class="t-table-pill t-table-pill--end" aria-hidden="true"></span>
		<div class="t-table-line" inert={choosing}>
			{#if !blank}<button type="button" class="t-table-up" inert={!over} aria-label={say.top(title ?? label ?? '')} onclick={toStart}>{@render drawing(UP)}{#if title}<span>{title}</span>{/if}</button>{/if}
			<div class="t-table-id">
				{#if title}<h3 class="t-table-title" id="{uid}-title">{title}</h3>{/if}
				{#if counts}<span class="t-table-count">{counts}</span>{/if}
			</div>
			<div class="t-table-acts">
				{#if filters.length && (!blank || filtered)}
					{@const name = filtered ? say.filtering : say.filter}
					{#if below}{@render asker(name, FILTER, () => ((draft = { ...chosen }), ask('filter')), filtered)}
					{:else}
						<Menu label={name} triggerClass="t-iconbtn t-iconbtn--plain{filtered ? ' is-filtered' : ''}" items={ways} onselect={filter}>
							{#snippet trigger()}{@render drawing(FILTER)}{/snippet}
						</Menu>
					{/if}
				{/if}
				{#if !blank}
					{#if below}{@render asker(say.sort, SORT, () => ask('sort'))}
					{:else}
						<Menu label={say.sort} triggerClass="t-iconbtn t-iconbtn--plain" items={orders} onselect={turn}>
							{#snippet trigger()}{@render drawing(SORT)}{/snippet}
						</Menu>
					{/if}
					{#if selected}<IconButton label={say.pick} variant="text" disabled={none} onclick={start}>{@render drawing(PICK)}</IconButton>{/if}
				{/if}
			</div>
		</div>
		{#if selected && !blank}
			{@const counted = many ? say.chosen(many, left.length + many - here) : ''}
			<div class="t-table-chosen" inert={!choosing}>
				<label class="t-table-all">{@render ofAll()}<span>{counted || say.all}</span></label>
				<span class="t-table-stop"><IconButton label={say.stop} variant="text" onclick={stop}>{@render drawing(X)}</IconButton></span>
				<span class="t-table-many">{counted}</span>
				{#if actions.length}
					<div class="t-table-do" role="group" aria-label={say.actions}>
						{#each seen as action, at (at)}<Button variant="tonal" small disabled={action.disabled} onclick={() => action.onclick?.()}>{action.label}</Button>{/each}
						{#if rest.length}
							<Menu label={say.more} triggerClass="t-btn t-btn--tonal t-btn--small" items={rest.map((action, at) => ({ value: `${at}`, label: action.label, icon: action.icon, off: action.disabled }))} onselect={(at) => rest[Number(at)].onclick?.()}>
								{#snippet trigger()}{say.more}{/snippet}
							</Menu>
						{/if}
					</div>
				{/if}
				<span class="t-table-done"><Button variant="text" small onclick={stop}>{say.done}</Button></span>
			</div>
			<span class="t-vh" role="status">{counted}</span>
		{/if}
		{#if filters.length}<span class="t-vh" role="status">{cut ? counts : ''}</span>{/if}
	</div>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		class="t-table-box"
		bind:this={box}
		role={fill && content.scrolls ? 'group' : undefined}
		aria-label={fill && content.scrolls ? (title ?? label) : undefined}
		tabindex={fill && content.scrolls ? 0 : undefined}
		onscroll={() => (passed = !!box && box.scrollTop > 0)}
		{@attach fill && content.attach}
	>
		<table role="table" aria-labelledby={title ? `${uid}-title` : undefined} aria-label={title ? undefined : label} aria-busy={loading || undefined}>
			<thead role="rowgroup">
				<tr role="row">
					{#if selected && !blank}<th role="columnheader" scope="col" class="t-table-check">{@render ofAll()}</th>{/if}
					{#each columns as column (column.key)}<th role="columnheader" scope="col" aria-sort={column !== by || blank ? undefined : sort?.down ? 'descending' : 'ascending'} class={[column.type === 'number' && 't-table-num', column.type === 'status' && 't-table-state']}>{#if !blank}<button type="button" class="t-table-sort" onclick={() => turn(column.key)}>{column.label}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={UP} /></svg></button>{/if}<span class="t-table-said">{column.label}</span></th>{/each}
					{#if rowActions}<th role="columnheader" scope="col" class="t-table-go"><span class="t-vh">{say.does}</span></th>{/if}
				</tr>
			</thead>
			<tbody role="rowgroup">
				{#each sorted as row, line (row.id)}
					{@const to = href?.(row)}
					{@const opened = to !== undefined || (!!onopen && !href)}
					{@const now = row.id === current ? 'true' : undefined}
					{@const on = !!selected?.includes(row.id)}
					<!-- What is touched is its checkbox, which the keyboard and a screen reader have: the row only makes it bigger -->
					<!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -->
					<tr role="row" class={[opened && 't-table-row', now && 'is-current', on && 'is-chosen']} onclickcapture={(event) => touched(event, row)}>
						{#if selected}<td role="cell" class="t-table-check"><input type="checkbox" class="t-check" aria-label={say.one(written(row, columns[0]))} checked={on} onchange={() => toggle(row.id)} /></td>{/if}
						{#each columns as column, at (column.key)}
							{#if !at && opened}
								<td role="cell" class="t-table-name" id="{uid}-{line}">
									{#if to !== undefined}<a class="t-table-open" href={to} aria-current={now} onclick={(event) => open(event, row)}>{@render name(written(row, column))}</a>
									{:else}<button type="button" class="t-table-open" aria-current={now} onclick={() => onopen?.(row)}>{@render name(written(row, column))}</button>{/if}
									{@render more(row)}
								</td>
							{:else if column.type === 'status'}
								{@const state = valueOf(row, column) as CellStatus | undefined}
								<td role="cell" class="t-table-state">{#if state}<Badge status={state.status} label={state.label} plain={!opens} compact={opens} />{/if}</td>
							{:else}
								<td role="cell" id={at ? undefined : `${uid}-${line}`} class={[!at && 't-table-name', column.type === 'number' && 't-table-num', at === sum && 't-table-key']}>{written(row, column)}{#if !at}{@render more(row)}{/if}</td>
							{/if}
						{/each}
						{#if rowActions}
							<td role="cell" class="t-table-go" onfocusin={(event) => reached(event, row, line)} onfocusout={gone}>
								{#if small}
									{@const all = rowActions(row)}
									{#if all.length && below}{@render asker(say.act(written(row, columns[0])), DOTS, () => ask({ row }))}
									{:else if all.length}
										<Menu label={say.act(written(row, columns[0]))} triggerClass="t-iconbtn t-iconbtn--plain" items={all.map(({ label, icon, disabled, danger }, at) => ({ value: `${at}`, label, icon, danger, off: disabled }))} onselect={(at) => all[Number(at)].onclick?.()}>
											{#snippet trigger()}{@render drawing(DOTS)}{/snippet}
										</Menu>
									{/if}
								{:else}{#each rowActions(row) as action, at (at)}
									{@const id = `${uid}-${line}-${at}`}
									<IconButton {id} label={action.label} aria-labelledby="{id} {uid}-{line}" variant="text" small danger={action.danger} disabled={action.disabled} onclick={() => action.onclick?.()}>{@render drawing(action.icon)}</IconButton>
								{/each}{/if}
							</td>
						{/if}
					</tr>
				{:else}
					{#if waits}
						{#each FORMS as wide (wide)}
							<tr role="row" aria-hidden="true">
								{#if selected}<td role="cell" class="t-table-check"><Skeleton width={20} height={20} style="border-radius:6px" /></td>{/if}
								{#each columns as column, at (column.key)}
									<td role="cell" class={[!at && 't-table-name', column.type === 'number' && 't-table-num', at === sum && 't-table-key', column.type === 'status' && 't-table-state']}>
										<Skeleton shape="line" width={column.type === 'number' ? 56 : column.type === 'status' ? 20 : `${wide}%`} />
										{#if !at && lined}<small><Skeleton shape="line" width="38%" /></small>{/if}
									</td>
								{/each}
								{#if rowActions}<td role="cell" class="t-table-go"></td>{/if}
							</tr>
						{/each}
					{/if}
				{/each}
			</tbody>
			{#if total && group && !none}
				<tfoot role="rowgroup">
					<tr role="row">
						{#if selected}<td role="cell" class="t-table-check"></td>{/if}
						{#each columns as column, at (column.key)}<td role="cell" class={[!at && 't-table-name', column.type === 'number' && 't-table-num', at === sum && 't-table-key', column.type === 'status' && 't-table-state']}>{at === 0 ? total.label : at === sum ? (typeof total.value === 'string' ? total.value : total.value(left)) : ''}</td>{/each}
						{#if rowActions}<td role="cell" class="t-table-go"></td>{/if}
					</tr>
				</tfoot>
			{/if}
		</table>
		{#if lost}
			<div class="t-table-empty" tabindex="-1"><div class="t-empty"><h4>{say.nothing}</h4><Button variant="secondary" small onclick={unfilter}>{say.clear}</Button></div></div>
		{:else if blank && empty}<div class="t-table-empty" tabindex="-1">{@render empty()}</div>{/if}
	</div>
</div>
<!-- Out of the table: a box that is measured holds what is fixed to the window -->
{#if selected && actions.length}<ActionBar {actions} open={small && choosing && many > 0} label={say.actions} moreLabel={say.more} scroller={covered && getComputedStyle(covered).overflowY !== 'hidden' ? covered : undefined} />{/if}
{#snippet apply()}<Button block disabled={unseen} onclick={() => answer(() => (chosen = draft))}>{unseen ? say.nothing : say.see(would)}</Button>{/snippet}
{#if below}
	<Sheet bind:open={asking} title={asks === 'sort' ? say.sort : asks === 'filter' ? say.filter : written(asked!, columns[0])} closeLabel={say.close} footer={asks === 'filter' ? apply : undefined}>
		{#if asks === 'sort'}
			<div class="t-stack">
				{#each orders as order (order.value)}
					<div class="t-row t-row--open">
						<button type="button" class="t-row-open" aria-pressed={order.checked} data-initial={order.checked || undefined} onclick={() => answer(() => turn(order.value))}>{order.label}</button>
						{#if order.checked}{@render drawing(order.mark)}{/if}
					</div>
				{/each}
			</div>
		{:else if asks === 'filter'}
			{#each filters as { key, label, all, options } (key)}
				{@const every = [{ value: ALL, label: all }, ...options]}
				{#if every.length > IN_SIGHT}<Select {label} options={every} value={draft[key] ?? ALL} onchange={(value) => mark(key, value)} />
				{:else}<Choice {label} options={every} value={draft[key] ?? ALL} onchange={(value) => mark(key, value)} />{/if}
			{/each}
		{:else}
			{@const all = rowActions?.(asked!) ?? []}
			<div class="t-stack">
				{#each all.filter((one) => !one.danger) as action, at (at)}
					<div class="t-row t-row--open">
						{@render drawing(action.icon)}
						<button type="button" class="t-row-open" disabled={action.disabled} onclick={() => answer(action.onclick)}>{action.label}</button>
					</div>
				{/each}
			</div>
			{#each all.filter((one) => one.danger) as action, at (at)}<Button variant="text" danger block disabled={action.disabled} onclick={() => answer(action.onclick)}>{action.label}</Button>{/each}
		{/if}
	</Sheet>
{/if}

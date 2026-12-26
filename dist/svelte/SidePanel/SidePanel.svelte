<script lang="ts">
	import '../shared/hold.js';
	import { tick, untrack, type Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import Layer from '../Layer/Layer.svelte';
	import Dialog from '../Dialog/Dialog.svelte';
	import Sheet from '../Sheet/Sheet.svelte';
	import { deprecated, warnOnce } from '../shared/deprecated';
	import { reach } from '../shared/reach.svelte';
	import { keepPlace } from '../shared/keep-place';
	import { count } from '../shared/desktop-state.svelte';

	type Mode = 'panel' | 'dialog';

	interface Confirmation {
		title: string;
		message: string;
		confirmLabel: string;
		/** What takes the person back to the detail: "Back". */
		cancelLabel: string;
		destructive?: boolean;
		onconfirm?: () => void;
		/** The person went back: the product drops the confirmation. */
		oncancel?: () => void;
	}

	interface Props {
		/** Whether the detail is open. With zones it opens and closes the panel. In the fixed form a sheet and the dialog need it: on desktop the panel exists while the product renders it. */
		open?: boolean;
		/** What the panel is for a screen reader. It is not drawn: the title a person sees goes in `header`. */
		label: string;
		/** How wide it is, in px, while it fits beside the page. */
		width?: number;
		/** Over the content, always in sight. */
		header?: Snippet;
		/** What scrolls when it does not fit in the panel. */
		children: Snippet;
		/** Under the content, always in sight. */
		footer?: Snippet;
		title?: string;
		/** The time of the detail, under the title. */
		time?: string;
		optionsLabel?: string;
		/** The button that turns the panel or the sheet into the dialog (open_in_full). The sheet of a phone has none. */
		viewLabel?: string;
		/** The button that turns the dialog back into the panel or the sheet (close_fullscreen). */
		panelLabel?: string;
		closeLabel?: string;
		/** A badge with the state of the detail, between the head and the body. */
		status?: Snippet;
		/** The decisions: at the bottom in two columns in the panel and at the right in the dialog; in the sheet they close the scrolling content (never fixed), two in two columns, the secondary at the left, and a single one at full width. */
		actions?: Snippet;
		/** A decision is running: the detail does not close until it ends, by its close button, Escape, the veil or a swipe down. The product marks the decision itself with `busy` on its button. */
		busy?: boolean;
		/** How the detail shows: in the panel (a sheet below 1024) or in the centered dialog. It is remembered in `viewKey`. */
		view?: Mode;
		/** Where the mode is kept on this device. */
		viewKey?: string;
		/** A question to confirm before something happens. Never two dialogs at once: over a panel or a sheet it opens on top; over the view dialog it takes its place under the same veil, and going back returns the view dialog as it was. */
		confirmation?: Confirmation;
		/** The options button of the desktop panel and of the view dialog. The sheet has no menu: the product opens the options from the menu of the card or the row. */
		onoptions?: () => void;
		onview?: (mode: Mode) => void;
		onclose?: () => void;
	}

	/** What a panel with zones takes. The rest is of the fixed form, which leaves in v0.16.0. */
	type Zones = 'open' | 'label' | 'width' | 'header' | 'children' | 'footer';
	/** A panel has the zones of the product, or the fixed form: its title and the texts of its buttons. Neither takes what is of the other. */
	type Kind = { [name in Exclude<keyof Props, Zones>]?: undefined } | { title: string; optionsLabel: string; viewLabel: string; closeLabel: string; width?: undefined; header?: undefined; footer?: undefined };

	const OPTIONS = 'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z';
	const OPEN_IN_FULL = 'M120-120v-320h80v184l504-504H520v-80h320v320h-80v-184L256-200h184v80H120Z';
	const CLOSE_FULLSCREEN = 'm136-80-56-56 264-264H160v-80h320v320h-80v-184L136-80Zm344-400v-320h80v184l264-264 56 56-264 264h184v80H480Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';

	let {
		open = $bindable(true),
		label,
		width,
		header,
		children,
		footer,
		title,
		time,
		optionsLabel = '',
		viewLabel = '',
		panelLabel = viewLabel,
		closeLabel = '',
		status,
		actions,
		view = $bindable(),
		viewKey,
		confirmation,
		busy = false,
		onoptions,
		onview,
		onclose
	}: Props & Kind = $props();

	const wide = new MediaQuery('min-width: 1024px');
	const tablet = new MediaQuery('min-width: 600px');
	const uid = $props.id();

	// With zones it is the panel at any width: the product chooses what it draws in a narrower window.
	const zones = $derived(!!header || title === undefined);
	const content = reach();
	// In a low window what scrolls is the whole panel
	const whole = reach();

	// Below 1024 the sheet has no options button: a product that still passes `onoptions` hears it while developing.
	$effect(() => {
		if (zones || wide.current || !onoptions) return;
		warnOnce('SidePanel', '`onoptions` is not called below 1024; the sheet has no options button. Open the options from the menu of the card or the row of the element.');
	});

	function kept(): Mode | undefined {
		if (!viewKey) return undefined;
		try {
			const saved = localStorage.getItem(viewKey);
			return saved === 'dialog' || saved === 'panel' ? saved : undefined;
		} catch {
			return undefined;
		}
	}

	if (view === undefined) view = kept() ?? 'panel';

	// A phone only has the sheet, whatever mode was kept.
	const dialog = $derived(!zones && tablet.current && view === 'dialog');

	// The fixed form leaves in v0.16.0. Each way it draws says what takes its place, when it is drawn.
	$effect(() => {
		if (zones) return;
		if (dialog) {
			if (open) warnOnce('SidePanel', 'the centered dialog it draws with `title` is deprecated, use `Dialog`; it is removed in v0.16.0.');
		} else if (wide.current) {
			deprecated({ component: 'SidePanel', name: 'title', replacement: ['header', 'children', 'footer'], removedIn: '0.16.0' });
		} else if (open) {
			warnOnce('SidePanel', 'the sheet it draws below 1024 with `title` is deprecated, use `Sheet` on a phone and `Dialog` on a tablet; it is removed in v0.16.0.');
		}
	});

	function switchTo(mode: Mode) {
		view = mode;
		if (viewKey) {
			try {
				localStorage.setItem(viewKey, mode);
			} catch {
				// Without storage the mode only lasts while the screen is open.
			}
		}
		onview?.(mode);
	}

	function cancelConfirmation() {
		confirmation?.oncancel?.();
	}

	function confirmIt() {
		confirmation?.onconfirm?.();
	}

	function close() {
		if (busy) return;
		open = false;
		onclose?.();
	}

	// The confirmation that takes the place of the view dialog gets the focus, and the detail gets it back when the person goes back.
	$effect(() => {
		if (!dialog) return;
		const asking = !!confirmation;
		tick().then(() => {
			const layer = document.querySelector<HTMLElement>('.t-dialog');
			(asking ? layer?.querySelector<HTMLElement>('[data-initial]') : layer?.querySelector<HTMLElement>('.t-sidepanel-head button'))?.focus();
		});
	});

	// An open panel collapses the navigation; the navigation comes back when the panel goes.
	const inFlow = $derived(zones ? open : wide.current && !dialog);
	$effect(() => {
		if (!inFlow) return;
		count(1);
		return () => count(-1);
	});
</script>

{#snippet optionsButton()}
	<button class="t-iconbtn t-iconbtn--plain" aria-label={optionsLabel} onclick={() => onoptions?.()}>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={OPTIONS} /></svg>
	</button>
{/snippet}

{#snippet viewButton()}
	<button class="t-iconbtn t-iconbtn--plain" aria-label={dialog ? panelLabel : viewLabel} onclick={() => switchTo(dialog ? 'panel' : 'dialog')}>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={dialog ? CLOSE_FULLSCREEN : OPEN_IN_FULL} /></svg>
	</button>
{/snippet}

{#snippet detail()}
	<div class="t-sidepanel-head">
		<div>
			<h2 id="{uid}-title">{title}</h2>
			{#if time}<span>{time}</span>{/if}
		</div>
		{@render optionsButton()}
		{@render viewButton()}
		<button class="t-iconbtn t-iconbtn--plain" aria-label={closeLabel} aria-disabled={busy ? 'true' : undefined} onclick={close}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg>
		</button>
	</div>
	{#if status}{@render status()}{/if}
	<div class="t-sidepanel-body">{@render children()}</div>
	{#if actions}<div class="t-sidepanel-acts t-decide">{@render actions()}</div>{/if}
{/snippet}

{#snippet confirmDialog()}
	{#if confirmation}
		<Dialog
			internalQuestion
			open
			title={confirmation.title}
			message={confirmation.message}
			confirmLabel={confirmation.confirmLabel}
			cancelLabel={confirmation.cancelLabel}
			destructive={confirmation.destructive}
			onconfirm={confirmIt}
			oncancel={cancelConfirmation}
		/>
	{/if}
{/snippet}

{#if zones}
	{#if open}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<aside
			class="t-sidepanel t-sidepanel--zones"
			style:width={width === undefined ? undefined : `${width}px`}
			aria-label={label}
			tabindex={whole.scrolls ? 0 : undefined}
			{@attach whole.attach}
		>
			{#if header}<div class="t-sidepanel-head">{@render header()}</div>{/if}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<div
				class="t-sidepanel-body"
				role={content.scrolls ? 'group' : undefined}
				aria-label={content.scrolls ? label : undefined}
				tabindex={content.scrolls ? 0 : undefined}
				{@attach content.attach}
				{@attach keepPlace}
			>
				{@render children()}
			</div>
			{#if footer}<div class="t-sidepanel-foot">{@render footer()}</div>{/if}
		</aside>
	{/if}
{:else if dialog}
	<!-- The confirmation takes the place of the view dialog in the same layer, so there is one dialog and one veil; the detail stays mounted, out of sight. -->
	<Layer
		{open}
		role={confirmation ? 'alertdialog' : 'dialog'}
		class={confirmation ? 't-dialog' : 't-dialog t-dialog--view'}
		motion="panel"
		labelledby={confirmation ? `${uid}-ctitle` : `${uid}-title`}
		describedby={confirmation ? `${uid}-cmessage` : undefined}
		beforeclose={() => {
			// Escape or the veil on the question is Back: the layer stays, as the view dialog.
			if (confirmation) {
				cancelConfirmation();
				return false;
			}
			return !busy;
		}}
		onclose={close}
	>
		<div style:display={confirmation ? 'none' : 'contents'}>{@render detail()}</div>
		{#if confirmation}
			<h4 id="{uid}-ctitle">{confirmation.title}</h4>
			<p id="{uid}-cmessage">{confirmation.message}</p>
			<!-- The answers of Dialog: the decision pair, Back first and the one that confirms last -->
			<div class="t-decide">
				<button type="button" class="t-btn t-btn--secondary" data-initial={confirmation.destructive ? '' : undefined} onclick={cancelConfirmation}>{confirmation.cancelLabel}</button>
				<button type="button" class="t-btn {confirmation.destructive ? 't-btn--destructive' : 't-btn--primary'}" data-initial={confirmation.destructive ? undefined : ''} onclick={confirmIt}>{confirmation.confirmLabel}</button>
			</div>
		{/if}
	</Layer>
{:else if wide.current}
	<aside class="t-sidepanel" aria-label={label}>
		{@render detail()}
	</aside>
	{@render confirmDialog()}
{:else}
	<!-- A detail sheet: its status goes first in the detail line of its head, and its content is framed with 24 above and below -->
	<Sheet bind:open title={title ?? ''} subtitle={time} {closeLabel} {busy} {onclose} internalHeadEnd={tablet.current ? viewButton : undefined} internalHeadStatus={status} internalDetail>
		{@render children()}
		{#if actions}<div class="t-sidepanel-acts t-decide">{@render actions()}</div>{/if}
	</Sheet>
	{@render confirmDialog()}
{/if}

<script lang="ts">
	import { untrack, type Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import Layer from './Layer.svelte';
	import Sheet from './Sheet.svelte';
	import { desk } from './desktop-state.svelte';

	type Mode = 'panel' | 'dialog';

	interface Props {
		/** Whether the detail is open. A sheet and the dialog need it: on desktop the panel exists while the product renders it. */
		open?: boolean;
		title: string;
		/** The time of the detail, under the title. */
		time?: string;
		/** What the panel is for a screen reader. */
		label: string;
		optionsLabel: string;
		/** The button that turns the panel or the sheet into the dialog (open_in_full). */
		viewLabel: string;
		/** The button that turns the dialog back into the panel or the sheet (close_fullscreen). */
		panelLabel?: string;
		closeLabel: string;
		/** A badge with the state of the detail, between the head and the body. */
		status?: Snippet;
		/** The buttons at the bottom, in two columns in the panel and at the right in the dialog. */
		actions?: Snippet;
		/** How the detail shows: in the panel (a sheet below 1024) or in the centered dialog. It is remembered in `viewKey`. */
		view?: Mode;
		/** Where the mode is kept on this device. */
		viewKey?: string;
		onoptions?: () => void;
		onview?: (mode: Mode) => void;
		onclose?: () => void;
		children: Snippet;
	}

	const OPTIONS = 'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z';
	const OPEN_IN_FULL = 'M120-120v-320h80v184l504-504H520v-80h320v320h-80v-184L256-200h184v80H120Z';
	const CLOSE_FULLSCREEN = 'm136-80-56-56 264-264H160v-80h320v320h-80v-184L136-80Zm344-400v-320h80v184l264-264 56 56-264 264h184v80H480Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';

	let {
		open = $bindable(true),
		title,
		time,
		label,
		optionsLabel,
		viewLabel,
		panelLabel = viewLabel,
		closeLabel,
		status,
		actions,
		view = $bindable(),
		viewKey,
		onoptions,
		onview,
		onclose,
		children
	}: Props = $props();

	const wide = new MediaQuery('min-width: 1024px');
	const tablet = new MediaQuery('min-width: 600px');
	const uid = $props.id();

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
	const dialog = $derived(tablet.current && view === 'dialog');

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

	function close() {
		open = false;
		onclose?.();
	}

	// An open panel collapses the navigation; the navigation comes back when the panel goes.
	const inFlow = $derived(wide.current && !dialog);
	$effect(() => {
		if (!inFlow) return;
		untrack(() => desk.panels++);
		return () => untrack(() => desk.panels--);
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

{#snippet content()}
	<div class="t-sidepanel-head">
		<div>
			<h2 id="{uid}-title">{title}</h2>
			{#if time}<span>{time}</span>{/if}
		</div>
		{@render optionsButton()}
		{@render viewButton()}
		<button class="t-iconbtn t-iconbtn--plain" aria-label={closeLabel} onclick={close}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg>
		</button>
	</div>
	{#if status}{@render status()}{/if}
	<div class="t-sidepanel-body">{@render children()}</div>
	{#if actions}<div class="t-sidepanel-acts">{@render actions()}</div>{/if}
{/snippet}

{#snippet sheetEnd()}
	{@render optionsButton()}
	{#if tablet.current}{@render viewButton()}{/if}
{/snippet}

{#if dialog}
	<Layer {open} role="dialog" class="t-dialog t-dialog--view" motion="panel" labelledby="{uid}-title" onclose={close}>
		{@render content()}
	</Layer>
{:else if wide.current}
	<aside class="t-sidepanel" aria-label={label}>
		{@render content()}
	</aside>
{:else}
	<Sheet bind:open {title} subtitle={time} {closeLabel} {onclose} headerEnd={sheetEnd} action={actions}>
		{#if status}{@render status()}{/if}
		{@render children()}
	</Sheet>
{/if}

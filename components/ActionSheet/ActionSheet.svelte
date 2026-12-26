<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import Layer from '../Layer/Layer.svelte';
	import Menu from '../Menu/Menu.svelte';
	import { release } from '../shared/sheet-drag';
	import { deprecated } from '../shared/deprecated';

	interface Action {
		value: string;
		label: string;
		danger?: boolean;
		/** Path data of a 960-unit icon, as in `t-ico`. */
		icon?: string;
		/** Shown but not available now: muted, focusable and announced as disabled; choosing it does nothing. */
		off?: boolean;
		/** Why an action is off, on a second line. */
		reason?: string;
	}

	interface Props {
		actions: Action[];
		title: string;
		closeLabel: string;
		label: string;
		trigger: Snippet;
		triggerClass?: string;
		open?: boolean;
		onselect?: (value: string) => void;
		/** @internal Only for HeadPill: the product that uses it is not told that ActionSheet leaves. Not public API. */
		internalUse?: boolean;
	}

	let {
		actions,
		title,
		closeLabel,
		label,
		trigger,
		triggerClass = '',
		open = $bindable(false),
		onselect,
		internalUse = false
	}: Props = $props();

	$effect(() => {
		if (!internalUse) deprecated({ component: 'ActionSheet', name: 'ActionSheet', replacement: 'Sheet', removedIn: '0.16.0' });
	});

	const uid = $props.id();
	const wide = new MediaQuery('min-width: 1024px');
	const desktop = $derived(wide.current);

	const ordered = $derived([...actions.filter((a) => !a.danger), ...actions.filter((a) => a.danger)]);
	const firstDanger = $derived(ordered.findIndex((a) => a.danger));
	const menuItems = $derived(ordered.map((a, i) => ({ ...a, separated: i === firstDanger })));

	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';

	let dy = $state(0);
	let startY = 0;
	let startAt = 0;
	let dragging = false;

	// The option that was chosen stays marked, as when it is pressed, until the sheet is gone.
	let marked: Element | undefined;

	function choose(value: string, option: Element) {
		if (actions.find((a) => a.value === value)?.off) return;
		open = false;
		onselect?.(value);
		// A product that keeps the sheet open has nothing leaving to mark.
		if (open) return;
		option.classList.add('is-active');
		marked = option;
	}

	// A sheet that is opened again before it is gone is the same one: it loses the mark.
	$effect(() => {
		if (open) marked?.classList.remove('is-active');
	});

	function down(event: PointerEvent) {
		dragging = true;
		startY = event.clientY;
		startAt = performance.now();
		(event.currentTarget as Element).setPointerCapture?.(event.pointerId);
	}

	function move(event: PointerEvent) {
		if (dragging) dy = Math.max(0, event.clientY - startY);
	}

	function up(event: PointerEvent) {
		if (!dragging) return;
		dragging = false;
		const height = (event.currentTarget as Element).closest('[role="dialog"]')?.getBoundingClientRect().height ?? 0;
		const verdict = release(dy, height, performance.now() - startAt);
		dy = 0;
		if (verdict === 'close') open = false;
	}
</script>

{#if desktop}
	<Menu bind:open {label} {trigger} {triggerClass} items={menuItems} {onselect} />
{:else}
	<button
		type="button"
		class={triggerClass}
		aria-haspopup="dialog"
		aria-expanded={open}
		aria-label={label}
		onclick={() => (open = true)}
	>
		{@render trigger()}
	</button>
	<Layer bind:open class="t-actsheet" {label} motion="sheet" style={dy ? `transform:translateY(${dy}px);transition:none` : undefined}>
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<span class="grab" style="touch-action:none" onpointerdown={down} onpointermove={move} onpointerup={up}></span>
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div class="t-sheet-head" style="touch-action:none" onpointerdown={down} onpointermove={move} onpointerup={up}>
			<button type="button" class="t-iconbtn" aria-label={closeLabel} onclick={() => (open = false)}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg>
			</button>
			<div><h4>{title}</h4></div>
			<span></span>
		</div>
		{#each ordered as action, i (action.value)}
			{#if i === firstDanger}<hr />{/if}
			<button
				type="button"
				class={[action.danger && 'danger', action.off && 'is-off']}
				aria-disabled={action.off ? 'true' : undefined}
				aria-describedby={action.off && action.reason ? `${uid}-${action.value}` : undefined}
				data-initial={i === 0 ? '' : undefined}
				onclick={(event) => choose(action.value, event.currentTarget)}
			>{#if action.icon}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={action.icon} /></svg>{/if}{#if action.off && action.reason}<span class="t-menu-two">{action.label}<small id="{uid}-{action.value}">{action.reason}</small></span>{:else}{action.label}{/if}</button
			>
		{/each}
	</Layer>
{/if}

<script module lang="ts">
	import { untrack } from 'svelte';

	interface Live {
		section: boolean;
		close: () => void;
	}

	const live: Live[] = [];
	const MAX_SECTIONS = 2;
	// How many sections are open: the sheet under them steps aside to the left.
	let sections = $state(0);

	function register(entry: Live) {
		if (!entry.section) {
			for (const other of [...live]) other.close();
		} else {
			const sections = live.filter((other) => other.section);
			if (sections.length >= MAX_SECTIONS) sections[sections.length - 1].close();
		}
		live.push(entry);
		if (entry.section) untrack(() => sections++);
		return () => {
			const at = live.indexOf(entry);
			if (at >= 0) live.splice(at, 1);
			if (entry.section) untrack(() => sections--);
		};
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import Layer from './Layer.svelte';
	import Dialog from './Dialog.svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { release } from './sheet-drag';
	import { milliseconds, token } from './motion';

	interface Props {
		open?: boolean;
		size?: 'half' | 'full';
		title: string;
		subtitle?: string;
		closeLabel: string;
		/** The name of the back arrow of a section. */
		backLabel?: string;
		section?: boolean;
		dirty?: boolean;
		/** The action is saving: the sheet does not close until it ends. */
		busy?: boolean;
		discardTitle?: string;
		discardMessage?: string;
		discardLabel?: string;
		keepLabel?: string;
		onclose?: () => void;
		/** With an `action`, the body and the action are one form: Enter in a single-line field submits it. When set, the sheet cancels the native submit and calls it. */
		onsubmit?: (event: SubmitEvent) => void;
		/** Where the form goes without script, and how. */
		formaction?: string;
		formmethod?: string;
		headerEnd?: Snippet;
		action?: Snippet;
		children: Snippet;
	}

	let {
		open = $bindable(false),
		size = $bindable('half'),
		title,
		subtitle,
		closeLabel,
		backLabel = 'Regresar',
		section = false,
		dirty = false,
		busy = false,
		discardTitle = '¿Descartar los cambios?',
		discardMessage = 'Los cambios que no guardaste se perderán.',
		discardLabel = 'Descartar',
		keepLabel = 'Seguir editando',
		onclose,
		onsubmit,
		formaction,
		formmethod,
		headerEnd,
		action,
		children
	}: Props = $props();

	const BACK = 'm313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';

	const wide = new MediaQuery('min-width: 1024px');
	const desktop = $derived(wide.current);

	// The phone keyboard covers the bottom of the window but not of the layout, so a sheet that sits on the bottom edge goes
	// up by what the keyboard takes: the focused field and the action stay in view (15b Screen flows, Keyboard). A change
	// smaller than this is the browser bar growing and shrinking, not a keyboard.
	const KEYBOARD = 100;
	let lift = $state(0);

	$effect(() => {
		const visual = window.visualViewport;
		if (!open || desktop || !visual) {
			lift = 0;
			return;
		}
		const follow = () => {
			const taken = Math.round(window.innerHeight - visual.height - visual.offsetTop);
			lift = taken >= KEYBOARD ? taken : 0;
		};
		follow();
		visual.addEventListener('resize', follow);
		visual.addEventListener('scroll', follow);
		return () => {
			visual.removeEventListener('resize', follow);
			visual.removeEventListener('scroll', follow);
			lift = 0;
		};
	});

	let confirming = $state(false);
	let dy = $state(0);
	let drag: { startY: number; startAt: number; fromBody: boolean; height: number } | undefined;

	function finish() {
		if (busy) return;
		open = false;
		onclose?.();
	}

	function attempt() {
		if (busy) return;
		if (dirty) confirming = true;
		else finish();
	}

	$effect(() => {
		if (!open) return;
		return register({ section, close: finish });
	});

	// Pulling up has to resist: the sheet moves a quarter of what the finger moves (12 Motion, Rules).
	const PULL_RESISTANCE = 4;
	// How far the finger went, which is what decides whether the sheet closes or expands.
	let pulled = 0;
	// After letting go it returns with the spring, as what the hand moved does; stepping aside keeps its ease.
	let sprung = $state(false);

	function down(event: PointerEvent, fromBody = false) {
		if (desktop || section || size === 'full') return;
		sprung = false;
		const body = event.currentTarget as HTMLElement;
		if (fromBody && body.scrollTop > 0) return;
		const panel = body.closest('[role="dialog"]');
		drag = {
			startY: event.clientY,
			startAt: performance.now(),
			fromBody,
			height: panel?.getBoundingClientRect().height ?? 0
		};
	}

	// A finger on the content scrolls it. Only when the content is already at the top does pulling down take
	// the gesture, and that has to cancel the scroll, which a passive listener cannot do.
	function content(node: HTMLElement) {
		let touch: { startY: number; startAt: number; height: number; dragging: boolean } | undefined;
		const start = (event: TouchEvent) => {
			if (desktop || section || size === 'full') return;
			sprung = false;
			const panel = node.closest('[role="dialog"]');
			touch = {
				startY: event.touches[0].clientY,
				startAt: performance.now(),
				height: panel?.getBoundingClientRect().height ?? 0,
				dragging: false
			};
		};
		const drag = (event: TouchEvent) => {
			if (!touch) return;
			const delta = event.touches[0].clientY - touch.startY;
			if (!touch.dragging) {
				if (delta > 0 && node.scrollTop <= 0) touch.dragging = true;
				else if (delta < 0 || node.scrollTop > 0) touch = undefined;
			}
			if (!touch?.dragging) return;
			event.preventDefault();
			dy = delta;
		};
		const end = () => {
			if (!touch?.dragging) {
				touch = undefined;
				return;
			}
			const verdict = release(dy, touch.height, performance.now() - touch.startAt);
			touch = undefined;
			dy = 0;
			sprung = true;
			if (verdict === 'close') attempt();
		};
		node.addEventListener('touchstart', start, { passive: true });
		node.addEventListener('touchmove', drag, { passive: false });
		node.addEventListener('touchend', end);
		node.addEventListener('touchcancel', end);
		return () => {
			node.removeEventListener('touchstart', start);
			node.removeEventListener('touchmove', drag);
			node.removeEventListener('touchend', end);
			node.removeEventListener('touchcancel', end);
		};
	}

	function move(event: PointerEvent) {
		if (!drag) return;
		const delta = event.clientY - drag.startY;
		if (drag.fromBody && delta < 0) {
			drag = undefined;
			dy = 0;
			return;
		}
		pulled = delta;
		dy = delta < 0 ? delta / PULL_RESISTANCE : delta;
	}

	function up() {
		if (!drag) return;
		const verdict = release(pulled, drag.height, performance.now() - drag.startAt);
		drag = undefined;
		dy = 0;
		sprung = true;
		if (verdict === 'close') attempt();
		else if (verdict === 'expand') size = 'full';
	}

	// A drag follows the finger with no transition; letting go, growing and stepping aside to a section
	// use the 400 slide of 05b Sheets.
	const layout = $derived(
		desktop
			? 'left:50%;right:auto;bottom:auto;top:50%;width:560px;max-width:100%;max-height:calc(100% - 48px);transform:translate(-50%,-50%);border-radius:var(--radius-block)'
			: [
					lift ? `bottom:${lift}px` : '',
					size === 'half' ? (lift ? `max-height:min(66.67%, calc(100% - ${lift}px))` : 'max-height:66.67%') : '',
					dy ? `transform:translateY(${dy}px)` : !section && sections > 0 ? 'transform:translateX(-100%)' : '',
					dy ? 'transition:none' : `transition:transform var(--motion-slide) var(${sprung ? '--spring' : '--ease-out'})`
				]
					.filter(Boolean)
					.join(';')
	);

	let bounds = $state<HTMLElement>();
	let height = 0;

	// Growing to full height is a height animation, upward because the sheet sits on the bottom edge.
	$effect(() => {
		void size;
		const panel = bounds?.closest<HTMLElement>('[role="dialog"]');
		if (!panel) return;
		const before = height;
		height = panel.getBoundingClientRect().height;
		const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
		const duration = milliseconds(token(panel, '--motion-slide'));
		if (before && before !== height && duration && !calm && panel.animate) {
			panel.animate([{ height: `${before}px` }, { height: `${height}px` }], {
				duration,
				easing: token(panel, '--ease-out')
			});
		}
	});
</script>

{#snippet body()}
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="body"
		bind:this={bounds}
		{@attach content}
		onpointerdown={(event) => event.pointerType !== 'touch' && down(event, true)}
		onpointermove={move}
		onpointerup={up}
	>
		{@render children()}
	</div>
{/snippet}

<Layer
	bind:open
	class={size === 'full' && !desktop ? 't-sheet t-sheet--full' : 't-sheet'}
	label={title}
	motion="sheet"
	style={layout}
	from={section ? 'right' : undefined}
	beforeclose={() => {
		if (busy) return false;
		if (!dirty) return true;
		confirming = true;
		return false;
	}}
	onclose={() => onclose?.()}
>
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<span class="grab" style="touch-action:none" onpointerdown={down} onpointermove={move} onpointerup={up}></span>
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div class="t-sheet-head" style="touch-action:none" onpointerdown={down} onpointermove={move} onpointerup={up}>
		<button type="button" class="t-iconbtn" aria-label={section ? backLabel : closeLabel} aria-disabled={busy ? 'true' : undefined} onclick={attempt}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={section ? BACK : CLOSE} /></svg>
		</button>
		<div>
			<h4>{title}</h4>
			{#if subtitle}<span>{subtitle}</span>{/if}
		</div>
		{#if headerEnd}{@render headerEnd()}{:else}<span></span>{/if}
	</div>
	{#if action}
		<!-- The action belongs to the sheet's form, so Enter in a field submits it; the form adds no box of its own. -->
		<form
			style="display:contents"
			action={formaction}
			method={formmethod}
			onsubmit={(event) => {
				if (!onsubmit) return;
				event.preventDefault();
				onsubmit(event);
			}}
		>
			{@render body()}
			{@render action()}
		</form>
	{:else}
		{@render body()}
	{/if}
</Layer>

{#if dirty}
	<Dialog
		bind:open={confirming}
		destructive
		title={discardTitle}
		message={discardMessage}
		confirmLabel={discardLabel}
		cancelLabel={keepLabel}
		onconfirm={finish}
	/>
{/if}

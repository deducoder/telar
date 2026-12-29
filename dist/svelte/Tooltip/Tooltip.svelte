<script lang="ts" module>
	export { tipOf };
</script>

<script lang="ts">
	import '../shared/hold.js';
	import { untrack, type Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { deprecated } from '../shared/deprecated';
	import { createTip, GAP, heldBy, holdTip, type Inside, type Tip } from '../shared/tip.svelte';

	interface Props {
		/** What appears next to the control inside it. */
		text?: string;
		/** The name of the button that it draws: its `aria-label` and the text of its tooltip. */
		label?: string;
		/** The classes of the button that it draws. */
		buttonClass?: string;
		/** The control; with `label`, the icon. */
		children: Snippet;
	}
	type Around = Pick<Props, 'children'> & { text: string; label?: undefined; buttonClass?: undefined };
	type Drawn = Omit<HTMLButtonAttributes, 'class' | 'children' | 'aria-label'> & Omit<Props, 'text' | 'label'> & { label: string; text?: undefined };

	let { text, label, buttonClass = 't-iconbtn', children, ...rest }: Around | Drawn = $props();

	$effect(() => {
		if (label !== undefined) deprecated({ component: 'Tooltip', name: 'label', replacement: 'IconButton', removedIn: '0.17.0' });
	});

	const uid = $props.id();
	/** It draws no button: it is around a control of the product. It is one or the other for good. */
	const loose = untrack(() => label === undefined);
	const inside = $state<Inside>({ pieces: new Set(), first: control });
	// With no text, the one of the `IconButton` that it is around
	const said = $derived(label ?? (text || (inside.control ? [...inside.pieces].find((piece) => piece.at() === inside.control)?.says() : '') || ''));
	// Another `Tooltip` around this one is quiet over it
	heldBy({ at: () => around ?? button?.parentElement ?? undefined, says: () => said });
	if (loose) holdTip(inside);

	let button = $state<HTMLButtonElement>();
	let around = $state<HTMLElement>();

	const NATIVE = 'button,a[href],input:not([type="hidden"]),select,textarea,summary';
	const CONTROL = `${NATIVE},[tabindex]`;
	const LAYER = '[role="dialog"],[role="alertdialog"],[role="menu"],dialog,.t-veil';
	const within = (one: Element, selector: string) => {
		const found = one.closest(selector);
		return !!found && found !== around && around!.contains(found);
	};
	/** The first control that a person reaches: not one out of the way of the keyboard, hidden, or in a layer that opens from here. */
	function control(): HTMLElement | undefined {
		return [...(around?.querySelectorAll<HTMLElement>(CONTROL) ?? [])].find((one) => one.getAttribute('tabindex') !== '-1' && !within(one, `[hidden],[inert],[aria-hidden="true"],${LAYER}`));
	}
	/** What a screen reader describes with the text: the control or, when it is one of a group, all the group. */
	function described(): HTMLElement | undefined {
		const first = control();
		let whole = first;
		for (let one = first?.parentElement; one && one !== around; one = one.parentElement) if (one.matches('fieldset,[role="group"],[role="radiogroup"]')) whole = one;
		return whole;
	}
	/** Whether the text is of what is there: not of a layer that opens from here, nor of something with a text of its own. */
	function ours(target: EventTarget | null) {
		const one = target as Element;
		if (within(one, LAYER)) return false;
		const words = one.closest('.t-tip');
		if (words && words.id !== uid) return false;
		const first = control();
		return ![...inside.pieces].some((piece) => piece.at() !== first && piece.at()?.contains(one) && piece.says());
	}
	/** What the text is next to: all that is inside, as a field with its label, but not an input that is there only for a screen reader. */
	const beside = () => (loose ? ([...(around?.children ?? [])].find((one) => one.id !== uid && one.getBoundingClientRect().width > 1) as HTMLElement | undefined) ?? control() ?? undefined : button);

	// A menu or a panel that is open is what its button says then
	const opened = () => !!around?.querySelector('[aria-haspopup][aria-expanded="true"]');
	// What the keyboard showed it for: Safari does not tell of the focus of an element that is taken out of the page
	let held: Element | undefined;
	const tip = createTip(beside, { loose, can: () => !loose || (!!said && !opened() && held?.isConnected !== false) });

	// What is inside may not be all of this text: it is looked at each time the pointer goes from one element to another
	let over = false;
	function move(event: PointerEvent) {
		const now = ours(event.target);
		if (now === over) return;
		over = now;
		if (over) held = undefined;
		(over ? tip.enter : tip.leave)(event);
	}
	function leave(event: PointerEvent) {
		over = false;
		tip.leave(event);
	}
	function down(event: PointerEvent) {
		held = undefined;
		tip.down(event, ours(event.target));
	}
	function focus({ target }: FocusEvent) {
		const one = target as HTMLElement;
		held = one;
		if (!ours(one)) tip.hide();
		// The focus of an element that is not a control, as the box of a picker takes it from a press, is of nobody
		else if (one.matches(NATIVE) || one.tabIndex >= 0 || one.matches('[role="radio"]')) tip.focus(one);
	}

	const plain = (texts: string[]) => texts.join(' ').replace(/\s+/g, ' ').trim();
	/** What a screen reader reads of an element. */
	function heard(element: Element): string {
		const copy = element.cloneNode(true) as Element;
		for (const hidden of copy.querySelectorAll('[aria-hidden="true"]')) hidden.remove();
		return copy.textContent ?? '';
	}
	function nameOf(one: HTMLElement): string {
		const by = one.getAttribute('aria-labelledby')?.split(/\s+/).flatMap((id) => document.getElementById(id) ?? []);
		if (by?.length) return plain(by.map(heard));
		const { labels } = one as HTMLInputElement;
		return plain(one.hasAttribute('aria-label') ? [one.getAttribute('aria-label')!] : [...(labels?.length ? labels : [one])].map(heard));
	}

	// The text is one more description of the control, after the ones it has, and none when it only says its name again. The product, or a
	// piece of Telar, may write its descriptions again, change its name or draw another control
	$effect(() => {
		if (!around) return;
		// The name of an `IconButton` is already heard: only a text of the product describes
		const words = plain([text ?? '']);
		let last: HTMLElement | undefined;
		// Only its own id, and only when it is missing or left over: where it is among the others is of whoever wrote them, as another `Tooltip`
		const write = (one: HTMLElement, wants: boolean) => {
			const ids = (one.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
			if (ids.includes(uid) === wants) return;
			const next = wants ? [...ids, uid] : ids.filter((id) => id !== uid);
			if (next.length) one.setAttribute('aria-describedby', next.join(' '));
			else one.removeAttribute('aria-describedby');
		};
		const describe = () => {
			inside.control = control() ?? null;
			const one = described();
			if (last && last !== one) write(last, false);
			last = one;
			if (one) write(one, !!words && words !== nameOf(one));
		};
		describe();
		const seen = new MutationObserver(describe);
		// What changes the control, its name or its descriptions
		const attributeFilter = ['aria-describedby', 'aria-label', 'aria-labelledby', 'aria-hidden', 'hidden', 'href', 'inert', 'role', 'tabindex', 'type'];
		seen.observe(around, { attributes: true, attributeFilter, characterData: true, childList: true, subtree: true });
		return () => {
			seen.disconnect();
			if (last) write(last, false);
		};
	});
</script>

<!-- The text, after what it is next to, with the arrow that points at it. A screen reader hears it from its button -->
{#snippet tipOf(tip: Tip, text: string, id?: string)}
	<span
		{id}
		{@attach tip.attach}
		class="t-tip"
		class:t-tip--start={tip.side === 'start'}
		class:t-tip--end={tip.side === 'end'}
		aria-hidden="true"
		style:opacity={tip.open ? '1' : '0'}
		style:visibility={tip.open ? 'visible' : 'hidden'}
		style:transition={tip.open ? 'opacity var(--motion-fast) var(--ease-out)' : undefined}
		style:pointer-events={tip.open ? 'auto' : 'none'}
		style:position={tip.rests ? 'fixed' : undefined}
		style:transform={tip.rests ? 'none' : undefined}
		style:left={tip.rests ? '0' : tip.over ? `${tip.over.left}px` : undefined}
		style:bottom={tip.rests || tip.below || tip.over ? 'auto' : undefined}
		style:top={tip.rests ? '0' : tip.over ? `${tip.over.top}px` : tip.below ? `calc(100% + ${GAP}px)` : undefined}
		onpointerenter={tip.stay}
		onpointerleave={tip.go}
	>
		{text}<i class={['t-arrow', !tip.below && 't-arrow--down']} style:left={tip.points === undefined ? undefined : `${tip.points}px`}></i>
	</span>
{/snippet}

{#if loose}
	<!-- No box: the control stays as if nothing were around it -->
	<span
		bind:this={around}
		class="t-tipped"
		onpointerover={move}
		onpointerleave={leave}
		onpointerdown={down}
		onpointerup={tip.release}
		onpointercancel={tip.release}
		onfocusin={focus}
		onfocusout={tip.hide}
	>
		<!-- With no space between them: in a sentence it would be seen after the control -->
		{@render children()}{@render tipOf(tip, said, uid)}
	</span>
{:else}
	<span class="t-tipwrap">
		<button
			bind:this={button}
			type="button"
			{...rest}
			class={buttonClass}
			aria-label={label}
			onpointerenter={(event) => {
				tip.enter(event);
				rest.onpointerenter?.(event);
			}}
			onpointerleave={(event) => {
				tip.leave(event);
				rest.onpointerleave?.(event);
			}}
			onpointerdown={(event) => {
				tip.down(event);
				rest.onpointerdown?.(event);
			}}
			onpointerup={(event) => {
				tip.release(event);
				rest.onpointerup?.(event);
			}}
			onpointercancel={(event) => {
				tip.release(event);
				rest.onpointercancel?.(event);
			}}
			onfocus={(event) => {
				tip.focus(event.currentTarget);
				rest.onfocus?.(event);
			}}
			onblur={(event) => {
				tip.hide();
				rest.onblur?.(event);
			}}
		>
			{@render children()}
		</button>
		{@render tipOf(tip, said)}
	</span>
{/if}

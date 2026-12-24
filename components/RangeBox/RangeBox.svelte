<script lang="ts">
	import type { Snippet } from 'svelte';
	import '../shared/hold.js';
	import { onFree } from '../shared/leave';
	import { holdBox } from '../shared/range-box';

	interface Props {
		/** The ids of what the range says under its boxes. */
		describedby?: string;
		/** The period is wrong, so both boxes are. */
		wrong?: boolean;
		/** It is the second box: what it opens ends where it ends. */
		last?: boolean;
		/** What is wrong with this box alone; `true` only draws its border. */
		ontell: (error: string | boolean | undefined) => void;
		/** The focus came to the box from another place. */
		onenter?: () => void;
		/** The person left the box, or said with Enter that it is ready. */
		onleft: () => void;
		/** The piece of its datum. */
		children: Snippet;
	}

	let { describedby, wrong = false, last = false, ontell, onenter, onleft, children }: Props = $props();

	let box = $state<HTMLElement>();
	/** The box and what its piece opens are one: from one to the other is not leaving. */
	const within = (at: EventTarget | null) => !!box?.contains(at as Node | null);

	holdBox({
		get describedby() {
			return describedby;
		},
		get wrong() {
			return wrong;
		},
		get last() {
			return last;
		},
		tell: (error) => ontell(error)
	});

	// What the range says moves what is under it, so it waits for nobody to be pressing
	let turn: ReturnType<typeof onFree> | undefined;
	$effect(() => {
		const mine = (turn = onFree());
		return () => mine.stop();
	});

	function away() {
		// A panel that closes gives the focus back in another turn
		setTimeout(() => within(document.activeElement) || turn?.run(() => within(document.activeElement) || onleft()));
	}
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	bind:this={box}
	onfocusin={(event) => within(event.relatedTarget) || onenter?.()}
	onfocusout={away}
	onkeydown={(event) => {
		// Once the piece has taken what is written
		if (event.key === 'Enter' && !event.isComposing && event.target instanceof HTMLInputElement) setTimeout(() => box && onleft());
	}}
>
	{@render children()}
</div>

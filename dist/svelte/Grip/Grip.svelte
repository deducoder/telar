<script lang="ts">
	import '../shared/hold.js';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLButtonAttributes, 'class' | 'type' | 'aria-label' | 'aria-pressed' | 'children'> {
		/** Label of the handle, e.g. "Move". */
		label: string;
		/** Space lifted the row. */
		onlift?: () => void;
		/** The arrows ask to move the row one place: -1 up, 1 down. */
		onmove?: (step: -1 | 1) => void;
		/** Space or Enter dropped the row where it is. */
		ondrop?: () => void;
		/** Escape asks to put the row back where it was. */
		oncancel?: () => void;
	}

	let { label, onlift, onmove, ondrop, oncancel, onkeydown, onblur, ...rest }: Props = $props();

	const DRAG_INDICATOR =
		'M360-160q-33 0-56.5-23.5T280-240q0-33 23.5-56.5T360-320q33 0 56.5 23.5T440-240q0 33-23.5 56.5T360-160Zm240 0q-33 0-56.5-23.5T520-240q0-33 23.5-56.5T600-320q33 0 56.5 23.5T680-240q0 33-23.5 56.5T600-160ZM360-400q-33 0-56.5-23.5T280-480q0-33 23.5-56.5T360-560q33 0 56.5 23.5T440-480q0 33-23.5 56.5T360-400Zm240 0q-33 0-56.5-23.5T520-480q0-33 23.5-56.5T600-560q33 0 56.5 23.5T680-480q0 33-23.5 56.5T600-400ZM360-640q-33 0-56.5-23.5T280-720q0-33 23.5-56.5T360-800q33 0 56.5 23.5T440-720q0 33-23.5 56.5T360-640Zm240 0q-33 0-56.5-23.5T520-720q0-33 23.5-56.5T600-800q33 0 56.5 23.5T680-720q0 33-23.5 56.5T600-640Z';

	let lifted = $state(false);

	function drop() {
		lifted = false;
		ondrop?.();
	}

	function keydown(e: KeyboardEvent & { currentTarget: EventTarget & HTMLButtonElement }) {
		onkeydown?.(e);
		if (e.defaultPrevented) return;
		if (e.key === ' ' || e.key === 'Enter') {
			e.preventDefault();
			if (lifted) drop();
			else if (e.key === ' ') {
				lifted = true;
				onlift?.();
			}
		} else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
			e.preventDefault();
			onmove?.(e.key === 'ArrowUp' ? -1 : 1);
		} else if (e.key === 'Escape' && lifted) {
			e.preventDefault();
			lifted = false;
			oncancel?.();
		}
	}

	function blur(e: FocusEvent & { currentTarget: EventTarget & HTMLButtonElement }) {
		onblur?.(e);
		const grip = e.currentTarget;
		// Moving the row in the page blurs the handle for a moment: only a focus that stays away drops it
		setTimeout(() => {
			if (lifted && document.activeElement !== grip) drop();
		});
	}
</script>

<button
	{...rest}
	type="button"
	class="t-grip"
	aria-label={label}
	aria-pressed={lifted}
	onkeydown={keydown}
	onblur={blur}
>
	<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={DRAG_INDICATOR} /></svg>
</button>

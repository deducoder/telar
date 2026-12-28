<script lang="ts">
	import '../shared/hold.js';
	import type { HTMLAttributes } from 'svelte/elements';
	import { warnOnce } from '../shared/deprecated';

	interface Props extends Omit<HTMLAttributes<HTMLSpanElement>, 'class' | 'children' | 'aria-hidden'> {
		/** The form of what will arrive: a rectangle unless another is asked for. A `line` is one of text, 12 high. */
		shape?: 'rectangle' | 'line' | 'pill' | 'circle';
		/** The corners of a `rectangle`, named as their radius token: those of a card without it. With another shape it does nothing. */
		radius?: 'card' | 'photo' | 'inner' | 'block';
		/** How wide it is: a number is px, a string is any CSS size. Without it, as wide as its place. */
		width?: number | string;
		/** How high it is, as `width`. A shape needs it, or a `style` that gives it one (`aspect-ratio`). A line has its own, and a circle takes one of the two. */
		height?: number | string;
	}

	let { shape = 'rectangle', radius, width, height, style, ...rest }: Props = $props();

	const length = (size: number | string) => (typeof size === 'number' ? `${size}px` : size);
	const circle = $derived(shape === 'circle');
	/** The style of the product goes last: it wins. */
	const own = $derived([width !== undefined && `width:${length(width)}`, height !== undefined && !(circle && width !== undefined) && `height:${length(height)}`, radius && shape === 'rectangle' && `border-radius:var(--radius-${radius})`, style].filter(Boolean).join(';') || undefined);

	$effect(() => {
		if (shape !== 'line' && height === undefined && !(circle && width !== undefined) && !style) warnOnce('Skeleton', 'a shape needs `height`, and a circle, `width` or `height`; a `style` can give it too. Without it, it is not seen.');
	});
</script>

<span {...rest} class={['t-skel', shape !== 'rectangle' && `t-skel--${shape}`]} style={own} aria-hidden="true"></span>

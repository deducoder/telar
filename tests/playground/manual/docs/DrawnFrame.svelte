<script lang="ts">
	import { untrack } from 'svelte';
	import type { DrawnWindow, Props as Given } from '../attempt';

	interface Props {
		/** What it draws: `sheets/sheet`. */
		file: string;
		/** Another one draws the example again from the start. */
		turn: number | string;
		mode: 'light' | 'dark';
		title: string;
		/** Its height, in pixels: with two, the first is for a box wider than 760. */
		drawn: number | [wide: number, narrow: number];
		/** The props of an example that a person tries: a new one changes the piece as it is, open. */
		given?: Given;
		/** The piece is open. */
		ondrawn?: () => void;
		frame?: HTMLIFrameElement;
	}

	/** The window of an example that is drawn open in its box (`DrawnPage`): as wide as the box, with nothing of a phone around it. Its box is a container of its width. */
	let { file, turn, mode, title, drawn, given, ondrawn, frame = $bindable() }: Props = $props();

	const heights = $derived([drawn].flat());
	// Its address never changes, or it would load again: what it draws next goes in the `data-` of the iframe
	const opensAt = untrack(() => `?drawn=${file}&theme=${mode}`);
	const listen = (node: HTMLElement) => {
		const say = () => ondrawn?.();
		node.addEventListener('drawn', say);
		return () => node.removeEventListener('drawn', say);
	};
	const give = (node: DrawnWindow) => {
		node.given = given;
		node.dispatchEvent(new Event('given'));
	};
</script>

<iframe bind:this={frame} src={opensAt} title="Ejemplo de {title}" loading="lazy" style:--wide="{heights[0]}px" style:--narrow="{heights.at(-1)}px" data-file={file} data-turn={turn} data-mode={mode} {@attach listen} {@attach give}></iframe>

<style>
	iframe {
		display: block;
		width: 100%;
		max-width: none;
		height: var(--narrow);
		border: 0;
	}
	@container (min-width: 761px) {
		iframe {
			height: var(--wide);
		}
	}
</style>

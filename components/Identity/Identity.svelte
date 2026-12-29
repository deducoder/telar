<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';

	interface Props {
		/** The photo, for the public page: it is only shown. Without it, and without `upload`, no circle is drawn: the name starts at the top. */
		image?: string;
		/** What the photo shows: it has meaning, so it is never empty. */
		alt?: string;
		/** The picture is a logo: it fills the circle edge to edge, centered, and where it is transparent the background of the cards shows. One that is not square is cropped at its sides. A round upload shows it the same. */
		logo?: boolean;
		name: string;
		/** The line that describes the business; without it nothing is drawn. */
		line?: string;
		/** Where the owner changes the photo: the round FileUpload goes here, in place of the picture. */
		upload?: Snippet;
	}

	let { image, alt = '', logo = false, name, line, upload }: Props = $props();
</script>

<div class={['t-ident', logo && 't-ident--logo']}>
	{#if upload}{@render upload()}{:else if image}<img class="t-ident-img t-img" src={image} {alt} />{/if}
	<h2>{name}</h2>
	{#if line}<p>{line}</p>{/if}
</div>

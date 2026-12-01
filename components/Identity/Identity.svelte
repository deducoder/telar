<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';

	interface Props {
		/** The photo, for the public page: it is only shown. */
		image?: string;
		/** What the photo shows: it has meaning, so it is never empty. */
		alt?: string;
		name: string;
		/** The line that describes the business; without it nothing is drawn. */
		line?: string;
		/** Where the owner changes the photo: the round Upload goes here, in place of the picture. */
		upload?: Snippet;
	}

	let { image, alt = '', name, line, upload }: Props = $props();
</script>

<div class="t-ident">
	{#if upload}{@render upload()}{:else}<img class="t-ident-img t-img" src={image} {alt} />{/if}
	<h2>{name}</h2>
	{#if line}<p>{line}</p>{/if}
</div>

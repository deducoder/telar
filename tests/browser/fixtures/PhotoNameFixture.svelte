<script lang="ts">
	// A card with a square photo of the product, with its photo, without it and without it and a long name: the name goes in the place of the photo
	let { theme = 'light' }: { theme?: string } = $props();
	const LONG = 'Un nombre muy largo que no cabe en tres renglones del lugar de una foto y que por eso termina con puntos';
</script>

{#snippet card(id: string, photo: boolean, name: string)}
	<div class="t-card" {id} style="width:171px">
		{#if photo}<span class="photo t-img"></span>{:else}<span class="photo t-img t-img--empty"><span class="t-img-name" aria-hidden="true">{name}</span></span>{/if}
		<h4>{name}</h4>
	</div>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;align-items:flex-start;gap:16px">
	{@render card('with', true, 'Elemento uno')}
	{@render card('without', false, 'Elemento uno')}
	{@render card('long', false, LONG)}
</div>

<style>
	.photo { aspect-ratio: 1 / 1; }
</style>

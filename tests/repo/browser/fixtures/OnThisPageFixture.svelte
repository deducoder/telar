<script lang="ts">
	import { onMount } from 'svelte';
	import OnThisPage from '../../../../components/OnThisPage.svelte';

	// `compact` is the row of a phone; `late` gives the list when the headings arrive, as the manual does once it has read them
	// `bar` is the variant with progress, under the same header as the row
	let { theme = 'light', compact = '', late = '', bar = '' }: { theme?: string; compact?: string; late?: string; bar?: string } = $props();
	const position = (n: number, total: number) => `${n} de ${total}`;
	const sections = [
		{ id: 'uno', title: 'Uno' },
		{ id: 'uno-a', title: 'Uno A', sub: true },
		{ id: 'dos', title: 'Dos' },
		{ id: 'tres', title: 'Tres' },
		{ id: 'cuatro', title: 'Cuatro' }
	];
	// Under the bar, or under the bar and the row of a phone: where a jump leaves a heading
	const narrow = compact === '1' || bar === '1';
	const margin = narrow ? 144 : 80;
	let drawn = $state(late !== '1');
	onMount(() => {
		if (!drawn) queueMicrotask(() => (drawn = true));
	});
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text)">
	<header style="position:sticky;top:0;height:64px;background:var(--surface-alt);z-index:2">Barra</header>
	{#if bar === '1'}
		<div style="position:sticky;top:64px;z-index:1"><OnThisPage sections={drawn ? sections : []} label="En esta página" closeLabel="Cerrar" progress {position} previousLabel="Sección anterior" nextLabel="Sección siguiente" /></div>
	{:else if compact === '1'}
		<div style="position:sticky;top:64px;z-index:1;padding:8px 16px;background:var(--surface)"><OnThisPage sections={drawn ? sections : []} label="En esta página" closeLabel="Cerrar" compact /></div>
	{:else}
		<aside style="position:fixed;top:88px;right:24px;width:224px"><OnThisPage sections={drawn ? sections : []} label="En esta página" closeLabel="Cerrar" /></aside>
	{/if}
	{#if drawn}
		<main style="padding:0 16px;{narrow ? '' : 'margin-right:272px'}">
			{#each sections as one, index (one.id)}
				{#if one.sub}
					<h3 id={one.id} style="margin:0;scroll-margin-top:{margin}px">{one.title}</h3>
					<div style="height:500px"></div>
				{:else}
					<h2 id={one.id} style="margin:0;scroll-margin-top:{margin}px">{one.title}</h2>
					<div style="height:{index === sections.length - 1 ? 200 : 700}px"></div>
				{/if}
			{/each}
		</main>
	{/if}
</div>

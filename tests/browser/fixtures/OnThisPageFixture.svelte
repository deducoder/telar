<script lang="ts">
	import { onMount } from 'svelte';
	import OnThisPage from '../../../components/OnThisPage/OnThisPage.svelte';

	// `compact` is the row of a phone; `late` gives the list when the headings arrive, as the manual does once it has read them
	// `bar` is the variant with progress, under the same header as the row
	// `crumbs` puts the title of the page over the bar and gives the bar two levels and that title
	// `route` gives it that title and the levels of the page, as links; `__route` changes them, as a router does without loading the page
	// `boxed` puts the sections in a box of 300 that scrolls on its own, with the bar over it, in a page that scrolls too
	// `named` is a longer name for the third section, for the bar to take it in two lines
	// `pills` is the row of pills that stays at the top of the page, with names long enough for the row to slide
	let { theme = 'light', compact = '', late = '', bar = '', crumbs = '', route = '', boxed = '', pills = '', named = '' }: { theme?: string; compact?: string; late?: string; bar?: string; crumbs?: string; route?: string; boxed?: string; pills?: string; named?: string } = $props();
	// svelte-ignore state_referenced_locally
	let levels = $state(route);
	(window as unknown as { __route: (next: string) => void }).__route = (next) => (levels = next);
	const long = [
		{ id: 'destacados', title: 'Destacados' },
		{ id: 'uno', title: 'Sección uno' },
		{ id: 'uno-a', title: 'Sección uno A', sub: true },
		{ id: 'dos', title: 'Sección dos' },
		{ id: 'tres', title: 'Sección tres' },
		{ id: 'cuatro', title: 'Sección cuatro' },
		{ id: 'cinco', title: 'Sección cinco' }
	];
	const position = (n: number, total: number) => `${n} de ${total}`;
	const sections = $derived([
		{ id: 'uno', title: 'Uno' },
		{ id: 'uno-a', title: 'Uno A', sub: true },
		{ id: 'dos', title: named || 'Dos' },
		{ id: 'tres', title: 'Tres' },
		{ id: 'cuatro', title: 'Cuatro' }
	]);
	// Under the bar, or under the bar and the row of a phone: where a jump leaves a heading
	const narrow = compact === '1' || bar === '1';
	const margin = narrow ? 144 : 80;
	let drawn = $state(late !== '1');
	onMount(() => {
		if (!drawn) queueMicrotask(() => (drawn = true));
	});
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text)">
	{#if pills === '1' && boxed === '1'}
		<!-- The row and its sections in a box that scrolls on its own: the row sticks to the top of that box -->
		<div style="height:120px"></div>
		<div data-box style="height:420px;overflow-y:auto;padding:0 16px">
			<OnThisPage sections={long} label="En esta página" closeLabel="Cerrar" pills />
			{#each long as one, index (one.id)}
				<svelte:element this={one.sub ? 'h3' : 'h2'} id={one.id} style="margin:0">{one.title}</svelte:element>
				<div style="height:{index === long.length - 1 ? 200 : 600}px"></div>
			{/each}
		</div>
	{:else if pills === '1'}
		<!-- The row goes in the flow of the page, not in a box of its own, or it would stick only inside that box -->
		<main style="padding:0 16px">
			<h1 style="margin:0;padding:24px 0">Colección</h1>
			<OnThisPage sections={long} label="En esta página" closeLabel="Cerrar" pills />
			{#each long as one, index (one.id)}
				<svelte:element this={one.sub ? 'h3' : 'h2'} id={one.id} style="margin:0">{one.title}</svelte:element>
				<div style="height:{index === long.length - 1 ? 200 : 600}px"></div>
			{/each}
		</main>
	{:else}
	<header style="position:sticky;top:0;height:64px;background:var(--surface-alt);z-index:2">Barra</header>
	{#if boxed === '1'}
		<div style="height:200px"></div>
		<OnThisPage {sections} label="En esta página" closeLabel="Cerrar" progress {position} />
		<div data-box style="height:300px;overflow-y:auto;padding:0 16px">
			{#each sections as one (one.id)}
				<h2 id={one.id} style="margin:0;scroll-margin-top:8px">{one.title}</h2>
				<div style="height:{one.id === 'cuatro' ? 100 : 400}px"></div>
			{/each}
		</div>
		<div style="height:900px"></div>
	{:else if bar === '1'}
		{#if crumbs === '1' || route}<h1 id="titulo" style="margin:0;padding:16px;font:400 36px/44px var(--font-title)">Radius</h1>{/if}
		<div style="position:sticky;top:64px;z-index:1"><OnThisPage sections={drawn ? sections : []} label="En esta página" closeLabel="Cerrar" progress breadcrumbs={crumbs === '1' || route ? (levels || 'Foundations|Radius').split('|').map((label, i) => ({ label, href: `#nivel-${i}` })) : undefined} breadcrumbsLabel={crumbs === '1' || route ? 'Dónde estás' : undefined} title={crumbs === '1' || route ? 'titulo' : undefined} {position} /></div>
	{:else if compact === '1'}
		<div style="position:sticky;top:64px;z-index:1;padding:8px 16px;background:var(--surface)"><OnThisPage sections={drawn ? sections : []} label="En esta página" closeLabel="Cerrar" compact /></div>
	{:else}
		<aside style="position:fixed;top:88px;right:24px;width:224px"><OnThisPage sections={drawn ? sections : []} label="En esta página" closeLabel="Cerrar" /></aside>
	{/if}
	{#if drawn && boxed !== '1'}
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
	{/if}
</div>

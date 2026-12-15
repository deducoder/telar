<script lang="ts">
	import { untrack } from 'svelte';
	import LinkSelector from '../../../../components/LinkSelector/LinkSelector.svelte';
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	// `words` long gives labels that do not fit a narrow phone; `current` is the index of the page, empty for none.
	// With `pages` each link opens this fixture again as the page of that link, so every page makes its own selector; `bare` is a
	// page with no selector, with a link to the second page; `vt` turns on the transitions between pages of the browser.
	// `replace` asks the selector to replace the step of the history instead of adding one.
	// `sheet` puts the selector straight in the body of an open sheet, under a block taller than the sheet.
	let {
		theme = 'light',
		words = 'short',
		current = '0',
		pages = '',
		bare = '',
		vt = '',
		spa = '',
		sheet = '',
		replace = ''
	}: { theme?: string; words?: string; current?: string; pages?: string; bare?: string; vt?: string; spa?: string; sheet?: string; replace?: string } = $props();

	// With `spa` a link changes the page without loading the document again, as the router of a product does: the page that comes
	// makes its own selector, and nothing of the page before is kept
	let at = $state(untrack(() => current));
	function route(event: MouseEvent) {
		const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]');
		if (!spa || !link || event.defaultPrevented) return;
		event.preventDefault();
		const next = new URL(link.href).searchParams.get('current') ?? '';
		// As the router of a product does with a link that asks to replace the step
		history[link.hasAttribute('data-sveltekit-replacestate') ? 'replaceState' : 'pushState'](null, '', link.href);
		at = next;
		scrollTo(0, 0);
	}

	// `three` gives three short labels whose longest one, about 85, fits a third of a 390 phone with 12 on each side;
	// `tight` gives three whose longest one fills that third almost whole, so the weight of the chosen one counts
	const labels = $derived(
		words === 'long'
			? ['Resumen general', 'Actividad reciente', 'Configuración avanzada', 'Historial completo']
			: words === 'three'
				? ['Elementos', 'Grupos', 'Comentarios']
				: words === 'tight'
					? ['Productos', 'Combos', 'Promociones']
				: ['Resumen', 'Actividad', 'Ajustes']
	);
	const page = (i: number) => `?${new URLSearchParams({ fixture: 'LinkSelectorFixture', theme, words, current: String(i), pages: '1', vt, spa, replace })}`;
	const links = $derived(labels.map((label, i) => ({ href: pages ? page(i) : `#page-${i}`, label })));
</script>

<svelte:head>
	{#if vt}
		<style>
			@view-transition {
				navigation: auto;
			}
		</style>
	{/if}
</svelte:head>

<svelte:window onpopstate={() => spa && (at = new URLSearchParams(location.search).get('current') ?? '')} />

{#if sheet}
	<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh">
		<Sheet open title="Hoja" closeLabel="Cerrar">
			<div id="tall" style="height:900px;flex:none;background:var(--surface-2)"></div>
			<LinkSelector label="Formato" links={labels.slice(0, 2).map((label, i) => ({ href: `#page-${i}`, label }))} current={0} />
		</Sheet>
	</div>
{:else}
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px" onclick={route}>
{#key at}
	{#if bare}
		<a id="to-page" href={page(1)}>Ir a una página con selector</a>
	{:else}
		<LinkSelector label="Secciones" {links} current={at === '' ? undefined : Number(at)} replace={!!replace} />
	{/if}
	{#if pages}
		<!-- What each page shows under the selector, so a change of page can be seen as a reader would see it -->
		{@const shown = bare ? 'Inicio' : (labels[Number(at)] ?? 'Otra página')}
		<h1 style="font:600 28px/36px var(--font-display);margin:24px 0 8px">{shown}</h1>
		{#each Array.from({ length: 8 }, (_, i) => i) as i (i)}
			<div class="t-card" style="margin-top:16px">
				<strong>{shown} · {i + 1}</strong>
				<p style="margin:8px 0 0;color:var(--text-muted)">Un texto de ejemplo de la página {shown.toLowerCase()}, para ver cómo cambia el contenido al pasar de una a otra.</p>
			</div>
		{/each}
	{/if}
{/key}
</div>
{/if}

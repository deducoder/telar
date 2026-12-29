<script lang="ts">
	import AppBar from '../../../components/AppBar/AppBar.svelte';
	import Badge from '../../../components/Badge/Badge.svelte';

	/** `acts` is how many actions it has; `own` puts a button of the product in their place, `tall` one of 48 and `sheet` one with its sheet; `named` gives the way back the name of its place; `status` says the state of what the screen shows, and with `tone` it has no symbol; `long` is a title that takes more than one line; `lines` is how many rows
	 *  follow it, each one a link; `box` puts all of it in a box that scrolls, instead of the page; `screen` draws only the head in a tab screen written with its classes. */
	let { theme = 'light', title = 'Elementos', long = '', subtitle = '', back = '', acts = '0', own = '', named = '', status = '', tone = '', sticky = '', lines = '0', box = '', screen = '' }: { theme?: string; title?: string; long?: string; subtitle?: string; back?: string; acts?: string; own?: string; named?: string; status?: string; tone?: string; sticky?: string; lines?: string; box?: string; screen?: string } = $props();
	const LONG = 'Elementos por entregar en el centro';
	const ICON = 'M200-200h560v-560H200v560Z';
	let done = $state('');
	let scroller = $state<HTMLElement>();
	// The fourth one leads to another place
	const list = $derived(
		['Crear elemento', 'Buscar', 'Compartir', 'Ayuda', 'Ajustes'].slice(0, Number(acts)).map((label) => ({ label, icon: ICON, ...(label === 'Ayuda' ? { href: '#ayuda' } : { onclick: () => void (done += `${label}.`) }) }))
	);
	// What a product changes while the page is open
	$effect(() => void Object.assign(window, { change: (next: { title?: string; acts?: string; sticky?: string }) => (({ title, acts, sticky } = { title, acts, sticky, ...next }), undefined) }));
</script>

{#snippet head()}<AppBar title={long ? LONG : title} subtitle={subtitle || undefined} back={back ? { href: '#origen', label: 'Regresar a Inicio', name: named || undefined } : undefined} status={status ? state : undefined} actions={own === 'tall' ? tall : own === 'sheet' ? sheet : own ? button : list} sticky={!!sticky} scroller={box ? scroller : undefined} />{/snippet}
{#snippet state()}<Badge label={status} status={tone ? undefined : 'running'} />{/snippet}
{#snippet tall()}<button type="button" id="own" class="t-btn">Crear</button>{/snippet}
{#snippet sheet()}<button type="button" id="own" class="t-iconbtn" aria-label="Crear">+</button><div class="t-sheet"><button type="button" id="inside" class="t-iconbtn" aria-label="Cerrar">×</button></div>{/snippet}
{#snippet button()}<button type="button" id="own" class="t-iconbtn" aria-label="Crear">+</button>{/snippet}

<div class="telar" data-theme={theme} data-done={done} style="background:var(--surface);color:var(--text);min-height:100vh">
	{#if screen}
		<div class="t-screen"><div class="t-screen-body">{@render head()}</div></div>
	{:else}
		<!-- Any page of a product: its own margins and its own gap -->
		<main id="page" bind:this={scroller} style="display:flex;flex-direction:column;gap:20px;padding:20px 16px;{box ? 'height:380px;box-sizing:border-box;overflow-y:auto;position:relative' : ''}">
			{@render head()}
			<p id="content" style="margin:0">Contenido</p>
			{#if Number(lines)}
				<div id="list" style="flex:none;background:var(--surface-alt)">
					{#each { length: Number(lines) }, at}<a href="#{at + 1}" id="row-{at + 1}" style="display:block;height:48px;color:var(--text)">Elemento {at + 1}</a>{/each}
				</div>
			{/if}
		</main>
	{/if}
</div>

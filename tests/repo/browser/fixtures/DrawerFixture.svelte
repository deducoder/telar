<script lang="ts">
	import Drawer from '../../../../components/Drawer/Drawer.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(false);
</script>

<!-- A page of a site on a phone: its top bar with the menu button, a long text, and the contents of the site behind it -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh">
	<Drawer bind:open label="Documentación" closeLabel="Cerrar">
		{#snippet behind()}
			<nav aria-label="Documentación" style="display:flex;flex-direction:column;padding:8px 0">
				{#each Array.from({ length: 30 }, (_, i) => i + 1) as n (n)}<a href="#pagina-{n}" style="display:block;padding:12px">Página {n}</a>{/each}
				<a href="#parrafo-30" style="display:block;padding:12px">Párrafo 30</a>
			</nav>
		{/snippet}
		<header class="t-topbar t-topbar--compact" style="position:sticky;top:0;z-index:var(--z-bar)">
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Menú" aria-haspopup="dialog" aria-expanded={open} onclick={() => (open = !open)}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M120-240v-80h720v80H120Zm0-200v-80h720v80H120Zm0-200v-80h720v80H120Z" /></svg>
			</button>
			<span class="t-topbar-brand">Sitio</span>
		</header>
		<main style="padding:0 16px">
			{#each Array.from({ length: 60 }, (_, i) => i + 1) as n (n)}<p id="parrafo-{n}">Párrafo {n} de la página.</p>{/each}
		</main>
	</Drawer>
</div>

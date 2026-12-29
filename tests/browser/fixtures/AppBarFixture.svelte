<script lang="ts">
	import AppBar from '../../../components/AppBar/AppBar.svelte';

	/** `acts` is how many actions it has; `own` puts a button of the product in their place; `long` is a title that takes more than one line. */
	let { theme = 'light', title = 'Elementos', long = '', subtitle = '', back = '', acts = '0', own = '' }: { theme?: string; title?: string; long?: string; subtitle?: string; back?: string; acts?: string; own?: string } = $props();
	const LONG = 'Elementos por entregar en el centro';
	const ICON = 'M200-200h560v-560H200v560Z';
	let done = $state('');
	// The fourth one leads to another place
	const list = $derived(
		['Crear elemento', 'Buscar', 'Compartir', 'Ayuda', 'Ajustes'].slice(0, Number(acts)).map((label) => ({ label, icon: ICON, ...(label === 'Ayuda' ? { href: '#ayuda' } : { onclick: () => void (done += `${label}.`) }) }))
	);
</script>

{#snippet button()}<button type="button" id="own" class="t-iconbtn" aria-label="Crear">+</button>{/snippet}

<div class="telar" data-theme={theme} data-done={done} style="background:var(--surface);color:var(--text);min-height:100vh">
	<!-- Any page of a product: its own margins and its own gap -->
	<main id="page" style="display:flex;flex-direction:column;gap:20px;padding:20px 16px">
		<AppBar title={long ? LONG : title} subtitle={subtitle || undefined} back={back ? { href: '#origen', label: 'Regresar a Inicio' } : undefined} actions={own ? button : list} />
		<p id="content" style="margin:0">Contenido</p>
	</main>
</div>

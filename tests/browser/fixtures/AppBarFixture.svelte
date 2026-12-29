<script lang="ts">
	import AppBar from '../../../components/AppBar/AppBar.svelte';

	/** `own` puts a button of the product in the place of the actions; `long` is a title that takes more than one line. */
	let { theme = 'light', title = 'Elementos', long = '', subtitle = '', back = '', own = '' }: { theme?: string; title?: string; long?: string; subtitle?: string; back?: string; own?: string } = $props();
	const LONG = 'Elementos por entregar en el centro';
</script>

{#snippet button()}<button type="button" id="own" class="t-iconbtn" aria-label="Crear">+</button>{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh">
	<!-- Any page of a product: its own margins and its own gap -->
	<main id="page" style="display:flex;flex-direction:column;gap:20px;padding:20px 16px">
		<AppBar title={long ? LONG : title} subtitle={subtitle || undefined} back={back ? { href: '#origen', label: 'Regresar a Inicio' } : undefined} actions={own ? button : undefined} />
		<p id="content" style="margin:0">Contenido</p>
	</main>
</div>

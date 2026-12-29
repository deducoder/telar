<script lang="ts">
	import Link from '../../../components/Link/Link.svelte';

	/** A `Link` next to what the classes draw: an `a` and a `button` with `t-link`. `wide` is the room they have. */
	let { theme = 'light', wide = '358' }: { theme?: string; wide?: string } = $props();
	let touched = $state(0);
	const stay = (event: Event) => (event.preventDefault(), touched++);
</script>

<div class="telar" data-theme={theme} data-touched={touched} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<div style="display:grid;justify-items:start;gap:24px;width:{wide}px">
		<Link href="#pedidos" id="alone" onclick={stay}>Ver los pedidos</Link>
		<a class="t-link" href="#pedidos" id="class" onclick={stay}>Ver los pedidos</a>
		<button type="button" class="t-link" id="button">Ver los pedidos</button>
		<p style="margin:0;font:400 16px/24px var(--font-text)">Lee los <a class="t-link t-link--inline" href="#terminos" id="class-inline" onclick={stay}>términos de uso</a> antes de seguir.</p>
		<p style="margin:0;font:400 16px/24px var(--font-text)">Lee los <Link inline href="#terminos" id="inline" onclick={stay}>términos de uso</Link> antes de seguir.</p>
		<p style="margin:0;font:500 13px/18px var(--font-title)">Lee los <Link inline href="#terminos" id="inline-small" onclick={stay}>términos de uso</Link> antes de seguir.</p>
		<p style="margin:0;font:400 13px/18px var(--font-text);color:var(--text-muted)">Lee los <Link inline href="#terminos" id="inline-muted" onclick={stay}>términos de uso</Link> antes de seguir.</p>
		<Link href="https://example.com/ayuda" id="passed" target="_blank" rel="noopener" data-hold="menu" aria-label="Ayuda, en otra pestaña">Ayuda</Link>
	</div>
</div>

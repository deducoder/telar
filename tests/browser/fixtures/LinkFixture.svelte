<script lang="ts">
	/** What the classes of a link draw: an `a` and a `button` with `t-link`, and one in a paragraph. `wide` is the room they have. */
	let { theme = 'light', wide = '358' }: { theme?: string; wide?: string } = $props();
	let touched = $state(0);
	const stay = (event: Event) => (event.preventDefault(), touched++);
</script>

<div class="telar" data-theme={theme} data-touched={touched} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<div style="display:grid;justify-items:start;gap:24px;width:{wide}px">
		<a class="t-link" href="#pedidos" id="class" onclick={stay}>Ver los pedidos</a>
		<button type="button" class="t-link" id="button">Ver los pedidos</button>
		<p style="margin:0;font:400 16px/24px var(--font-text)">Lee los <a class="t-link t-link--inline" href="#terminos" id="class-inline" onclick={stay}>términos de uso</a> antes de seguir.</p>
	</div>
</div>

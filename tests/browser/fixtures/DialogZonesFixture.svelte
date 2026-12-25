<script lang="ts">
	// The box of a dialog with zones, as its component draws it, with plain content of a product. `head` and `foot`: none, or `decide` for a decision pair in the foot. `asks`: a question written in its content. `cut`: a piece of a fixed height that cuts what it holds
	let { theme = 'light', lines = '3', head = '', foot = '', title = 'Editar elemento', asks = '', cut = '' }: { theme?: string; lines?: string; head?: string; foot?: string; title?: string; asks?: string; cut?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh">
	<div class="t-veil"></div>
	<div class="t-dialog t-dialog--zones" role="dialog" aria-label={title}>
		{#if head !== 'none'}<div class="t-dialog-head"><h2>{title}</h2></div>{/if}
		<div class="t-dialog-body">
			{#if cut}<div id="cut" style="height:120px;overflow:hidden"></div>{/if}
			{#each Array.from({ length: Number(lines) }, (_, i) => i) as line (line)}<p style="margin:0">Línea {line + 1}</p>{/each}
			<h4 id="own" style="margin:0">Título propio</h4>
			{#if asks}<div class="t-dialog" id="question" role="alertdialog"><h4>¿Seguro?</h4><p>Mensaje.</p></div>{/if}
		</div>
		{#if foot === 'decide'}
			<div class="t-dialog-foot"><div class="t-decide"><button type="button" class="t-btn t-btn--secondary">Eliminar</button><button type="submit" class="t-btn t-btn--primary">Guardar</button></div></div>
		{:else if foot !== 'none'}
			<div class="t-dialog-foot"><button type="submit" class="t-btn t-btn--primary">Guardar</button></div>
		{/if}
	</div>
</div>

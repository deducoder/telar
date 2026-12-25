<script lang="ts">
	// The box of a dialog that holds a task, as its component draws it. `foot`: none, pair, three or decide. `stack`: the foot in a column. `asks`: a question written in its content. `cut`: a piece of a fixed height that cuts what it holds
	let { theme = 'light', lines = '3', foot = 'pair', title = 'Editar elemento', asks = '', cut = '', stack = '' }: { theme?: string; lines?: string; foot?: string; title?: string; asks?: string; cut?: string; stack?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh">
	<div class="t-veil"></div>
	<div class="t-dialog t-dialog--zones" role="dialog" aria-label={title}>
		<form style="display:contents">
			<div class="t-dialog-head">
				<div><h4>{title}</h4></div>
				<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Cerrar">X</button>
			</div>
			<div class="t-dialog-body">
				{#if cut}<div id="cut" style="height:120px;overflow:hidden"></div>{/if}
				{#each Array.from({ length: Number(lines) }, (_, i) => i) as line (line)}<p style="margin:0">Línea {line + 1}</p>{/each}
				<h4 id="own" style="margin:0">Título propio</h4>
				{#if asks}<div class="t-dialog" id="question" role="alertdialog"><h4>¿Seguro?</h4><p>Mensaje.</p></div>{/if}
			</div>
			{#if foot === 'decide'}
				<div class="t-dialog-foot"><div class="t-decide"><button type="button" class="t-btn t-btn--secondary">Eliminar</button><button type="submit" class="t-btn t-btn--primary">Guardar</button></div></div>
			{:else if foot !== 'none'}
				<div class={['t-dialog-foot', stack && 't-dialog-foot--stack']}>
					<button type="button" class="t-btn t-btn--text">Eliminar</button>
					{#if foot === 'three'}<button type="button" class="t-btn t-btn--secondary">Duplicar</button>{/if}
					<button type="submit" class="t-btn t-btn--primary">Guardar</button>
				</div>
			{/if}
		</form>
	</div>
</div>

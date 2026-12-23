<script lang="ts">
	// A toast of each tone drawn with the classes alone, in a column that stretches what it holds and is wider than any of them
	let { theme = 'light' }: { theme?: string } = $props();
	const check = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
	const tones = [
		['success', 'Guardado'],
		['info', 'Copiado al portapapeles'],
		['warning', 'Guardado sin foto'],
		['danger', 'No se pudo guardar'],
		['ok', 'Guardado'],
		['error', 'No se pudo guardar']
	] as const;
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:16px;width:358px">
	{#each tones as [tone, text] (tone)}
		<div class="t-notice t-notice--{tone} t-toast" id="toast-{tone}" role="status">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={check} /></svg>
			<span>{text}</span>
			<i class="t-toast-end" aria-hidden="true"></i><i class="t-toast-mid" aria-hidden="true"></i><i class="t-toast-end" aria-hidden="true"></i>
		</div>
	{/each}
</div>

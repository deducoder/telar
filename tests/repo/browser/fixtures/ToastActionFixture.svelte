<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	const check = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:400px;padding:16px;box-sizing:border-box">
	<div class="t-notice t-notice--info t-toast" style="width:328px" role="status">
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={check} /></svg>
		<span id="text">Veinte letras aprox.</span>
		<button type="button" id="undo" class="t-btn t-btn--text">Deshacer</button>
	</div>
</div>

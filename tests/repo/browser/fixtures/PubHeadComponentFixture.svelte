<script lang="ts">
	import PubHead from '../../../../components/PubHead/PubHead.svelte';

	let { theme = 'light', history = '1' }: { theme?: string; history?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:0 24px 16px">
	<PubHead langLabel="Idioma" historyLabel="Historial" langHref="?lang" historyHref={history ? '?historial' : undefined} />
	<div id="body" style="height:40px"></div>
</div>

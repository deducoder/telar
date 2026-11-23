<script lang="ts">
	let { theme = 'light', history = true }: { theme?: string; history?: boolean | string } = $props();
	const LANG = 'M480-80q-82 0-155-31.5t-127.5-86Q143-252 111.500-325T80-480q0-83 31.500-155.500t86-127Q252-817 325-848.500T480-880q83 0 155.500 31.500t127 86q54.500 54.500 86 127T880-480q0 82-31.500 155t-86 127.500q-54.500 54.500-127 86T480-80Z';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:0 24px 16px">
	<div class="t-pubhead" id="head">
		<button type="button" class="t-iconbtn" id="lang" aria-label="Idioma"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={LANG} /></svg></button>
		{#if history !== false && history !== 'false'}
			<button type="button" class="t-iconbtn" id="history" aria-label="Historial"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={LANG} /></svg></button>
		{/if}
	</div>
	<div id="body" style="height:40px"></div>
</div>
